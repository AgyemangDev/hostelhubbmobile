import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import Text from "../../ui/typography/BaseText";
import { palette } from "../../../constants/theme";
import { DURATION, SERVICES, segment } from "./timeline";
import ServiceBadge from "./ServiceBadge";
import LogoRoof from "./LogoRoof";

const STAGE = 300;
const ORBIT = 112;
// Where the roof's peak sits along its width (x = 313 in the traced logo).
const PEAK = (313 - 135) / 421;

/**
 * Launch animation: HostelHubb's five services (rooms, transport, storage,
 * laundry, data) gather into the roof of the logo, then the wordmark settles
 * in. Calls onFinish once, when the animation has actually played to the end
 * (not on a wall-clock timer: at launch the JS thread is busy and the first
 * frames can land late, which used to cut the animation short).
 */
export default function LogoMorph({ onFinish }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced ? DURATION : 0);
  const [hostelWidth, setHostelWidth] = useState(0);
  const [peak, setPeak] = useState({ x: 0, y: -40 });

  // The clock starts once the logo has been measured (so the roof and the
  // services' target exist), or after 1s if layout never reports.
  const [armed, setArmed] = useState(false);
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onFinish?.();
  };

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    const fallback = setTimeout(() => setArmed(true), 1000);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(() => {
    if (!armed) return;
    t.value = withTiming(DURATION, { duration: reduced ? 0 : DURATION, easing: Easing.linear }, (done) => {
      if (done) runOnJS(finish)();
    });
    // Last resort if the completion callback is lost.
    const safety = setTimeout(finish, DURATION + 3000);
    return () => clearTimeout(safety);
  }, [armed]);

  const roofWidth = hostelWidth * 1.07;

  // The wordmark block is centred in the stage; measure it so the services
  // fly to the actual peak of the roof.
  const onLogoLayout = ({ nativeEvent: { layout } }) => {
    if (!roofWidth) return;
    setPeak({
      x: layout.x + roofWidth * PEAK - roofWidth * 0.03 - STAGE / 2,
      y: layout.y - STAGE / 2,
    });
    setArmed(true);
  };

  const hostelStyle = useAnimatedStyle(() => {
    const p = segment(t.value, 1650, 2050);
    return { opacity: p, transform: [{ translateY: 12 * (1 - p) }] };
  });
  const tagStyle = useAnimatedStyle(() => {
    const p = segment(t.value, 1900, 2250);
    return { opacity: p, transform: [{ scale: 0.8 + 0.2 * p }] };
  });
  const lineStyle = useAnimatedStyle(() => ({ opacity: segment(t.value, 2050, 2450) }));

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.stage}>
        {SERVICES.map((s, i) => (
          <ServiceBadge key={s.label} t={t} index={i} count={SERVICES.length} radius={ORBIT} target={peak} {...s} />
        ))}

        <View style={styles.logo} onLayout={onLogoLayout}>
          <View>
            {roofWidth > 0 && (
              <View style={[styles.roof, { marginLeft: -roofWidth * 0.03 }]}>
                <LogoRoof t={t} width={roofWidth} />
              </View>
            )}
            <Animated.View style={hostelStyle}>
              {/* Measured once, at its own width (alignSelf), so the roof sized
                  from it can't widen the column and feed back into it. */}
              <Text style={styles.hostel} onLayout={(e) => setHostelWidth((w) => w || e.nativeEvent.layout.width)}>
                Hostel
              </Text>
            </Animated.View>
          </View>
          <Animated.View style={[styles.tag, tagStyle]}>
            <Text style={styles.hubb}>Hubb</Text>
          </Animated.View>
        </View>
      </View>

      <Animated.View style={lineStyle}>
        <Text style={styles.line}>Student living on Ghana campuses</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.logoRed, alignItems: "center", justifyContent: "center" },
  stage: { width: STAGE, height: STAGE, alignItems: "center", justifyContent: "center" },
  logo: { flexDirection: "row", alignItems: "flex-end" },
  roof: { marginBottom: -4 },
  hostel: { alignSelf: "flex-start", fontSize: 46, lineHeight: 52, fontWeight: "800", color: palette.white, letterSpacing: -0.5 },
  tag: { marginLeft: 10, marginBottom: 6, backgroundColor: palette.white, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 2 },
  hubb: { fontSize: 30, lineHeight: 38, fontWeight: "500", fontStyle: "italic", color: palette.logoRed },
  line: { marginTop: -84, fontSize: 14, fontWeight: "600", color: "rgba(255,255,255,0.82)" },
});
