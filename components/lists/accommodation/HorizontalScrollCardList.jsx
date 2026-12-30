import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import ListingRail from "./ListingRail";
import { space } from "../../../constants/theme";

const shuffle = (list) => [...list].sort(() => 0.5 - Math.random());

/**
 * The three listing rails on Home: popular, last-minute and recently added.
 * `renderAfter(i)` draws something after rail i (Home puts its service ads there).
 */
export default function HorizontalScrollCardList({ accommodations, renderAfter }) {
  const router = useRouter();

  const popular = useMemo(() => shuffle((accommodations || []).filter((a) => a.views > 3500)), [accommodations]);
  const lastMinute = useMemo(() => shuffle(accommodations || []).slice(0, 10), [accommodations]);
  const recent = useMemo(() => (accommodations || []).filter((a) => a.views < 2000).slice(0, 10), [accommodations]);

  const open = (item) => router.push({ pathname: "/hostel/[id]", params: { id: item.id } });
  const seeMore = (tab) => () => router.push({ pathname: "(hostels)", params: { tab } });

  return (
    <View style={styles.container}>
      <ListingRail title="Popular Hostels" list={popular} onPressItem={open} onSeeMore={seeMore("popular")} />
      {renderAfter?.(0)}
      <ListingRail title="Last Minute Ideas" list={lastMinute} onPressItem={open} onSeeMore={seeMore("lastminute")} />
      {renderAfter?.(1)}
      <ListingRail title="Recently Added Hostels" list={recent} onPressItem={open} onSeeMore={seeMore("justadded")} />
      {renderAfter?.(2)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: space.xl },
});
