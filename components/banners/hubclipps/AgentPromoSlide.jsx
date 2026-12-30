import React from "react";
import { StyleSheet, View } from "react-native";
import { Icon } from "react-native-paper";
import { router } from "expo-router";
import { Button, Text } from "../../ui";
import FadeIn from "../../ui/motion/FadeIn";
import { AGENT_EXAMPLE, AGENT_PERKS } from "../../../constants/agentProgram";
import { money } from "../../../utils/formatMoney";
import { colors, palette, radius, space } from "../../../constants/theme";

/** A full-screen page in the clips feed inviting viewers to become agents. */
export default function AgentPromoSlide({ height }) {
  return (
    <View style={[styles.page, { height }]}>
      <FadeIn style={styles.inner}>
        <Text variant="label" style={styles.kicker}>HUBCLIPS AGENTS</Text>
        <Text variant="display" tone="inverse" style={styles.title}>Know the rooms around your campus? Get paid for it.</Text>
        <Text tone="inverse" style={styles.lead}>
          Post room tours from your school, add your profit and let HostelHubb handle the payment.
        </Text>

        <View style={styles.example}>
          <Text variant="caption" style={styles.dim}>One room, for example</Text>
          <View style={styles.exampleRow}>
            <Text variant="caption" style={styles.dim}>Hostel's price</Text>
            <Text variant="bodyStrong" tone="inverse">{money(AGENT_EXAMPLE.hostelPrice, { decimals: 0 })}</Text>
          </View>
          <View style={styles.exampleRow}>
            <Text variant="caption" style={styles.dim}>Your profit</Text>
            <Text variant="bodyStrong" tone="inverse">+ {money(AGENT_EXAMPLE.profit, { decimals: 0 })}</Text>
          </View>
          <View style={[styles.exampleRow, styles.total]}>
            <Text variant="bodyStrong" tone="inverse">You keep</Text>
            <Text variant="title" tone="inverse">{money(AGENT_EXAMPLE.agentNet, { decimals: 0 })}</Text>
          </View>
        </View>

        <View style={styles.perks}>
          {AGENT_PERKS.map((p) => (
            <View key={p.title} style={styles.perk}>
              <Icon source={p.icon} size={18} color={palette.green100} />
              <Text variant="caption" tone="inverse" style={{ flex: 1 }}>{p.title}</Text>
            </View>
          ))}
        </View>

        <Button title="Become an agent" variant="inverse" onPress={() => router.push("/hubclips/become-agent")} />
        <Text variant="caption" style={[styles.dim, { textAlign: "center" }]}>Swipe up to keep watching</Text>
      </FadeIn>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: palette.green900, justifyContent: "center" },
  inner: { paddingHorizontal: space.xl, gap: space.md },
  kicker: { color: palette.green100, letterSpacing: 1.2 },
  title: { fontSize: 30, lineHeight: 36 },
  lead: { opacity: 0.85 },
  example: { backgroundColor: "rgba(255,255,255,0.08)", borderRadius: radius.lg, padding: space.md, gap: space.xs, borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.2)" },
  exampleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  total: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "rgba(255,255,255,0.25)", paddingTop: space.xs, marginTop: space.xxs },
  dim: { color: "rgba(255,255,255,0.7)" },
  perks: { gap: space.xs },
  perk: { flexDirection: "row", alignItems: "center", gap: space.xs },
});
