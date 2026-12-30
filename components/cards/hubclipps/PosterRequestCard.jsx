import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { Button, Card, CountBadge, DetailRow, StatusPill, Text } from "../../ui";
import DeadlineTimer from "../../feedback/bookings/DeadlineTimer";
import { REQUEST_STATUS, posterSettlement } from "../../../constants/hubclipStatus";
import { quoteClip } from "../../../constants/hubclipPricing";
import { money } from "../../../utils/formatMoney";
import { colors, radius, space } from "../../../constants/theme";

/**
 * A booking request on one of my clips: who asked, where it stands, and the
 * buttons to answer it or open the chat.
 */
export default function PosterRequestCard({ request, busy, onAccept, onDecline, onChat }) {
  const r = request;
  const status = REQUEST_STATUS[r.lifecycle_status] || REQUEST_STATUS.pending;
  const paid = r.settlement ? posterSettlement(r.settlement, r.clip?.poster_kind) : null;
  const isAgent = r.clip?.poster_kind === "agent";
  // Before payment, work out the agent's share the same way the server will.
  const earn = r.settlement
    ? isAgent ? r.settlement.agent_net : r.settlement.hostel_amount
    : isAgent
    ? quoteClip({ kind: "agent", hostelPrice: r.clip?.hostel_price ?? Number(r.payment_option) - Number(r.clip?.agent_profit || 0), agentProfit: r.clip?.agent_profit }).agentNet
    : r.payment_option;
  const pending = r.lifecycle_status === "pending";

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        {r.clip?.front_image_url ? <Image source={{ uri: r.clip.front_image_url }} style={styles.thumb} /> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong" numberOfLines={1}>{r.clip?.hostel_name || "Your clip"}</Text>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {[r.student?.first_name || "A student", r.room_type].filter(Boolean).join(" · ")}
          </Text>
        </View>
        <StatusPill label={paid ? paid.label : status.label} tone={paid ? paid.tone : status.tone} />
      </View>

      {pending && r.response_due_at ? <DeadlineTimer dueAt={r.response_due_at} kind="response" /> : null}

      {Number(earn) > 0 ? (
        <DetailRow label={isAgent ? "You earn (after HostelHubb's 2.5%)" : "You get"} value={money(earn, { decimals: 0 })} />
      ) : null}
      {paid ? <Text variant="caption" tone="secondary">{paid.body}</Text> : null}

      <View style={styles.actions}>
        {pending ? (
          <>
            <Button title="Decline" variant="secondary" size="sm" onPress={onDecline} disabled={busy} style={{ flex: 1 }} />
            <Button title="Accept" size="sm" onPress={onAccept} loading={busy} style={{ flex: 1 }} />
          </>
        ) : null}
        {r.conversation_id ? (
          <View>
            <Button title="Chat" variant="tonal" size="sm" icon="chatbubble-ellipses-outline" onPress={onChat} />
            {r.unread ? <CountBadge count={r.unread} /> : null}
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  thumb: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.fill },
  actions: { flexDirection: "row", gap: space.xs, alignItems: "center" },
});
