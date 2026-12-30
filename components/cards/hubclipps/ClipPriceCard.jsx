import React from "react";
import { StyleSheet } from "react-native";
import { Card, DetailRow, Divider, Text } from "../../ui";
import { quoteClip } from "../../../constants/hubclipPricing";
import { money } from "../../../utils/formatMoney";
import { space } from "../../../constants/theme";

const m = (n) => money(n, { decimals: 0 });

/**
 * How a clip's price splits, shown while posting.
 * kind: "agent" | "student" | "manager"
 */
export default function ClipPriceCard({ kind, hostelPrice, agentProfit }) {
  const q = quoteClip({ kind, hostelPrice, agentProfit });
  if (!q.listed) return null;
  return (
    <Card variant="sunken" style={styles.card}>
      {kind === "agent" ? (
        <>
          <DetailRow label="Hostel gets" value={m(hostelPrice)} />
          <DetailRow label="Your profit" value={m(agentProfit)} />
          <DetailRow label="HostelHubb fee from your profit (2.5%)" value={`− ${m(q.agentFee)}`} />
          <DetailRow variant="total" label="You earn" value={m(q.agentNet)} />
          <Divider />
          <DetailRow label="Students pay (incl. 2.5% fee)" value={m(q.studentPays)} />
        </>
      ) : (
        <>
          <DetailRow label={kind === "student" ? "You get" : "Hostel gets"} value={m(q.listed)} />
          <DetailRow label="HostelHubb fee (5%, paid by the student)" value={m(q.fee)} />
          <DetailRow variant="total" label="Students pay" value={m(q.studentPays)} />
        </>
      )}
      <Text variant="caption" tone="secondary">
        {kind === "student"
          ? "Paid into your HostelHubb wallet after the new student moves in."
          : "HostelHubb holds the payment and pays out after the student moves in."}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs },
});
