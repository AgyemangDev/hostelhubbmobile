import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Icon, PressableScale, Text } from "../../ui";
import { palette, radius, space } from "../../../constants/theme";

const initials = (first, last) =>
  [first, last].map((s) => s?.trim()?.[0]).filter(Boolean).join("").toUpperCase() || "?";

/** The top of Profile: who you are on a green card, tap to edit. */
export default function ProfileHero({ firstName, surname, email, joined, onEdit }) {
  const name = `${firstName ?? ""} ${surname ?? ""}`.trim() || "Your profile";
  return (
    <PressableScale onPress={onEdit} accessibilityRole="button" accessibilityLabel={`${name}, edit personal info`}>
      <LinearGradient colors={[palette.green600, palette.green700, palette.green900]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        {/* soft rings in the corner, for depth */}
        <View style={[styles.ring, { width: 180, height: 180, right: -60, top: -70 }]} />
        <View style={[styles.ring, { width: 110, height: 110, right: -20, top: -30 }]} />

        <View style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(firstName, surname)}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="title" style={styles.white} numberOfLines={1}>{name}</Text>
            {email ? <Text variant="caption" style={styles.soft} numberOfLines={1}>{email}</Text> : null}
          </View>
        </View>

        <View style={styles.footer}>
          {joined ? (
            <View style={styles.pill}>
              <Icon name="calendar-outline" size={13} color="#FFFFFF" />
              <Text variant="label" style={styles.white}>Member since {joined}</Text>
            </View>
          ) : <View />}
          <View style={[styles.pill, styles.editPill]}>
            <Icon name="create-outline" size={13} color={palette.green800} />
            <Text variant="label" style={{ color: palette.green800 }}>Edit</Text>
          </View>
        </View>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, padding: space.lg, gap: space.lg, overflow: "hidden" },
  ring: { position: "absolute", borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.14)", backgroundColor: "rgba(255,255,255,0.05)" },
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, lineHeight: 28, fontWeight: "800", color: "#FFFFFF" },
  white: { color: "#FFFFFF" },
  soft: { color: "rgba(255,255,255,0.85)" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  editPill: { backgroundColor: "#FFFFFF" },
});
