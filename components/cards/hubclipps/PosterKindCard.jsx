import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, Icon, Text } from "../../ui";
import { colors, radius, space } from "../../../constants/theme";

/** One "who is posting" option on the Hubclips intro screen. */
export default function PosterKindCard({ icon, title, body, selected, onPress }) {
  return (
    <Card
      variant={selected ? "selected" : "outlined"}
      onPress={onPress}
      accessibilityLabel={`${title}. ${body}`}
      style={styles.card}
    >
      <View style={[styles.icon, selected && styles.iconOn]}>
        <Icon name={icon} size={20} color={selected ? colors.textInverse : colors.text} />
      </View>
      <View style={styles.text}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="caption" tone="secondary">{body}</Text>
      </View>
      <Icon name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? colors.text : colors.borderStrong} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: space.sm },
  icon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.fill, alignItems: "center", justifyContent: "center" },
  iconOn: { backgroundColor: colors.text },
  text: { flex: 1, gap: 2 },
});
