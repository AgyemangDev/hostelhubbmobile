import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icon, PressableScale, Text } from "../../ui";
import { colors, elevation, radius, space } from "../../../constants/theme";

/** A row of square shortcuts under the profile card. Each item: { icon, label, href }. */
export default function QuickActions({ items }) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        // flex sits on a plain View: PressableScale styles its inner view, not the pressable.
        <View key={item.label} style={styles.cell}>
          <PressableScale
            onPress={() => router.push(item.href)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            style={styles.tile}
          >
            <View style={styles.icon}>
              <Icon name={item.icon} size={20} tone="brand" />
            </View>
            <Text variant="label" style={styles.label} numberOfLines={2}>{item.label}</Text>
          </PressableScale>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.xs },
  cell: { flex: 1 },
  tile: {
    alignItems: "center",
    gap: space.xs,
    paddingVertical: space.sm,
    paddingHorizontal: 4,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...elevation.listCard,
  },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" },
  label: { color: colors.text, textAlign: "center", fontSize: 11, letterSpacing: 0 },
});
