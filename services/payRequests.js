import API_BASE_URL from "../utils/api/api";

/**
 * "Pay for me" links: a student asks someone else (a parent, a relative) to
 * pay for an order. The payer opens hostelhubb.com/pay/<token>; the order is
 * only created once they've paid. Backend: /api/pay-requests.
 */
async function call(user, path, options = {}) {
  if (!user) throw new Error("You must be logged in to continue");
  const token = await user.getIdToken(false);
  const response = await fetch(`${API_BASE_URL}/api/pay-requests${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || "Something went wrong. Please try again.");
  return data;
}

/**
 * serviceType: accommodation | hubclip | storage | laundry | data | transport
 * payload: what the normal checkout would send (bookingId / groupRef as serviceRefId, items, …)
 * → { id, url, status, amount, summary, expiresAt, … }
 */
export const createPayRequest = (user, { serviceType, serviceRefId, payload = {}, note }) =>
  call(user, "", { method: "POST", body: JSON.stringify({ ...payload, serviceType, serviceRefId, note }) });

export const getPayRequest = (user, id) => call(user, `/${encodeURIComponent(id)}`);
export const listPayRequests = (user) => call(user, "/mine");
export const cancelPayRequest = (user, id) => call(user, `/${encodeURIComponent(id)}/cancel`, { method: "POST" });
