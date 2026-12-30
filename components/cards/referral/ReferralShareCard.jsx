// components/cards/referral/ReferralShareCard.jsx
//
// The profile's "invite and earn" card: one line on what the code does, the
// code itself (tap to copy) and Share. "How it works" opens the referral screen.
import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import { Icon, PressableScale, Text } from "../../ui";
import { shareReferral } from "../../../utils/referralShare";
import { REFERRAL_PITCH } from "../../../constants/referralProgram";
import { colors, palette, radius, space } from "../../../constants/theme";

export default function ReferralShareCard({ code, onLearnMore }) {
  const hasCode = Boolean(code && code !== "—");
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef(null);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const copy = async () => {
    if (!hasCode) return;
    await Clipboard.setStringAsync(code);
    AccessibilityInfo.announceForAccessibility?.("Referral code copied");
    setCopied(true);
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <LinearGradient colors={[palette.green50, "#FFFFFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.head}>
        <View style={styles.badge}>
          <Icon name="gift-outline" size={20} color={colors.brand} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">Invite friends, earn rewards</Text>
          <Text variant="caption" tone="secondary">{REFERRAL_PITCH}</Text>
        </View>
      </View>

      {hasCode ? (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <PressableScale
              onPress={copy}
              accessibilityRole="button"
              accessibilityLabel={copied ? "Code copied" : `Copy your code, ${code.split("").join(" ")}`}
              style={styles.code}
            >
              <Text variant="label" tone="secondary" style={styles.codeLabel}>CODE</Text>
              <Text selectable style={styles.codeText}>{code}</Text>
              <Icon name={copied ? "checkmark" : "copy-outline"} size={16} tone="brand" />
            </PressableScale>
          </View>
          <PressableScale onPress={() => shareReferral(code)} accessibilityRole="button" accessibilityLabel="Share your code" style={styles.share}>
            <Icon name="share-social-outline" size={16} color={colors.onBrand} />
            <Text variant="label" style={{ color: colors.onBrand }}>Share</Text>
          </PressableScale>
        </View>
      ) : (
        <Text variant="caption" tone="secondary">Your code will appear here shortly.</Text>
      )}

      {onLearnMore ? (
        <Pressable onPress={onLearnMore} accessibilityRole="link" hitSlop={8} style={styles.learn}>
          <Text variant="label" tone="brand">How it works</Text>
          <Icon name="chevron-forward" size={14} tone="brand" />
        </Pressable>
      ) : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: space.md,
    gap: space.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.green100,
  },
  head: { flexDirection: "row", alignItems: "center", gap: space.sm },
  badge: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", gap: space.xs },
  code: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    minHeight: 44,
    paddingHorizontal: space.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: palette.green100,
    backgroundColor: colors.surface,
  },
  codeLabel: { fontSize: 10, letterSpacing: 1 },
  codeText: { flex: 1, fontSize: 17, lineHeight: 22, fontWeight: "800", letterSpacing: 2.5, color: colors.text },
  share: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
  },
  learn: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 2 },
});
