// Laundry order statuses and pickup times. Must match the backend
// (modules/laundry/laundry.shared.js) and the website's Laundry Desk.
export const LAUNDRY_FLOW = [
  { status: "pending_pickup", title: "Order paid", subtitle: "Waiting for pickup" },
  { status: "picked_up", title: "Picked up", subtitle: "Your clothes are with the laundry" },
  { status: "washing", title: "Washing", subtitle: "Being washed and dried" },
  { status: "ready", title: "Clean and ready", subtitle: "Packed for delivery" },
  { status: "out_for_delivery", title: "On the way", subtitle: "Coming to your delivery point" },
  { status: "delivered", title: "Delivered", subtitle: "Enjoy your fresh clothes" },
];

export const LAUNDRY_STATUS_TONE = {
  pending_pickup: "warning",
  picked_up: "brand",
  washing: "brand",
  ready: "success",
  out_for_delivery: "brand",
  delivered: "neutral",
  cancelled: "danger",
};

// cutoffHour: the last hour a window can still be booked for today (one hour
// before it ends, so the rider has time to get there). The backend uses the
// same hours (Ghana time = UTC, no daylight saving).
export const PICKUP_WINDOWS = [
  { value: "morning", label: "Morning", hint: "8am – 12pm", cutoffHour: 11 },
  { value: "afternoon", label: "Afternoon", hint: "12 – 4pm", cutoffHour: 15 },
  { value: "evening", label: "Evening", hint: "4 – 7pm", cutoffHour: 18 },
];

const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayIso = (now = new Date()) => isoDay(now);

/** Whether a window can still be booked on `date` ("YYYY-MM-DD"). Future days: always. */
export function isWindowOpen(date, windowValue, now = new Date()) {
  if (!date || date !== todayIso(now)) return true;
  const w = PICKUP_WINDOWS.find((x) => x.value === windowValue);
  return Boolean(w) && now.getHours() < w.cutoffHour;
}

/** Whether any window is still open today. */
export const isTodayOpen = (now = new Date()) => PICKUP_WINDOWS.some((w) => isWindowOpen(todayIso(now), w.value, now));

export const windowLabel = (value) => {
  const w = PICKUP_WINDOWS.find((x) => x.value === value);
  return w ? `${w.label.toLowerCase()} (${w.hint})` : value;
};
