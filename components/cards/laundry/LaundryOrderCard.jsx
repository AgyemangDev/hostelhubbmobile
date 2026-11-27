import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, StatusPill, Text } from "../../ui";
import { money } from "../../../utils/formatMoney";
import { LAUNDRY_STATUS_TONE } from "../../../constants/laundry";
import { colors, space } from "../../../constants/theme";

/** A laundry order in the bookings list. */
export default function LaundryOrderCard({ order, onPress }) {
  const day = new Date(`${order.pickup_date}T00:00:00`).toLocaleDateString("en-GH", { weekday: "short", day: "numeric", month: "short" });
  return (
    <Card onPress={onPress} accessibilityLabel={`Laundry order ${order.order_number}, ${order.status_label}`}>
      <View style={styles.top}>
        <View style={styles.icon}><Ionicons name="shirt-outline" size={20} color={colors.brand} /></View>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">Laundry · {order.order_number}</Text>
          <Text variant="caption" tone="secondary">{order.item_count} item{order.item_count === 1 ? "" : "s"} · {money(order.total_amount)}</Text>
        </View>
        <StatusPill label={order.status_label} tone={LAUNDRY_STATUS_TONE[order.status]} />
      </View>
      <View style={styles.meta}>
        <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
        <Text variant="caption" tone="secondary" numberOfLines={1} style={{ flex: 1 }}>
          {order.status === "pending_pickup" ? `Pickup ${day}, ${order.pickup_window}` : order.pickup_location}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" },
  meta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: space.sm },
});
