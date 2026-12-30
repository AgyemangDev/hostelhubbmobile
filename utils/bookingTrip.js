// utils/bookingTrip.js
//
// Where a hostel booking is in its life, from the student's side, and the
// words the Bookings tab shows for it. The backend sends lifecycle_status
// (services/accommodationBooking/lifecycleService.js); the fallback below
// mirrors it for older responses.

const DAY = 24 * 3.6e6;

const asDate = (v) => {
  if (!v) return null;
  const d = new Date(String(v).length === 10 ? `${v}T00:00:00` : v);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function tripStage(b) {
  if (b?.lifecycle_status) return b.lifecycle_status;
  const status = String(b?.status || "").toLowerCase();
  if (["cancelled", "canceled", "declined", "rejected"].includes(status)) return "cancelled";
  if (status === "expired") return "expired";
  if (status === "completed") return "completed";
  if (b?.payment_status === true) {
    const moveOut = asDate(b.move_out_date);
    if (moveOut && moveOut < new Date()) return "completed";
    const moveIn = asDate(b.move_in_date);
    return moveIn && moveIn > new Date() ? "upcoming" : "active";
  }
  if (status === "accepted" || status === "approved") return "awaiting_payment";
  return "pending";
}

/** Past bookings go in the "Past" list; everything else is current. */
export const isPastTrip = (b) => ["completed", "cancelled", "expired"].includes(tripStage(b));

const shortDate = (d, year) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });

/** "12 Jan – 30 Jun 2027", "From 12 Jan 2027", or null. */
export function stayDates(b) {
  const start = asDate(b?.move_in_date);
  const end = asDate(b?.move_out_date);
  if (start && end) return `${shortDate(start, start.getFullYear() !== end.getFullYear())} – ${shortDate(end, true)}`;
  if (start) return `From ${shortDate(start, true)}`;
  return null;
}

/** "Moves in tomorrow", "Moves in 12 Jan". */
function moveInText(b) {
  const start = asDate(b?.move_in_date);
  if (!start) return "Room secured";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((start - today) / DAY);
  if (days <= 0) return "Move-in day";
  if (days === 1) return "Moves in tomorrow";
  if (days <= 14) return `Moves in ${days} days`;
  return `Moves in ${shortDate(start)}`;
}

/**
 * The status label shown on a booking's photo.
 * tone: warning | brand | success | neutral | danger
 */
export function tripBadge(b) {
  switch (tripStage(b)) {
    case "pending": return { label: "Waiting for the hostel", tone: "warning" };
    case "awaiting_payment": return { label: "Accepted · pay to secure", tone: "brand" };
    case "upcoming": return { label: moveInText(b), tone: "success" };
    case "active": return { label: "Staying now", tone: "success" };
    case "completed": return { label: "Completed", tone: "neutral" };
    case "cancelled": return { label: "Declined", tone: "danger" };
    case "expired": return { label: "Expired", tone: "neutral" };
    default: return { label: "Booking", tone: "neutral" };
  }
}

/** Newest activity first: the date a booking was last acted on. */
export const tripTime = (b) =>
  b?.acceptedDate || b?.bookingDate
  || new Date(b?.payment_date || b?.action_date || b?.booking_date || b?.created_at || 0).getTime() || 0;
