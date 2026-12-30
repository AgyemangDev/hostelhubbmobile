import React from "react";
import { ImageBackground, Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Button, Icon, Text } from "../../ui";
import FadeIn from "../../ui/motion/FadeIn";
import { AGENT_STEPS } from "../../../constants/agentProgram";
import { radius, space } from "../../../constants/theme";

const LINES = AGENT_STEPS.slice(1); // post tours, reply to students, get paid

/** A full-screen page in the clips feed inviting viewers to become campus agents. */
export default function AgentPromoSlide({ height }) {
  const Panel = Platform.OS === "ios" ? BlurView : View;
  const panelProps = Platform.OS === "ios" ? { intensity: 40, tint: "dark" } : {};

  return (
    <ImageBackground source={require("../../../assets/images/promos/room-tour.jpg")} style={[styles.page, { height }]} resizeMode="cover">
      <LinearGradient colors={["rgba(0,0,0,0.15)", "rgba(0,0,0,0.25)", "rgba(0,0,0,0.75)"]} style={StyleSheet.absoluteFill} />
      <FadeIn style={styles.inner}>
        <Panel {...panelProps} style={[styles.glass, Platform.OS !== "ios" && styles.glassAndroid]}>
          <View style={styles.chip}>
            <Icon name="videocam-outline" size={13} color="#FFFFFF" />
            <Text variant="label" style={styles.chipText}>CAMPUS AGENTS</Text>
          </View>
          <Text variant="display" style={styles.white}>Get paid as a campus agent</Text>
          <Text style={styles.soft}>Post room tours around your school. Students book, you get paid.</Text>

          <View style={styles.lines}>
            {LINES.map((s) => (
              <View key={s.title} style={styles.line}>
                <View style={styles.dot}>
                  <Icon name={s.icon} size={15} color="#FFFFFF" />
                </View>
                <Text variant="bodyStrong" style={styles.white}>{s.title}</Text>
              </View>
            ))}
          </View>

          <Button title="Become an agent" variant="inverse" onPress={() => router.push("/hubclips/become-agent")} />
        </Panel>
        <Text variant="caption" style={styles.hint}>Swipe up to keep watching</Text>
      </FadeIn>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  page: { justifyContent: "flex-end", backgroundColor: "#000" },
  inner: { paddingHorizontal: space.md, paddingBottom: space.xxxl + space.xl, gap: space.sm },
  glass: {
    overflow: "hidden",
    borderRadius: radius.xl,
    padding: space.lg,
    gap: space.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.45)",
  },
  glassAndroid: { backgroundColor: "rgba(18,18,18,0.5)" },
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  chipText: { color: "#FFFFFF", fontSize: 11, letterSpacing: 0.8 },
  white: { color: "#FFFFFF" },
  soft: { color: "rgba(255,255,255,0.88)" },
  lines: { gap: space.xs, marginVertical: space.xxs },
  line: { flexDirection: "row", alignItems: "center", gap: space.sm },
  dot: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" },
  hint: { color: "rgba(255,255,255,0.75)", textAlign: "center" },
});
