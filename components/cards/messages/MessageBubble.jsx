import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../ui";
import { clockTime } from "../../../utils/timeAgo";
import { colors, radius, space } from "../../../constants/theme";

/**
 * One message. mine: right-aligned ink bubble. System notes from HostelHubb
 * (accepted, paid, moved in) sit centred in grey. `replaced` is only ever set
 * on the sender's own copy of a HostelHubb safety reply; the other person
 * sees it as an ordinary message.
 */
export default function MessageBubble({ message, mine }) {
  if (message.sender_role === "system") {
    return (
      <View style={styles.system}>
        <Text variant="caption" tone="secondary" style={{ textAlign: "center" }}>{message.body}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.wrap, mine ? styles.right : styles.left]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <Text style={{ color: mine ? colors.textInverse : colors.text }}>{message.body}</Text>
      </View>
      <Text variant="caption" tone="secondary" style={styles.time}>
        {[clockTime(message.created_at), mine && message.replaced ? "Safety reply sent by HostelHubb" : null].filter(Boolean).join(" · ")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { maxWidth: "80%", gap: 2 },
  left: { alignSelf: "flex-start" },
  right: { alignSelf: "flex-end", alignItems: "flex-end" },
  bubble: { paddingHorizontal: space.sm + 2, paddingVertical: space.xs + 2, borderRadius: radius.lg },
  mine: { backgroundColor: colors.text, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: colors.fill, borderBottomLeftRadius: 6 },
  time: { fontSize: 11 },
  system: { alignSelf: "center", maxWidth: "90%", paddingHorizontal: space.sm, paddingVertical: space.xs, borderRadius: radius.md, backgroundColor: colors.surfaceSunken },
});
