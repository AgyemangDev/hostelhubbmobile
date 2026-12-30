import React from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, Eyebrow, StatusPill, Text } from "../../ui";
import { studentSettlement } from "../../../constants/hubclipStatus";
import { space } from "../../../constants/theme";

/**
 * For a student who paid for a clip: the room is secured. They confirm the
 * move-in once they have it, or report a problem if something is wrong.
 */
export default function SettlementCard({ settlement, busy, onMovedIn, onProblem, onChat }) {
  const s = settlement;
  const st = studentSettlement(s);
  const open = (s.status === "held" || s.status === "released") && !s.move_in_confirmed_at;
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Eyebrow>YOUR ROOM</Eyebrow>
        <StatusPill label={st.label} tone={st.tone} />
      </View>
      <Text>{st.body}</Text>
      {s.problem ? <Text variant="caption" tone="secondary">You reported: {s.problem}</Text> : null}
      <View style={styles.actions}>
        {open ? <Button title="I've moved in" onPress={onMovedIn} loading={busy} style={{ flex: 1 }} /> : null}
        {s.status === "held" || s.status === "released" ? (
          <Button title="Report a problem" variant="secondary" onPress={onProblem} disabled={busy} style={{ flex: 1 }} />
        ) : null}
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
