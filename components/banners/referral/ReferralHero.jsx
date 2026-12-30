import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import { Icon, PressableScale, Text } from "../../ui";
import { REFERRAL_PITCH } from "../../../constants/referralProgram";
import { money } from "../../../utils/formatMoney";
import { palette, radius, space } from "../../../constants/theme";

function Stat({ value, label }) {
  return (
    <View style={styles.stat}>
      <Text variant="heading" style={styles.white}>{value}</Text>
      <Text variant="caption" style={styles.soft}>{label}</Text>
    </View>
  );
}

/** Top of the referral screen: your code (copy / share) and what it has earned so far. */
export default function ReferralHero({ referralCode, total, rewards, hostsCount, onShare }) {
  const hasCode = Boolean(referralCode);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    if (!hasCode) return;
    await Clipboard.setStringAsync(referralCode);
    AccessibilityInfo.announceForAccessibility?.("Referral code copied");
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <LinearGradient colors={[palette.green600, palette.green700, palette.green900]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={[styles.ring, { width: 220, height: 220, right: -80, top: -90 }]} />
      <View style={[styles.ring, { width: 130, height: 130, right: -30, top: -40 }]} />

      <Text variant="label" style={styles.eyebrow}>YOUR CODE</Text>
      <Text style={styles.code} selectable accessibilityLabel={hasCode ? `Your code, ${referralCode.split("").join(" ")}` : "Code not ready yet"}>
        {hasCode ? referralCode : "—"}
      </Text>
      <Text variant="caption" style={styles.soft}>{REFERRAL_PITCH}</Text>

      {hasCode ? (
        <View style={styles.buttons}>
          {/* flex sits on plain Views: PressableScale styles its inner view, not the pressable */}
          <View style={styles.cell}>
            <PressableScale onPress={copy} accessibilityRole="button" accessibilityLabel={copied ? "Code copied" : "Copy code"} style={[styles.button, styles.glass]}>
              <Icon name={copied ? "checkmark" : "copy-outline"} size={16} color="#FFFFFF" />
              <Text variant="label" style={styles.white}>{copied ? "Copied" : "Copy"}</Text>
            </PressableScale>
          </View>
          <View style={styles.cell}>
            <PressableScale onPress={onShare} accessibilityRole="button" accessibilityLabel="Share your code" style={[styles.button, styles.solid]}>
              <Icon name="share-social-outline" size={16} color={palette.green800} />
              <Text variant="label" style={{ color: palette.green800 }}>Share</Text>
            </PressableScale>
          </View>
        </View>
      ) : null}

      <View style={styles.stats}>
        <Stat value={money(Number(total) || 0, { decimals: 0 })} label="Earned" />
        <View style={styles.divider} />
        <Stat value={String(rewards ?? 0)} label="Rewards" />
        <View style={styles.divider} />
        <Stat value={String(hostsCount ?? 0)} label="Hosts" />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, padding: space.lg, gap: space.xs, overflow: "hidden" },
  ring: { position: "absolute", borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.14)", backgroundColor: "rgba(255,255,255,0.05)" },
  eyebrow: { color: "rgba(255,255,255,0.75)", letterSpacing: 1.2 },
  code: { color: "#FFFFFF", fontSize: 34, lineHeight: 42, fontWeight: "800", letterSpacing: 4 },
  white: { color: "#FFFFFF" },
  soft: { color: "rgba(255,255,255,0.85)" },
  buttons: { flexDirection: "row", gap: space.xs, marginTop: space.xs },
  cell: { flex: 1 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 44, borderRadius: radius.md },
  glass: { backgroundColor: "rgba(255,255,255,0.16)", borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.45)" },
  solid: { backgroundColor: "#FFFFFF" },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: space.sm,
    paddingVertical: space.sm,
    borderRadius: radius.lg,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.3)",
  },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: "stretch", backgroundColor: "rgba(255,255,255,0.3)" },
});
