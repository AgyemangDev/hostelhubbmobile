import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, DetailRow, Divider, Text } from "../../ui";
import { money } from "../../../utils/formatMoney";
import { windowLabel } from "../../../constants/laundry";
import { colors, space } from "../../../constants/theme";

const dayLabel = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GH", { weekday: "long", day: "numeric", month: "short" }) : "");

/** Everything about to be paid for, with links back to change it. */
export default function LaundrySummaryCard({ partnerName, items, total, details, onEditItems, onEditPickup }) {
  return (
    <Card>
      <View style={{ gap: space.md }}>
        <DetailRow variant="stacked" label="PICKUP" value={`${dayLabel(details.date)}, ${windowLabel(details.window)}`} onEdit={onEditPickup} />
        <DetailRow variant="stacked" label="PICK UP FROM" value={details.pickup} onEdit={onEditPickup} />
        <DetailRow variant="stacked" label="DELIVER TO" value={details.sameDelivery ? "Same as pickup" : details.delivery} onEdit={onEditPickup} />
      </View>
      <Divider style={{ marginVertical: space.md }} />
      <DetailRow variant="stacked" label="ITEMS" value={`${items.reduce((s, i) => s + i.quantity, 0)} items`} onEdit={onEditItems} />
      <View style={styles.lines}>
        {items.map((i) => (
          <View key={i.id} style={styles.line}>
            <Text tone="secondary">{i.name} × {i.quantity}</Text>
            <Text>{money(i.price * i.quantity)}</Text>
          </View>
        ))}
        <View style={[styles.line, styles.total]}>
          <Text variant="bodyStrong">Total</Text>
          <Text variant="price">{money(total)}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  lines: { gap: 6, marginTop: space.sm },
  line: { flexDirection: "row", justifyContent: "space-between", gap: space.sm },
  total: { marginTop: space.xs, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
