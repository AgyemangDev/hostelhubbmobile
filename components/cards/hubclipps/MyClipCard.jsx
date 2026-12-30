import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { Card, StatusPill, Text, ToggleRow } from "../../ui";
import { clipStudentPrice } from "../../../constants/hubclipPricing";
import { money } from "../../../utils/formatMoney";
import { colors, radius, space } from "../../../constants/theme";

/** One of my clips: review state, views, price and the "still available" switch. */
export default function MyClipCard({ clip, onToggle, busy, onPress }) {
  const live = clip.isaccepted === true;
  return (
    <Card style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        {clip.front_image_url ? <Image source={{ uri: clip.front_image_url }} style={styles.thumb} /> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong" numberOfLines={1}>{clip.hostel_name}</Text>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {[clip.room_type, `${clip.views || 0} views`, `students pay ${money(clipStudentPrice(clip), { decimals: 0 })}`].filter(Boolean).join(" · ")}
          </Text>
        </View>
        <StatusPill label={live ? "Live" : "In review"} tone={live ? "success" : "warning"} />
      </View>
      {live ? (
        <ToggleRow
          label="Still available"
          value={clip.accommodation_availability !== false}
          onValueChange={onToggle}
          disabled={busy}
        />
      ) : (
        <Text variant="caption" tone="secondary">HostelHubb checks every clip before students see it, usually within a day.</Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  thumb: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.fill },
});
