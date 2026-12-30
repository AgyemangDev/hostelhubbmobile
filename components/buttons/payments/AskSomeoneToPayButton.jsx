import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Alert, AppState, Share, StyleSheet, View } from "react-native";
import { Button, Notice } from "../../ui";
import { UserContext } from "../../../context/UserContext";
import { cancelPayRequest, createPayRequest, getPayRequest } from "../../../services/payRequests";
import { money } from "../../../utils/formatMoney";
import { space } from "../../../constants/theme";

const POLL_MS = 6000;

/**
 * Sits under a Pay button. Creates a "pay for me" link for this order, opens
 * the share sheet (WhatsApp, SMS, …), then waits: when the payer has paid,
 * onPaid(request) runs, so the screen can move on exactly as after its own
 * checkout.
 *
 * buildRequest: () => { serviceType, serviceRefId?, payload? } (may be async) — called on
 *   press, so it can read the screen's latest state. Throw (or return null)
 *   to stop with a message.
 */
export default function AskSomeoneToPayButton({ buildRequest, onPaid, disabled, style }) {
  const { user } = useContext(UserContext);
  const [busy, setBusy] = useState(false);
  const [request, setRequest] = useState(null);
  const paidHandled = useRef(false);

  const share = useCallback(async (req) => {
    const what = req.summary?.title ? req.summary.title.charAt(0).toLowerCase() + req.summary.title.slice(1) : "my order";
    await Share.share({
      message:
        `Hi, could you help me pay ${money(req.amount)} for ${what} on HostelHubb? ` +
        `You can pay securely with mobile money or card here: ${req.url}`,
      url: req.url,
    }).catch(() => {});
  }, []);

  const ask = async () => {
    setBusy(true);
    try {
      const spec = await buildRequest?.();
      if (!spec) return;
      const created = await createPayRequest(user, spec);
      setRequest(created);
      paidHandled.current = false;
      await share(created);
    } catch (err) {
      Alert.alert("Couldn't create the link", err.message);
    } finally {
      setBusy(false);
    }
  };

  const refresh = useCallback(async () => {
    if (!request?.id || request.status !== "pending") return;
    try {
      const latest = await getPayRequest(user, request.id);
      setRequest(latest);
      if (latest.status === "paid" && !paidHandled.current) {
        paidHandled.current = true;
        if (onPaid) onPaid(latest);
        else Alert.alert("Payment received", `${latest.payerName || "Someone"} paid ${money(latest.amount)} for you.`);
      }
    } catch {
      // Network blips: try again on the next tick.
    }
  }, [request?.id, request?.status, user, onPaid]);

  // Poll while a link is waiting and the app is in the foreground.
  useEffect(() => {
    if (!request?.id || request.status !== "pending") return undefined;
    let timer = setInterval(refresh, POLL_MS);
    const sub = AppState.addEventListener("change", (state) => {
      clearInterval(timer);
      if (state === "active") {
        refresh();
        timer = setInterval(refresh, POLL_MS);
      }
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [request?.id, request?.status, refresh]);

  const cancel = () =>
    Alert.alert("Cancel this link?", "Whoever you sent it to won't be able to pay with it.", [
      { text: "Keep it", style: "cancel" },
      {
        text: "Cancel link",
        style: "destructive",
        onPress: async () => {
          try {
            setRequest(await cancelPayRequest(user, request.id));
          } catch (err) {
            Alert.alert("Couldn't cancel", err.message);
          }
        },
      },
    ]);

  if (request?.status === "pending") {
    return (
      <Notice
        tone="info"
        icon="hourglass-outline"
        title="Waiting for payment"
        style={style}
        action={
          <View style={styles.actions}>
            <Button title="Share again" icon="share-social-outline" variant="tonal" size="sm" onPress={() => share(request)} />
            <Button title="Cancel link" variant="ghost" size="sm" onPress={cancel} />
          </View>
        }
      >
        {`We'll confirm your order here as soon as they pay ${money(request.amount)}. You can also still pay yourself.`}
      </Notice>
    );
  }

  if (request?.status === "paid") {
    return (
      <Notice tone="success" title="Paid" style={style}>
        {`${request.payerName || "Someone"} paid ${money(request.amount)} for you.`}
      </Notice>
    );
  }

  return (
    <Button
      title="Ask someone to pay"
      icon="people-outline"
      variant="secondary"
      loading={busy}
      disabled={disabled}
      onPress={ask}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
});
