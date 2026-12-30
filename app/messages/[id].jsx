import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Button, EmptyState, KeyboardView, Notice, ScreenHeader, Skeleton } from "../../components/ui";
import MessageBubble from "../../components/cards/messages/MessageBubble";
import MessageComposer from "../../components/forms/messages/MessageComposer";
import BlockedMessageNotice from "../../components/feedback/messages/BlockedMessageNotice";
import market, { CHAT_STREAM_PATH } from "../../services/hubclipsMarket";
import { useAuthedEventSource } from "../../hooks/realtime/useAuthedEventSource";
import { colors, space } from "../../constants/theme";

/**
 * One Hubclips chat. Live over the app's SSE stream. The server checks every
 * message; when it holds contact or payment details it sends a safety reply
 * instead and tells the sender (blocked + notice).
 */
export default function Conversation() {
  const { id } = useLocalSearchParams();
  const chatId = String(id);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [blockedNotice, setBlockedNotice] = useState(null);
  const [older, setOlder] = useState(true);
  const loadingOlder = useRef(false);

  const load = useCallback(async () => {
    try {
      const [c, m] = await Promise.all([market.chat(chatId), market.messages(chatId)]);
      setChat(c);
      setMessages(m || []);
      setOlder((m || []).length >= 40);
      setError(null);
      market.markRead(chatId).catch(() => {});
    } catch (e) {
      setError(e.message);
    }
  }, [chatId]);

  useEffect(() => { load(); }, [load]);

  const add = (message) =>
    setMessages((list) => (list && !list.some((m) => m.id === message.id) ? [...list, message] : list));

  useAuthedEventSource(
    CHAT_STREAM_PATH,
    (event) => {
      if (event?.type !== "message" || event.conversationId !== chatId) return;
      add(event.message);
      market.markRead(chatId).catch(() => {});
    },
    load
  );

  const loadOlder = async () => {
    if (!older || loadingOlder.current || !messages?.length) return;
    loadingOlder.current = true;
    try {
      const page = await market.messages(chatId, messages[0].created_at);
      setOlder(page.length >= 40);
      setMessages((list) => [...page.filter((m) => !list.some((x) => x.id === m.id)), ...list]);
    } catch {
      // keep what we have
    } finally {
      loadingOlder.current = false;
    }
  };

  const send = async (body) => {
    setSending(true);
    try {
      const sent = await market.send(chatId, body);
      add(sent);
      setBlockedNotice(sent?.blocked ? sent.notice : null);
      return true;
    } catch (e) {
      Alert.alert("Not sent", e.message);
      return false;
    } finally {
      setSending(false);
    }
  };

  const myRole = chat?.role;
  const newestFirst = messages ? [...messages].reverse() : [];

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right", "bottom"]}>
      <ScreenHeader
        title={chat?.other?.name || "Chat"}
        subtitle={chat?.clip?.hostel_name}
        onBack={() => router.back()}
        right={
          chat?.role === "student" && chat?.other?.id ? (
            <Button title="Profile" variant="ghost" size="sm" onPress={() => router.push(`/hubclips/profile/${chat.other.id}`)} />
          ) : null
        }
      />
      {error ? (
        <EmptyState illustration="error" title="Couldn't open this chat" body={error} action={<Button title="Try again" onPress={load} />} />
      ) : messages === null ? (
        <View style={styles.list}>{[0, 1, 2].map((i) => <Skeleton key={i} height={44} radius={16} />)}</View>
      ) : (
        <KeyboardView>
          <FlatList
            inverted
            data={newestFirst}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => <MessageBubble message={item} mine={item.sender_role === myRole} />}
            contentContainerStyle={styles.list}
            onEndReached={loadOlder}
            onEndReachedThreshold={0.3}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              <Notice tone="success" title="Stay safe. Keep all communication and payments on HostelHubb.">
                Every message here is kept on record, and paying through HostelHubb means you're covered if something goes wrong.
              </Notice>
            }
          />
          <BlockedMessageNotice notice={blockedNotice} onDismiss={() => setBlockedNotice(null)} />
          <MessageComposer onSend={send} sending={sending} />
        </KeyboardView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: space.md, gap: space.sm },
});
