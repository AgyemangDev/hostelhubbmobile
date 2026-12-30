import React, { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";
import LogoMorph from "../animations/splash/LogoMorph";
import { onLaunchReady } from "../../utils/launchGate";

// A short pause after the app is ready, so the first screen's own entrance
// (router.replace) happens under the overlay rather than as it fades.
const SETTLE_MS = 250;
// How long the finished logo stays on screen before it fades.
const HOLD_MS = 400;

/**
 * The launch animation, drawn above the whole app from the first frame. It
 * stays until BOTH the animation has played to the end AND the app is ready
 * (utils/launchGate), then fades out. The app loads underneath meanwhile.
 */
export default function LaunchOverlay() {
  const [played, setPlayed] = useState(false);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => onLaunchReady(() => setTimeout(() => setReady(true), SETTLE_MS)), []);

  useEffect(() => {
    if (played && ready) setGone(true);
  }, [played, ready]);

  if (gone) return null;
  return (
    <Animated.View style={StyleSheet.absoluteFill} exiting={FadeOut.duration(280)}>
      <LogoMorph onFinish={() => setTimeout(() => setPlayed(true), HOLD_MS)} />
    </Animated.View>
  );
}
