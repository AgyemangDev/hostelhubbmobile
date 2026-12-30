// The Hubclips campus agent programme, as it is pitched in the app (home
// card, a slide in the clips feed, Profile and app/hubclips/become-agent).
// Students see these ads too, so they say what an agent does and that agents
// get paid, without prices or how earnings are worked out. The pricing
// itself is shown to agents when they post (app/hubclips/new).

export const AGENT_SHARE_URL = "https://hostelhubb.com/agents";

// Fees, payout timing and refunds are spelled out here, not in the app's ads.
export const HUBCLIP_TERMS_URL = "https://hostelhubb.com/terms/hubclipps";

export const AGENT_EARNING = "Post rooms, and when students pay, we pay you into your HostelHubb wallet.";

export const AGENT_SHARE_MESSAGE = `Become a campus agent on HostelHubb. Post room tours around your school and get paid when students book: ${AGENT_SHARE_URL}`;

export const AGENT_STEPS = [
  { icon: "person-circle-outline", title: "Set up your profile", subtitle: "Your name, your school and a few words about you." },
  { icon: "videocam-outline", title: "Post room tours", subtitle: "Film short videos of rooms around your campus." },
  { icon: "chatbubbles-outline", title: "Reply to students", subtitle: "Accept bookings and chat with students in the app." },
  { icon: "wallet-outline", title: "Get paid", subtitle: "Students pay on HostelHubb. Your earnings go to your wallet once they move in." },
];

export const AGENT_PERKS = [
  { icon: "time-outline", title: "On your own time", body: "Film rooms between lectures or at weekends." },
  { icon: "school-outline", title: "Any campus", body: "Agents are welcome at every school HostelHubb serves." },
  { icon: "shield-checkmark-outline", title: "Paid through the app", body: "Students pay on HostelHubb, so you never chase anyone for money." },
];

export const AGENT_RULES = [
  "Only post rooms you have seen and that are really available.",
  "Keep chats and payments on HostelHubb for your own security.",
  "HostelHubb checks every clip before it goes live.",
];
