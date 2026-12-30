import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { CountBadge, PressableScale, Text } from "../../ui";
import timeAgo from "../../../utils/timeAgo";
import { colors, radius, space } from "../../../constants/theme";

/** One chat in the Messages list: the clip, the other person and the last message. */
export default function ConversationRow({ conversation, onPress }) {
  const c = conversation;
  const unread = Number(c.unread) || 0;
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" style={styles.row}>
      {c.clip?.front_image_url ? (
        <Image source={{ uri: c.clip.front_image_url }} style={styles.thumb} />
      ) : (
        <View style={styles.thumb} />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.line}>
          <Text variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>{c.other?.name || "HostelHubb user"}</Text>
          <Text variant="caption" tone="secondary">{timeAgo(c.last_message_at)}</Text>
        </View>
        <Text variant="caption" tone="secondary" numberOfLines={1}>{c.clip?.hostel_name || "Hubclip"}</Text>
        <View style={styles.line}>
          <Text variant={unread ? "bodyStrong" : "body"} tone={unread ? undefined : "secondary"} numberOfLines={1} style={{ flex: 1 }}>
            {c.last_message || "Say hello"}
          </Text>
          {unread ? <CountBadge count={unread} floating={false} /> : null}
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.sm, paddingVertical: space.sm, alignItems: "center" },
  thumb: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.fill },
  line: { flexDirection: "row", alignItems: "center", gap: space.xs },
});
