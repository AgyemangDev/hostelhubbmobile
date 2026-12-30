import React from "react";
import { Card, DetailRow, Eyebrow } from "../../ui";
import { money } from "../../../utils/formatMoney";
import { space } from "../../../constants/theme";

/**
 * What the student pays, line by line. `price` is the hostel's own price;
 * `amount` is the total charged (price plus HostelHubb's service fee).
 */
export default function AmountSection({ price, amount, feeRate = 0.05 }) {
  const hasPrice = Number(price) > 0;
  return (
    <Card style={{ gap: space.xxs }}>
      <Eyebrow style={{ marginBottom: space.xs }}>PAYMENT</Eyebrow>
      {hasPrice ? <DetailRow label="Room price" value={money(price)} /> : null}
      {hasPrice ? <DetailRow label={`HostelHubb service fee (${Math.round(feeRate * 1000) / 10}%)`} value={money(amount - price)} /> : null}
      <DetailRow variant="total" label="Total" value={money(amount)} />
    </Card>
  );
}
