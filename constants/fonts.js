// constants/fonts.js
//
// HostelHubb's typeface is Plus Jakarta Sans, the same face the website uses.
// The font files ship as JS assets (loaded with expo-font in app/_layout.jsx),
// so they reach phones in an over-the-air update without a store build.
//
// Fonts loaded this way are one family per weight: React Native can't pick
// "Plus Jakarta Sans, weight 700" from fontWeight alone. withFont() turns a
// style's fontWeight into the matching family, and the drop-in Text /
// TextInput in components/ui/typography call it, so screens can keep writing
// fontWeight: "700" as they always have.
import { StyleSheet } from "react-native";

export const fontFiles = {
  PlusJakartaSans_400Regular: require("../assets/fonts/PlusJakartaSans_400Regular.ttf"),
  PlusJakartaSans_500Medium: require("../assets/fonts/PlusJakartaSans_500Medium.ttf"),
  PlusJakartaSans_500Medium_Italic: require("../assets/fonts/PlusJakartaSans_500Medium_Italic.ttf"),
  PlusJakartaSans_600SemiBold: require("../assets/fonts/PlusJakartaSans_600SemiBold.ttf"),
  PlusJakartaSans_700Bold: require("../assets/fonts/PlusJakartaSans_700Bold.ttf"),
  PlusJakartaSans_800ExtraBold: require("../assets/fonts/PlusJakartaSans_800ExtraBold.ttf"),
  SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
};

const byWeight = {
  100: "PlusJakartaSans_400Regular",
  200: "PlusJakartaSans_400Regular",
  300: "PlusJakartaSans_400Regular",
  400: "PlusJakartaSans_400Regular",
  500: "PlusJakartaSans_500Medium",
  600: "PlusJakartaSans_600SemiBold",
  700: "PlusJakartaSans_700Bold",
  800: "PlusJakartaSans_800ExtraBold",
  900: "PlusJakartaSans_800ExtraBold",
};

const normalWeight = (w) => {
  if (w === "bold") return 700;
  if (w === undefined || w === null || w === "normal") return 400;
  return Number(w) || 400;
};

/** Font family for a weight: font(700) → "PlusJakartaSans_700Bold". */
export const font = (weight = 400) => byWeight[normalWeight(weight)] || byWeight[400];

// Set once the files have loaded. Until then (or if loading fails) text stays
// in the system font instead of rendering blank.
let ready = false;
export const setFontsReady = (value) => {
  ready = value;
};

/**
 * Returns the style with fontWeight swapped for the matching Plus Jakarta
 * Sans family. A style that spreads a type token and overrides the weight
 * ({ ...type.caption, fontWeight: "700" }) gets the 700 family. Styles that
 * name another fontFamily (icons, monospace) are left alone.
 */
export function withFont(style) {
  if (!ready) return style;
  const flat = StyleSheet.flatten(style) || {};
  const ours = !flat.fontFamily || flat.fontFamily.startsWith("PlusJakartaSans_");
  if (!ours) return style;
  if (flat.fontFamily && flat.fontWeight === undefined) return style;
  const { fontWeight, ...rest } = flat;
  const italic = flat.fontStyle === "italic" && normalWeight(fontWeight) === 500;
  return { ...rest, fontFamily: italic ? "PlusJakartaSans_500Medium_Italic" : font(fontWeight) };
}
