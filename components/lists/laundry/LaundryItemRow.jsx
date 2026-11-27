import React from "react";
import { StyleSheet, View } from "react-native";
import { QuantityStepper, Text } from "../../ui";
import { money } from "../../../utils/formatMoney";
import { colors, space } from "../../../constants/theme";

/** One laundry item with its price and a quantity stepper. */
export default function LaundryItemRow({ item, quantity, onChange, last }) {
  return (
    <View style={[styles.row, !last && styles.divider, quantity > 0 && styles.selected]}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{item.name}</Text>
        <Text variant="caption" tone="secondary">{money(item.price)} each</Text>
      </View>
      <QuantityStepper
        value={quantity}
        label={item.name}
        min={0}
        max={100}
        onIncrease={() => onChange(Math.min(100, quantity + 1))}
        onDecrease={() => onChange(Math.max(0, quantity - 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingVertical: 12, paddingHorizontal: space.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  selected: { backgroundColor: colors.brandSoft },
});
