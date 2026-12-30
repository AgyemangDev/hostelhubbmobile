import API_BASE_URL from "../utils/api/api";
import { auth } from "../lib/firebase/FirebaseConfig";

/**
 * Hubclipps marketplace API (/api/hubclipps-market): agent profiles, saved
 * hostels, requests on my clips, held payments and chat.
 */
const BASE = `${API_BASE_URL}/api/hubclipps-market`;

async function call(path, { method = "GET", body, auth: needsAuth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (needsAuth) {
    const user = auth.currentUser;
    if (!user) throw new Error("Sign in to continue.");
    headers.Authorization = `Bearer ${await user.getIdToken(false)}`;
  }
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), { status: res.status });
  return data;
}

const q = (params) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

const market = {
  // Saved hostels
  searchPlaces: (params) => call(`/places?${q(params)}`),
  myPlaces: () => call("/places/mine"),
  // Agents and profiles
  myAgentProfile: () => call("/agents/me").then((r) => r.profile),
  saveAgentProfile: (body) => call("/agents/me", { method: "PUT", body }).then((r) => r.profile),
  profile: (id) => call(`/profiles/${encodeURIComponent(id)}`, { auth: false }),
  // My clips and the requests on them
  myClips: () => call("/clips/mine"),
  setAvailability: (id, available) => call(`/clips/${encodeURIComponent(id)}/availability`, { method: "PATCH", body: { available } }),
  requests: () => call("/requests"),
  accept: (bookingId) => call(`/requests/${encodeURIComponent(bookingId)}/accept`, { method: "POST" }),
  decline: (bookingId) => call(`/requests/${encodeURIComponent(bookingId)}/decline`, { method: "POST" }),
  // After paying for a clip
  settlement: (bookingId) => call(`/bookings/${encodeURIComponent(bookingId)}/settlement`).then((r) => r.settlement),
  movedIn: (bookingId) => call(`/bookings/${encodeURIComponent(bookingId)}/moved-in`, { method: "POST" }),
  reportProblem: (bookingId, problem) => call(`/bookings/${encodeURIComponent(bookingId)}/problem`, { method: "POST", body: { problem } }),
  // Chat
  chats: () => call("/chats"),
  openChat: (hubclipId) => call("/chats", { method: "POST", body: { hubclip_id: hubclipId } }),
  chat: (id) => call(`/chats/${encodeURIComponent(id)}`),
  messages: (id, before) => call(`/chats/${encodeURIComponent(id)}/messages?${q({ before })}`),
  send: (id, body) => call(`/chats/${encodeURIComponent(id)}/messages`, { method: "POST", body: { body } }),
  markRead: (id) => call(`/chats/${encodeURIComponent(id)}/read`, { method: "POST" }),
};

export const CHAT_STREAM_PATH = "/api/hubclipps-market/chats/stream";
export const CLIP_POST_URL = `${BASE}/clips`;
export default market;
