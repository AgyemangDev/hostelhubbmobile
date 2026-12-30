import React from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, Eyebrow, StatusPill, Text } from "../../ui";
import { SETTLEMENT_STATUS } from "../../../constants/hubclipStatus";
import { space } from "../../../constants/theme";

const day = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long" }) : null);

/**
 * For a student who paid for a clip: HostelHubb holds the money until they
 * confirm the move-in, and they can report a problem instead.
 */
export default function SettlementCard({ settlement, busy, onMovedIn, onProblem, onChat }) {
  const s = settlement;
  const st = SETTLEMENT_STATUS[s.status] || SETTLEMENT_STATUS.held;
  const held = s.status === "held";
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Eyebrow>YOUR PAYMENT</Eyebrow>
        <StatusPill label={st.label} tone={st.tone} />
      </View>
      <Text>
        {held
          ? `HostelHubb is holding your payment. Tap "I've moved in" once you have the room. If you don't, and no problem is reported, it is paid out on ${day(s.release_due_at) || "the release date"}.`
          : st.body}
      </Text>
      {s.problem ? <Text variant="caption" tone="secondary">You reported: {s.problem}</Text> : null}
      <View style={styles.actions}>
        {held ? <Button title="I've moved in" onPress={onMovedIn} loading={busy} style={{ flex: 1 }} /> : null}
        {held ? <Button title="Report a problem" variant="secondary" onPress={onProblem} disabled={busy} style={{ flex: 1 }} /> : null}
      </View>
      {onChat ? <Button title="Message the poster" variant="ghost" onPress={onChat} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  actions: { flexDirection: "row", gap: space.xs },
});
