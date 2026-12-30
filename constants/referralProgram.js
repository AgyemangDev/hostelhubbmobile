// How the referral programme is described across the app (profile card,
// referral screen, notices). Codes are entered when paying for a hostel
// booking, a Hubclip room or storage (PayNow, StorageForm/ReferralStep);
// hosts can also sign up with a student's code. Laundry and transport don't
// take a code yet, so don't name them here until they do.

export const REFERRAL_PITCH = "Earn each time your code is used to pay on HostelHubb.";

export const REFERRAL_STEPS = [
  { icon: "share-social-outline", title: "Share your code", subtitle: "Send it to friends, or share your link." },
  { icon: "card-outline", title: "They use it when they pay", subtitle: "For a hostel booking, a Hubclip room or storage. They pay nothing extra." },
  { icon: "wallet-outline", title: "You earn", subtitle: "Your reward lands in your HostelHubb wallet once their payment goes through." },
];

export const HOST_REFERRAL = {
  title: "Know a hostel owner?",
  body: "If they list their hostel on HostelHubb with your code, you earn on every booking they get.",
  share: (code) =>
    `List your hostel on HostelHubb and reach students across campus. Use my referral code ${code} when you sign up: https://hostelhubb.com`,
};
