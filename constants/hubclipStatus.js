// How a clip booking reads to the person who posted the clip.
export const REQUEST_STATUS = {
  pending: { label: "New request", tone: "warning" },
  awaiting_payment: { label: "Waiting for payment", tone: "neutral" },
  upcoming: { label: "Paid", tone: "success" },
  active: { label: "Paid", tone: "success" },
  completed: { label: "Completed", tone: "neutral" },
  expired: { label: "Expired", tone: "neutral" },
  cancelled: { label: "Declined", tone: "neutral" },
};

// Paying for a clip secures the room at once and the hostel side is paid
// straight away. Only an agent's profit waits for the student's move-in
// (settlement status "held").

/** How a paid clip booking reads to the student who paid. */
export function studentSettlement(s) {
  if (s.status === "refunded") return { label: "Refunded", tone: "neutral", body: "HostelHubb refunded this booking." };
  if (s.status === "disputed") {
    return {
      label: "Problem reported",
      tone: "danger",
      body: "HostelHubb is looking into it and will contact you. If the hostel can't give you the room you paid for, you'll get a refund.",
    };
  }
  if (s.move_in_confirmed_at) return { label: "Moved in", tone: "success", body: "You confirmed your move-in. Enjoy the room." };
  return {
    label: "Room secured",
    tone: "success",
    body: 'Your payment went through and the room is yours. Arrange the handover in the chat, then tap "I\'ve moved in" once you have the room.',
  };
}

/** How a paid clip booking reads to whoever posted the clip. */
export function posterSettlement(s, kind = s.poster_kind) {
  if (s.status === "refunded") return { label: "Refunded", tone: "neutral", body: "HostelHubb refunded the student." };
  if (s.status === "disputed") return { label: "Problem reported", tone: "danger", body: "The student reported a problem. HostelHubb is looking into it and will contact you." };
  if (kind === "agent") {
    return s.status === "held"
      ? { label: "Paid", tone: "success", body: "The room is secured and HostelHubb is paying the hostel. Your profit goes to your wallet once the student moves in." }
      : { label: "Profit paid", tone: "success", body: "The student moved in. Your profit is in your HostelHubb wallet." };
  }
  if (kind === "manager") return { label: "Paid", tone: "success", body: "The room is secured. The money comes with your next HostelHubb payout." };
  return { label: "Paid", tone: "success", body: "The room is secured. The money is in your HostelHubb wallet." };
}
