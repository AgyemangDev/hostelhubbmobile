import React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Icon from "../../ui/icons/Icon";
import Text from "../../ui/typography/BaseText";
import { palette } from "../../../constants/theme";
import { segment } from "./timeline";

const SIZE = 60;

/**
 * One HostelHubb service (Rooms, Transport, …) in the launch animation. It
 * pops in on a circle around the centre, then flies into the roof's peak.
 */
export default function ServiceBadge({ t, index, count, radius, target, icon, label }) {
  const angle = ((-90 + (360 / count) * index) * Math.PI) / 180;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  const inStart = 80 + index * 120;
  const outStart = 1150 + index * 45;

  const style = useAnimatedStyle(() => {
    const appear = segment(t.value, inStart, inStart + 320);
    const gather = segment(t.value, outStart, outStart + 520);
    return {
      opacity: appear * (1 - segment(t.value, outStart + 260, outStart + 520)),
      transform: [
        { translateX: x + (target.x - x) * gather },
        { translateY: y + (target.y - y) * gather },
        { scale: (0.6 + 0.4 * appear) * (1 - 0.7 * gather) },
      ],
    };
  });

  const labelStyle = useAnimatedStyle(() => ({ opacity: 1 - segment(t.value, outStart, outStart + 200) }));

  return (
    <Animated.View style={[styles.wrap, style]} pointerEvents="none">
      <View style={styles.circle}>
        <Icon name={icon} size={28} color={palette.white} />
      </View>
      <Animated.View style={labelStyle}>
        <Text style={styles.label}>{label}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: "50%", top: "50%", width: 96, marginLeft: -48, marginTop: -SIZE / 2, alignItems: "center" },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  label: { marginTop: 6, fontSize: 12, fontWeight: "700", color: palette.white },
});
