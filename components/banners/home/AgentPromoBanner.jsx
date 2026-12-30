import React from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Text } from "../../ui";
import PressableScale from "../../ui/motion/PressableScale";
import { AGENT_EXAMPLE } from "../../../constants/agentProgram";
import { money } from "../../../utils/formatMoney";
import { colors, elevation, radius, space } from "../../../constants/theme";

/** Home screen invitation to earn as a Hubclips agent. */
export default function AgentPromoBanner() {
  const open = () => router.push("/hubclips/become-agent");
  return (
    <PressableScale onPress={open} accessibilityRole="button" accessibilityLabel="Become a Hubclips agent. See how it works." style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text variant="label" style={{ color: colors.brand }}>NEW · HUBCLIPS AGENTS</Text>
        </View>
        <Text variant="title" tone="inverse">Earn from rooms at your campus</Text>
        <Text tone="inverse" style={styles.body}>
          Film rooms near your school, add your profit and get paid through HostelHubb.
        </Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text variant="caption" style={styles.muted}>Example: one room</Text>
            <Text variant="price" tone="inverse">You earn {money(AGENT_EXAMPLE.agentNet, { decimals: 0 })}</Text>
          </View>
          <Button title="See how" variant="inverse" size="sm" onPress={open} />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: space.md, marginTop: space.lg },
  card: { backgroundColor: colors.brand, borderRadius: radius.xl, padding: space.lg, gap: space.xs, ...elevation.card },
  badge: { alignSelf: "flex-start", backgroundColor: colors.onBrand, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 4, marginBottom: space.xxs },
  body: { opacity: 0.9 },
  muted: { color: "rgba(255,255,255,0.75)" },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: space.xs },
});
