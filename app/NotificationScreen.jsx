import React, { useMemo, useState } from "react";
import { RefreshControl, ScrollView, SectionList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Button, Chip, EmptyState, ScreenHeader, Text } from "../components/ui";
import NotificationItem from "../components/lists/notifications/NotificationItem";
import useAnnouncements from "../hooks/notification/useAnnouncements";
import { colors, space } from "../constants/theme";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "bookings", label: "Bookings" },
  { key: "hostelhubb", label: "From HostelHubb" },
];

// Server categories that count as "Bookings" (bookings, payments and what follows them).
const BOOKING_CATEGORIES = new Set(["booking", "payment", "reminder", "complaint", "storage", "transport", "waitlist"]);

const matches = (filter) => (item) => {
  if (filter === "unread") return !item.read;
  if (filter === "bookings") return item.server && BOOKING_CATEGORIES.has(item.category);
  if (filter === "hostelhubb") return !item.server;
  return true;
};

/**
 * Notifications: the student's own updates (bookings, payments, complaints,
 * reminders, hostel announcements) as New and Earlier, then HostelHubb's
 * standing notices. Tapping one marks it read and opens what it is about.
 */
export default function NotificationsScreen() {
  const { items, unreadCount, loading, refresh, markRead, markAllRead } = useAnnouncements();
  const [filter, setFilter] = useState("all");

  const sections = useMemo(() => {
    const list = items.filter(matches(filter));
    const mine = list.filter((i) => i.server);
    const notices = list.filter((i) => !i.server);
    return [
      { key: "new", title: "New", data: mine.filter((i) => !i.read) },
      { key: "earlier", title: "Earlier", data: mine.filter((i) => i.read) },
      { key: "notices", title: "From HostelHubb", data: notices },
    ].filter((s) => s.data.length);
  }, [items, filter]);

  const open = (item) => {
    markRead(item);
    if (item.server && item.action?.route) router.push(item.action.route);
  };

  const empty =
    filter === "unread"
      ? { icon: "checkmark-done-outline", title: "You're all caught up", body: "New updates about your bookings and payments show up here." }
      : { icon: "notifications-off-outline", title: "Nothing here yet", body: "Updates about your bookings, payments and HostelHubb news show up here." };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader
        variant="large"
        title="Notifications"
        subtitle={unreadCount ? `${unreadCount} unread` : "You're all caught up"}
        onBack={() => router.back()}
        right={unreadCount ? <Button title="Mark all read" variant="ghost" size="sm" compact icon="checkmark-done-outline" onPress={markAllRead} /> : null}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filters}>
        {FILTERS.map((f) => (
          <Chip
            key={f.key}
            label={f.key === "unread" && unreadCount ? `Unread · ${unreadCount}` : f.label}
            selected={filter === f.key}
            onPress={() => setFilter(f.key)}
          />
        ))}
      </ScrollView>

      <SectionList
        sections={sections}
        keyExtractor={(item) => `${item.server ? "s" : "n"}-${item.id}`}
        renderItem={({ item }) => <NotificationItem item={item} onPress={open} />}
        renderSectionHeader={({ section }) => (
          <Text variant="label" tone="secondary" style={styles.sectionTitle} accessibilityRole="header">
            {section.title.toUpperCase()}
          </Text>
        )}
        ItemSeparatorComponent={() => <View style={{ height: space.xxs }} />}
        ListEmptyComponent={<EmptyState icon={empty.icon} title={empty.title} body={empty.body} />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.brand} />}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  filterBar: { flexGrow: 0 },
  filters: { gap: space.xs, paddingHorizontal: space.md, paddingBottom: space.sm },
  list: { paddingHorizontal: space.sm, paddingBottom: space.xxl },
  sectionTitle: { letterSpacing: 1, paddingHorizontal: space.sm, paddingTop: space.md, paddingBottom: space.xs },
});
