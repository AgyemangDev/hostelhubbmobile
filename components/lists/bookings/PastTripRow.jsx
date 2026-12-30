import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Icon, PressableScale, Text } from "../../ui";
import roomLabel from "../../../utils/roomLabel";
import { stayDates, tripBadge, tripStage } from "../../../utils/bookingTrip";
import { colors, radius, space } from "../../../constants/theme";

/**
 * A finished, declined or expired hostel booking: small photo, hostel, room
 * and dates. Completed stays open their details (receipt, agreement).
 */
export default function PastTripRow({ booking }) {
  const router = useRouter();
  const listing = booking.accommodation ?? booking.hubclip ?? {};
  const badge = tripBadge(booking);
  const paid = booking.payment_status === true || tripStage(booking) === "completed";
  const line = [roomLabel(booking.room_type), stayDates(booking)].filter(Boolean).join(" · ");
  const open = paid ? () => router.push({ pathname: "/PaidBookingDetails", params: { bookingId: booking.id } }) : undefined;

  return (
    <PressableScale onPress={open} disabled={!open} style={styles.row} accessibilityRole={open ? "button" : undefined} accessibilityLabel={`${listing.accommodation_name || "Hostel"}, ${badge.label}`}>
      {listing.front_image ? (
        <Image source={{ uri: listing.front_image }} style={styles.thumb} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, styles.placeholder]}><Icon name="home-outline" size={22} tone="secondary" /></View>
      )}
      <View style={styles.main}>
        <Text variant="bodyStrong" numberOfLines={1}>{listing.accommodation_name || "Hostel"}</Text>
        {line ? <Text variant="caption" tone="secondary" numberOfLines={1}>{line}</Text> : null}
        <Text variant="caption" tone={badge.tone === "danger" ? "danger" : "secondary"}>{badge.label}</Text>
      </View>
      {open ? <Icon name="chevron-forward" size={18} tone="secondary" /> : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingVertical: space.xs },
  thumb: { width: 64, height: 64, borderRadius: radius.md, backgroundColor: colors.fill },
  placeholder: { alignItems: "center", justifyContent: "center" },
  main: { flex: 1, gap: 2 },
});
