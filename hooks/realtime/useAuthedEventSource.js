import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import EventSource from "react-native-sse";
import { onIdTokenChanged } from "firebase/auth";
import { auth } from "../../lib/firebase/FirebaseConfig";
import API_BASE_URL from "../../utils/api/api";

/**
 * Persistent, authenticated Server-Sent-Events connection.
 *
 * Replaces the old pattern of polling / refetching-on-focus for things like
 * wallet balance and transactions: the backend pushes updates down a single
 * long-lived connection instead of the client re-asking on every screen
 * focus.
 *
 * - Fetches a fresh Firebase ID token and opens `EventSource` at
 *   `${API_BASE_URL}${path}` with it in the `Authorization` header.
 * - Calls `onMessage(JSON.parse(event.data))` for every message.
 * - Re-opens with a *new* `EventSource` instance when the signed-in user
 *   changes (the library can't swap headers). Token refreshes alone don't
 *   reconnect: the server only checks the token when the stream opens.
 * - Reconnects with exponential backoff (1s/2s/4s/8s, capped at 60s) after a
 *   connection `error`; the backoff only resets after a minute of being up.
 * - Closes the connection while the app is backgrounded and reopens it on
 *   foreground. If the app was away for over 2 minutes it also calls the
 *   optional `onReconnect` once, so the caller can catch up with one REST read.
 *
 * Side-effect only hook — it returns nothing.
 */
export function useAuthedEventSource(path, onMessage, onReconnect) {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const onReconnectRef = useRef(onReconnect);
  onReconnectRef.current = onReconnect;

  useEffect(() => {
    let cancelled = false;
    let es = null;
    let reconnectTimer = null;
    let backoffMs = INITIAL_BACKOFF_MS;
    let backgrounded = AppState.currentState !== "active";
    let appState = AppState.currentState;
    let backgroundedAt = 0;
    let healthyTimer = null;
    let connectedUid = null;

    const clearReconnectTimer = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const closeConnection = () => {
      clearReconnectTimer();
      clearTimeout(healthyTimer);
      if (es) {
        es.removeAllEventListeners();
        es.close();
        es = null;
      }
    };

    const scheduleReconnect = () => {
      if (cancelled || backgrounded) return;
      closeConnection();
      reconnectTimer = setTimeout(() => {
        connect();
      }, backoffMs);
      backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
    };

    // Opens a brand new EventSource with a fresh token. Never reused across
    // token refreshes — see the doc comment above.
    const connect = async () => {
      if (cancelled || backgrounded) return;
      closeConnection();

      const firebaseUser = auth.currentUser;
      if (!firebaseUser) return; // not authenticated yet — onIdTokenChanged will retry
      connectedUid = firebaseUser.uid;

      let token;
      try {
        token = await firebaseUser.getIdToken(false);
      } catch (err) {
        scheduleReconnect();
        return;
      }
      if (cancelled || backgrounded) return;

      es = new EventSource(`${API_BASE_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        // If the server ends the stream cleanly, the library reopens it by
        // itself; wait a while rather than its 5-second default.
        pollingInterval: 15000,
      });

      es.addEventListener("open", () => {
        // Only a connection that stays up for a minute resets the backoff, so a
        // server that drops us straight away can't cause a reconnect loop.
        clearTimeout(healthyTimer);
        healthyTimer = setTimeout(() => {
          backoffMs = INITIAL_BACKOFF_MS;
        }, HEALTHY_AFTER_MS);
      });

      es.addEventListener("message", (event) => {
        if (!event?.data) return;
        try {
          const payload = JSON.parse(event.data);
          onMessageRef.current?.(payload);
        } catch (err) {
          console.warn(`[useAuthedEventSource:${path}] Failed to parse message`, err);
        }
      });

      es.addEventListener("error", () => {
        scheduleReconnect();
      });
    };

    connect();

    // A refreshed (or newly expired) ID token means the open connection is
    // authenticating as a token that's about to be/already rejected — open a
    // fresh one rather than waiting for the next `error` event.
    //
    // The server only checks the token when the stream opens, so an hourly
    // token refresh doesn't need a new connection: reconnect only when the
    // signed-in user actually changes (sign in, sign out, switch account).
    // This also skips the call Firebase makes as soon as we subscribe, which
    // used to open every stream twice on launch.
    const unsubscribeTokenChanged = onIdTokenChanged(auth, (firebaseUser) => {
      const uid = firebaseUser?.uid || null;
      if (uid === connectedUid) return;
      if (!uid) {
        connectedUid = null;
        closeConnection();
        return;
      }
      if (!backgrounded) connect();
    });

    const appStateSubscription = AppState.addEventListener("change", (nextAppState) => {
      const goingBackground = appState === "active" && nextAppState.match(/inactive|background/);
      const goingForeground = appState.match(/inactive|background/) && nextAppState === "active";

      if (goingBackground) {
        backgrounded = true;
        backgroundedAt = Date.now();
        closeConnection();
      } else if (goingForeground) {
        backgrounded = false;
        backoffMs = INITIAL_BACKOFF_MS;
        connect();
        // Catch up with one REST read only after a real absence; a quick
        // switch to another app (Paystack, WhatsApp) misses nothing worth a read.
        if (Date.now() - backgroundedAt > CATCH_UP_AFTER_MS) onReconnectRef.current?.();
      }

      appState = nextAppState;
    });

    return () => {
      cancelled = true;
      closeConnection();
      unsubscribeTokenChanged();
      appStateSubscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
}

const INITIAL_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 60000;
const HEALTHY_AFTER_MS = 60000;
const CATCH_UP_AFTER_MS = 2 * 60 * 1000;
