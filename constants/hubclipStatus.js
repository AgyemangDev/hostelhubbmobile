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

// Where the held payment is.
export const SETTLEMENT_STATUS = {
  held: { label: "Payment held", tone: "warning", body: "HostelHubb holds the payment until the student confirms they've moved in." },
  released: { label: "Paid out", tone: "success", body: "The move-in is confirmed and the money has been paid out." },
  disputed: { label: "Problem reported", tone: "danger", body: "The student reported a problem. HostelHubb is looking into it, and the payment stays held." },
  refunded: { label: "Refunded", tone: "neutral", body: "The student was refunded." },
};
