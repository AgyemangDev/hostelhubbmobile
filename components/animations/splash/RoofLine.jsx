import React from "react";
import { Path } from "react-native-svg";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import { palette } from "../../../constants/theme";
import { segment } from "./timeline";

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** One stroke of the logo's roof, drawn on from `start` (ms on the timeline). */
export default function RoofLine({ t, d, length, start }) {
  // Hidden until it starts: a round cap on a zero-length dash still draws a dot.
  const props = useAnimatedProps(() => ({
    strokeOpacity: segment(t.value, start, start + 1) > 0 ? 1 : 0,
    strokeDashoffset: length * (1 - segment(t.value, start, start + 450)),
  }));
  return (
    <AnimatedPath
      d={d}
      stroke={palette.white}
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeDasharray={[length, length]}
      animatedProps={props}
    />
  );
}
