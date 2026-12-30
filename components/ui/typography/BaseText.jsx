import React from "react";
import { Text } from "react-native";
import { withFont } from "../../../constants/fonts";

/**
 * React Native's Text in the HostelHubb typeface. A drop-in replacement:
 * same props, and fontWeight in the style picks the matching font file.
 * Screens should prefer components/ui Text (variants); this exists so older
 * screens that style Text directly still get the right font.
 */
export default function BaseText({ style, ...props }) {
  return <Text {...props} style={withFont(style)} />;
}
