import React from "react";
import { Image, Linking, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icon, Text } from "../../ui";
import NotificationIcon from "./NotificationIcon";
import { toAppRoute } from "../../../utils/links";
import { colors, radius, space } from "../../../constants/theme";

const LINK = /(https?:\/\/[^\s]+)/g;

/** HostelHubb links open the matching screen in the app; everything else opens outside. */
async function openLink(url) {
  const route = toAppRoute(url);
  if (route) return router.push(route);
  if (await Linking.canOpenURL(url)) return Linking.openURL(url);
  console.warn("Don't know how to open URI: " + url);
}

/**
 * One notification row: icon tile, title and time, the message (links in it
 * are tappable), an optional picture and action. Unread rows sit on a soft
 * green panel with a dot.
 */
export default function NotificationItem({ item, onPress }) {
  const parts = String(item.message || "").split(LINK);
  const action = item.action;

  const runAction = () => {
    onPress?.(item);
    // Server notifications navigate in onPress (NotificationScreen.open).
    if (item.server) return;
    action.route ? router.push(action.route) : openLink(action.url);
  };

  return (
    <Pressable
      onPress={() => onPress?.(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.read ? "" : "Unread. "}${item.title}. ${item.time || ""}`}
      style={({ pressed }) => [styles.row, !item.read && styles.unread, pressed && styles.pressed]}
    >
      <View>
        <NotificationIcon icon={item.icon} tone={item.tone} type={item.type} status={item.status} />
        {!item.read ? <View style={styles.dot} accessibilityElementsHidden /> : null}
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text variant="bodyStrong" style={styles.title} numberOfLines={2}>{item.title}</Text>
          {item.time ? <Text variant="caption" tone="muted" style={styles.time}>{item.time}</Text> : null}
        </View>

        <Text variant="caption" style={styles.message}>
          {parts.map((part, i) =>
            /^https?:\/\//.test(part) ? (
              <Text key={i} variant="caption" tone="brand" style={styles.link} onPress={() => openLink(part)}>
                {part}
              </Text>
            ) : (
              part
            )
          )}
        </Text>

        {item.image ? <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" /> : null}

        {action ? (
          <Pressable onPress={runAction} accessibilityRole="button" hitSlop={6} style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}>
            {action.icon ? <Icon name={action.icon} size={14} tone="brand" /> : null}
            <Text variant="label" tone="brand">{action.label}</Text>
            <Icon name="arrow-forward" size={14} tone="brand" />
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.sm, padding: space.sm, borderRadius: radius.lg },
  unread: { backgroundColor: colors.brandSoft },
  pressed: { opacity: 0.85 },
  dot: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.brand,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: space.xs },
  title: { flex: 1 },
  time: { marginTop: 2 },
  message: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  link: { textDecorationLine: "underline" },
  image: { height: 160, width: "100%", borderRadius: radius.md, marginTop: space.xs },
  action: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: space.xxs,
    paddingHorizontal: space.sm,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
});
