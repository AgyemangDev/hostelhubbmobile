import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { Icon, StatCard, StatusPill, Text } from "../../ui";
import { colors, space } from "../../../constants/theme";

const KIND = { agent: "Agent", manager: "Hostel manager", student: "Student" };

/** Name, photo, badges and track record at the top of a poster's profile. */
export default function PosterProfileHeader({ profile }) {
  const p = profile;
  const since = p.member_since ? new Date(p.member_since).getFullYear() : null;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {p.photo_url ? (
          <Image source={{ uri: p.photo_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.blank]}>
            <Text variant="title">{(p.name || "?").slice(0, 1).toUpperCase()}</Text>
          </View>
        )}
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="title" numberOfLines={1}>{p.name}</Text>
          <View style={styles.badges}>
            <StatusPill label={KIND[p.kind] || "Poster"} />
            {p.verified ? <StatusPill label="Verified" tone="success" /> : null}
          </View>
          <Text variant="caption" tone="secondary">
            {[p.institution, since ? `On HostelHubb since ${since}` : null].filter(Boolean).join(" · ")}
          </Text>
        </View>
      </View>
      {p.bio ? <Text tone="secondary">{p.bio}</Text> : null}
      <View style={styles.stats}>
        <StatCard label="Rooms posted" value={String(p.stats?.posts ?? 0)} style={{ flex: 1 }} />
        <StatCard label="Bookings closed" value={String(p.stats?.bookings_closed ?? 0)} style={{ flex: 1 }} />
        <StatCard label="Moves completed" value={String(p.stats?.moves_completed ?? 0)} style={{ flex: 1 }} />
      </View>
      <View style={styles.safe}>
        <Icon name="shield-checkmark-outline" size={18} color={colors.success} />
        <Text variant="caption" style={{ flex: 1 }}>
          Book and pay only through HostelHubb. Your payment secures the room, and you're covered if something goes wrong.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  row: { flexDirection: "row", alignItems: "center", gap: space.md },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.fill },
  blank: { alignItems: "center", justifyContent: "center" },
  badges: { flexDirection: "row", gap: space.xs, flexWrap: "wrap" },
  stats: { flexDirection: "row", gap: space.xs },
  safe: { flexDirection: "row", gap: space.xs, alignItems: "center", backgroundColor: colors.successBg, padding: space.sm, borderRadius: 12 },
});
