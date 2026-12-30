// Mirrors the backend's modules/hubclipps/pricing.js so posters see the split
// as they type. The backend recomputes everything; this is display only.
//   agent posts:           listed = hostel price + profit; students pay listed + 2.5%;
//                          the agent gives 2.5% of listed out of the profit
//   student / manager:     students pay the price + 5%
export const DEFAULT_FEE_RATE = 0.05;
export const AGENT_FEE_RATE = 0.025;

const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;

export const minAgentProfit = (hostelPrice) =>
  Math.ceil((AGENT_FEE_RATE * Number(hostelPrice || 0)) / (1 - AGENT_FEE_RATE));

export function quoteClip({ kind, hostelPrice, agentProfit = 0 }) {
  const hostel = round2(hostelPrice);
  if (kind !== "agent") {
    const studentPays = round2(hostel * (1 + DEFAULT_FEE_RATE));
    return { listed: hostel, studentPays, fee: round2(studentPays - hostel), agentFee: 0, agentNet: 0, feeRate: DEFAULT_FEE_RATE };
  }
  const profit = round2(agentProfit);
  const listed = round2(hostel + profit);
  const studentPays = round2(listed * (1 + AGENT_FEE_RATE));
  const agentFee = round2(listed * AGENT_FEE_RATE);
  return { listed, studentPays, fee: round2(studentPays - listed), agentFee, agentNet: round2(profit - agentFee), feeRate: AGENT_FEE_RATE };
}

/** What a student pays for a clip, from the clip row. */
export const clipStudentPrice = (clip) =>
  Number(clip?.student_price) || round2(Number(clip?.price || 0) * (1 + Number(clip?.student_fee_rate ?? DEFAULT_FEE_RATE)));
