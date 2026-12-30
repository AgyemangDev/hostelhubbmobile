import React from "react";
import { StyleSheet, View } from "react-native";
import { ListRow, Text } from "../../ui";
import { colors, radius, space } from "../../../constants/theme";

const detail = (p) =>
  [p.location, p.institution, p.is_hostelhubb_partner ? "HostelHubb partner" : p.has_contact ? "Contact on file" : null]
    .filter(Boolean)
    .join(" · ");

/** Hostels already saved on HostelHubb, to pick instead of retyping details. */
export default function SavedPlaceList({ title, places, onPick }) {
  if (!places?.length) return null;
  return (
    <View style={styles.wrap}>
      {title ? <Text variant="eyebrow">{title}</Text> : null}
      <View style={styles.list}>
        {places.map((p, i) => (
          <ListRow
            key={p.id}
            title={p.name}
            subtitle={detail(p)}
            icon={p.is_hostelhubb_partner ? "shield-checkmark-outline" : "business-outline"}
            onPress={() => onPick(p)}
            last={i === places.length - 1}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  list: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: "hidden" },
});
