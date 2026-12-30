import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Button, Icon, PressableScale, Text } from "../../ui";
import DeadlineTimer from "../../feedback/bookings/DeadlineTimer";
import RemindHostelButton from "../../buttons/bookings/RemindHostelButton";
import { money } from "../../../utils/formatMoney";
import roomLabel from "../../../utils/roomLabel";
import { stayDates, tripBadge, tripStage } from "../../../utils/bookingTrip";
import { colors, radius, space } from "../../../constants/theme";

const DOT = { warning: colors.warningText, brand: colors.brand, success: colors.success, neutral: colors.textSecondary, danger: colors.danger };

/**
 * A current hostel booking on the Bookings tab: a large photo with its status
 * on it, then the hostel, room and dates. While the hostel hasn't replied it
 * shows the countdown and Remind; once accepted, the countdown and Pay now.
 * Paid bookings open their details.
 */
export default function TripCard({ booking }) {
  const router = useRouter();
  const listing = booking.accommodation ?? booking.hubclip ?? {};
  const stage = tripStage(booking);
  const badge = tripBadge(booking);
  const amount = Number(booking.payment_option || 0);
  const place = [roomLabel(booking.room_type), listing.location].filter(Boolean).join(" · ");
  const dates = stayDates(booking);
  const paid = stage === "upcoming" || stage === "active";

  const payNow = () => router.push({ pathname: "/PayNow", params: { bookingId: booking.id } });
  const open = paid
    ? () => router.push({ pathname: "/PaidBookingDetails", params: { bookingId: booking.id } })
    : stage === "awaiting_payment" ? payNow : undefined;

  return (
    <View style={styles.wrap}>
      <PressableScale onPress={open} disabled={!open} accessibilityRole={open ? "button" : undefined} accessibilityLabel={`${listing.accommodation_name || "Hostel"}, ${badge.label}`}>
        <View style={styles.photoWrap}>
          {listing.front_image ? (
            <Image source={{ uri: listing.front_image }} style={styles.photo} contentFit="cover" transition={200} />
          ) : (
            <View style={[styles.photo, styles.placeholder]}><Icon name="home-outline" size={32} tone="brand" /></View>
          )}
          <View style={styles.badge}>
            <View style={[styles.dot, { backgroundColor: DOT[badge.tone] }]} />
            <Text variant="label" style={styles.badgeText}>{badge.label}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text variant="heading" numberOfLines={1} style={styles.title}>{listing.accommodation_name || "Hostel"}</Text>
            {amount ? <Text variant="bodyStrong">{money(amount)}</Text> : null}
          </View>
          {place ? <Text variant="body" tone="secondary" numberOfLines={1}>{place}</Text> : null}
          {dates ? <Text variant="body" tone="secondary" numberOfLines={1}>{dates}</Text> : null}
        </View>
      </PressableScale>

      {stage === "pending" ? (
        <View style={styles.actions}>
          <DeadlineTimer dueAt={booking.response_due_at} kind="response" />
          <RemindHostelButton bookingId={booking.id} />
        </View>
      ) : null}
      {stage === "awaiting_payment" ? (
        <View style={styles.actions}>
          <DeadlineTimer dueAt={booking.payment_due_at} kind="payment" />
          <Button title={`Pay now · ${money(amount)}`} icon="lock-closed" onPress={payNow} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  photoWrap: { borderRadius: radius.lg, overflow: "hidden" },
  photo: { width: "100%", aspectRatio: 16 / 10, backgroundColor: colors.fill },
  placeholder: { alignItems: "center", justifyContent: "center", backgroundColor: colors.brandSoft },
  badge: {
    position: "absolute",
    top: space.sm,
    left: space.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  badgeText: { color: colors.text, letterSpacing: 0 },
  body: { paddingTop: space.sm, gap: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: space.sm },
  title: { flex: 1 },
  actions: { gap: 0 },
});
