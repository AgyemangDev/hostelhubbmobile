// services/laundry.js — HostelHubb Laundry (backend: modules/laundry/student.routes.js).
// Paying for an order goes through services/paymentService.js (type "laundry").
import { auth } from "../lib/firebase/FirebaseConfig";
import API_BASE_URL from "../utils/api/api";
import { cachedGet } from "../utils/apiCache";

async function request(path, { method = "GET", body, signedIn = true } = {}) {
  const headers = {};
  if (signedIn) {
    const user = auth.currentUser;
    if (!user) throw Object.assign(new Error("Please sign in first."), { status: 401 });
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }
  if (body !== undefined) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(`${API_BASE_URL}/api/laundry${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw Object.assign(new Error("No connection. Check your internet and try again."), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), { status: res.status, code: data.code });
  return data;
}

/** Partners with items at the price students pay. */
export const getLaundryCatalog = async () => (await cachedGet(`${API_BASE_URL}/api/laundry/catalog`, { maxAgeMs: 5 * 60 * 1000 })).data;
export const getLaundryOrders = () => request("/orders");
export const getLaundryOrder = (id) => request(`/orders/${id}`);
/** status: "picked_up" (I handed it over) | "delivered" (I received it). */
export const confirmLaundryStatus = (id, status) => request(`/orders/${id}/status`, { method: "PATCH", body: { status } });
