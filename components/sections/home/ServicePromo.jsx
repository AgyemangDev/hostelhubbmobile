import React from "react";
import { StyleSheet, View } from "react-native";
import GlassPromoCard from "../../cards/home/GlassPromoCard";
import { HOME_PROMOS } from "../../../constants/homePromos";
import { space } from "../../../constants/theme";

/**
 * The service ad drawn after listing rail `slot` on Home: laundry after the
 * first rail, campus agents after the second, transport and storage side by
 * side after the third.
 */
export default function ServicePromo({ slot }) {
  if (slot === 0) return <GlassPromoCard promo={HOME_PROMOS.laundry} style={styles.gap} />;
  if (slot === 1) return <GlassPromoCard promo={HOME_PROMOS.agent} style={styles.gap} />;
  if (slot === 2) {
    return (
      <View style={styles.pair}>
        <GlassPromoCard promo={HOME_PROMOS.transport} variant="tile" />
        <GlassPromoCard promo={HOME_PROMOS.storage} variant="tile" />
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  gap: { marginBottom: space.xxl },
  pair: { flexDirection: "row", gap: space.sm, marginHorizontal: space.md, marginBottom: space.xxl },
});
