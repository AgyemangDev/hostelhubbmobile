import React, { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Button, Divider, EmptyState, ScreenHeader, Skeleton } from "../../components/ui";
import ConversationRow from "../../components/lists/messages/ConversationRow";
import market, { CHAT_STREAM_PATH } from "../../services/hubclipsMarket";
import { useAuthedEventSource } from "../../hooks/realtime/useAuthedEventSource";
import { colors, space } from "../../constants/theme";

/** Every Hubclips chat: as a student asking about rooms, and as a poster. */
export default function Messages() {
  const [chats, setChats] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setChats((await market.chats()) || []);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // A new message anywhere moves that chat to the top with its new preview.
  useAuthedEventSource(
    CHAT_STREAM_PATH,
    (event) => {
      if (event?.type !== "message") return;
      setChats((list) => {
        if (!list) return list;
        const i = list.findIndex((c) => c.id === event.conversationId);
        if (i < 0) {
          load();
          return list;
        }
        const c = list[i];
        const fromOther = event.message.sender_id !== null && event.message.sender_role !== c.role;
        const updated = { ...c, last_message: event.message.body, last_message_at: event.message.created_at, unread: (c.unread || 0) + (fromOther ? 1 : 0) };
        return [updated, ...list.filter((_, j) => j !== i)];
      });
    },
    load
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader title="Messages" onBack={() => router.back()} />
      {chats === null && !error ? (
        <View style={styles.list}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={64} radius={12} />)}</View>
      ) : (
        <FlatList
          data={chats || []}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => <ConversationRow conversation={item} onPress={() => router.push(`/messages/${item.id}`)} />}
          ItemSeparatorComponent={() => <Divider />}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.brand} />}
          ListEmptyComponent={
            error ? (
              <EmptyState illustration="error" title="Couldn't load your messages" body={error} action={<Button title="Try again" onPress={load} />} />
            ) : (
              <EmptyState icon="chatbubbles-outline" title="No messages yet" body="Tap Message on any Hubclip to ask the poster about the room." action={<Button title="Watch Hubclips" variant="secondary" onPress={() => router.dismissTo("/(tabs)/(Hubclipps)")} />} />
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: space.md, paddingBottom: space.xxl, gap: space.xs },
});
