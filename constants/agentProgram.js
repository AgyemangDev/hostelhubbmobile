// The Hubclips agent programme, as it is pitched in the app (home banner,
// a slide in the clips feed, and app/hubclips/become-agent). The website's
// /agents page tells the same story; keep the two in step.
import { quoteClip } from "./hubclipPricing";

export const AGENT_SHARE_URL = "https://hostelhubb.com/agents";

// A worked example, priced the way the server prices it.
export const AGENT_EXAMPLE = (() => {
  const hostelPrice = 3600;
  const profit = 400;
  return { hostelPrice, profit, ...quoteClip({ kind: "agent", hostelPrice, agentProfit: profit }) };
})();

export const AGENT_STEPS = [
  { icon: "person-circle-outline", title: "Set up your agent profile", subtitle: "Your name, your school and a short bio. Students see it on every room you post." },
  { icon: "videocam-outline", title: "Post a room tour", subtitle: "Film a short video of a room near your campus, set the hostel's price and add your profit." },
  { icon: "chatbubbles-outline", title: "Answer students in the app", subtitle: "Accept booking requests and chat with students on HostelHubb. Everything stays on record." },
  { icon: "wallet-outline", title: "Get paid", subtitle: "The student pays through HostelHubb, the hostel is paid straight away, and your profit lands in your wallet once they move in." },
];

export const AGENT_PERKS = [
  { icon: "cash-outline", title: "You set your profit", body: "Add what your time is worth on top of the hostel's price." },
  { icon: "school-outline", title: "Any campus", body: "Agents are welcome at every university and college HostelHubb serves." },
  { icon: "shield-checkmark-outline", title: "No chasing payments", body: "Students pay through HostelHubb, so you never handle cash." },
];

export const AGENT_RULES = [
  "Only post rooms you have seen and that are really available.",
  "Keep chats and payments on HostelHubb. Messages with phone numbers or payment details aren't delivered.",
  "HostelHubb checks every clip before it goes live.",
];
