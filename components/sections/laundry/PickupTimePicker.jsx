import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Chip, Text } from "../../ui";
import { PICKUP_WINDOWS, isTodayOpen, isWindowOpen, todayIso } from "../../../constants/laundry";
import { space } from "../../../constants/theme";

/**
 * Pickup day (today + next 6 days) and time of day. Times that have already
 * passed today can't be picked, and Today disappears once every time is gone.
 * A choice that becomes past while the screen is open is cleared.
 */
export default function PickupTimePicker({ date, window, onDate, onWindow }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const days = useMemo(() => {
    const list = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-GH", { weekday: "short", day: "numeric" });
      return { value: todayIso(d), label };
    });
    return isTodayOpen(now) ? list : list.slice(1);
  }, [now]);

  useEffect(() => {
    if (date && !days.some((d) => d.value === date)) onDate("");
    else if (date && window && !isWindowOpen(date, window, now)) onWindow("");
  }, [date, window, days, now]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = PICKUP_WINDOWS.find((w) => w.value === window);
  const closedToday = date === todayIso(now) ? PICKUP_WINDOWS.filter((w) => !isWindowOpen(date, w.value, now)) : [];

  return (
    <View style={{ gap: space.sm }}>
      <Text variant="label" tone="secondary">PICKUP DAY</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days}>
        {days.map((d) => (
          <Chip key={d.value} label={d.label} selected={date === d.value} onPress={() => onDate(d.value)} accessibilityLabel={`Pickup ${d.label}`} />
        ))}
      </ScrollView>
      <Text variant="label" tone="secondary" style={{ marginTop: space.xs }}>PICKUP TIME</Text>
      <View style={styles.windows}>
        {PICKUP_WINDOWS.map((w) => {
          const open = isWindowOpen(date, w.value, now);
          return (
            <Chip
              key={w.value}
              stretch
              label={w.label}
              selected={window === w.value}
              disabled={!open}
              onPress={() => onWindow(w.value)}
              accessibilityLabel={open ? `${w.label}, ${w.hint}` : `${w.label}, no longer available today`}
            />
          );
        })}
      </View>
      {chosen ? (
        <Text variant="caption" tone="secondary">Between {chosen.hint}</Text>
      ) : closedToday.length ? (
        <Text variant="caption" tone="secondary">{closedToday.map((w) => w.label).join(" and ")} {closedToday.length > 1 ? "have" : "has"} passed for today. Pick a later time or another day.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  days: { gap: space.xs, paddingRight: space.md },
  windows: { flexDirection: "row", gap: space.xs },
});
