// Checks for the laundry steps. The backend repeats them (paymentInitiationService).
export const isGhanaPhone = (p) => /^(0\d{9}|\+233\d{9})$/.test(String(p || "").replace(/\s+/g, ""));

export function pickupErrors(d) {
  return {
    pickup: d.pickup.trim().length < 3 ? "Where should we pick up? e.g. hall or hostel, room, landmark" : null,
    delivery: !d.sameDelivery && d.delivery.trim().length < 3 ? "Where should we deliver?" : null,
    when: !d.date || !d.window ? "Choose a pickup day and time" : null,
  };
}

export function contactErrors(d) {
  return { phone: !isGhanaPhone(d.phone) ? "Enter a Ghana number, e.g. 0241234567" : null };
}

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
