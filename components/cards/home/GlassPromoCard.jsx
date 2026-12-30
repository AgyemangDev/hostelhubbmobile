import React from "react";
import { ImageBackground, Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Icon, PressableScale, Text } from "../../ui";
import { radius, space } from "../../../constants/theme";

// iOS blurs the photo behind the panel. Android draws the same panel as a
// tinted see-through layer (a live blur inside a scrolling list costs too much there).
const ANDROID_GLASS = "rgba(18,18,18,0.42)";

function Glass({ style, children }) {
  if (Platform.OS === "ios") {
    return (
      <BlurView intensity={38} tint="dark" style={[styles.glass, style]}>
        {children}
      </BlurView>
    );
  }
  return <View style={[styles.glass, { backgroundColor: ANDROID_GLASS }, style]}>{children}</View>;
}

/**
 * A photo card with a frosted glass panel, advertising one of HostelHubb's
 * services (see constants/homePromos.js).
 *   variant="banner"  full width, title, one line and a button
 *   variant="tile"    half width, for two side by side
 */
export default function GlassPromoCard({ promo, variant = "banner", style }) {
  const open = () => router.push(promo.route);
  const tile = variant === "tile";

  return (
    // The outer View takes the width (flex in a row); PressableScale only sets the height.
    <View style={[tile ? styles.tile : styles.banner, style]}>
      <PressableScale
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${promo.title}. ${promo.body} ${promo.cta}`}
        style={{ height: tile ? TILE_HEIGHT : BANNER_HEIGHT }}
      >
        <ImageBackground source={promo.image} style={styles.photo} imageStyle={styles.photoImage} resizeMode="cover">
          <LinearGradient colors={["rgba(0,0,0,0.05)", "rgba(0,0,0,0.45)"]} style={StyleSheet.absoluteFill} />

          <Glass style={styles.chip}>
            <Icon name={promo.icon} size={13} color="#FFFFFF" />
            <Text variant="label" style={styles.chipText}>{promo.eyebrow}</Text>
          </Glass>

          <Glass style={[styles.panel, tile && styles.panelTile]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant={tile ? "bodyStrong" : "heading"} style={styles.white} numberOfLines={2}>{tile ? promo.short || promo.title : promo.title}</Text>
              {!tile ? <Text variant="caption" style={styles.soft} numberOfLines={2}>{promo.body}</Text> : null}
            </View>
            {tile ? (
              <View style={styles.arrow}>
                <Icon name="arrow-forward" size={16} color="#111111" />
              </View>
            ) : (
              <View style={styles.cta}>
                <Text variant="label" style={styles.ctaText}>{promo.cta}</Text>
              </View>
            )}
          </Glass>
        </ImageBackground>
      </PressableScale>
    </View>
  );
}

const BANNER_HEIGHT = 196;
const TILE_HEIGHT = 176;
const glassEdge = { borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.45)" };

const styles = StyleSheet.create({
  banner: { marginHorizontal: space.md },
  tile: { flex: 1 },
  photo: { flex: 1, justifyContent: "space-between", padding: space.sm, borderRadius: radius.xl, overflow: "hidden" },
  photoImage: { borderRadius: radius.xl },
  glass: { overflow: "hidden", ...glassEdge },
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: { color: "#FFFFFF", fontSize: 11, letterSpacing: 0.8 },
  panel: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    borderRadius: radius.lg,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  panelTile: { paddingHorizontal: space.sm, gap: space.xs },
  white: { color: "#FFFFFF" },
  soft: { color: "rgba(255,255,255,0.88)" },
  cta: { backgroundColor: "#FFFFFF", borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 9 },
  ctaText: { color: "#111111" },
  arrow: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
});
