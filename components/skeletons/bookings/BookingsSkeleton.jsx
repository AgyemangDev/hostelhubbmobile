import React from "react";
import { StyleSheet, View } from "react-native";
import { Skeleton } from "../../ui";
import { space } from "../../../constants/theme";

/** Placeholder photo cards, shaped like TripCard, while bookings load. */
export default function BookingsSkeleton({ count = 3 }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.card}>
          <Skeleton variant="image" height={210} style={styles.photo} />
          <Skeleton variant="text" width="60%" height={16} />
          <Skeleton variant="text" width="45%" />
          <Skeleton variant="text" width="50%" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.xl },
  card: { gap: space.xs },
  photo: { marginBottom: space.xxs },
});
