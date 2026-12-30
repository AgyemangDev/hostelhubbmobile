// Short ads for HostelHubb's own services, shown as glass cards between the
// listing rails on Home (and the agent one on Profile). Plain words: say what
// the service does for a student, nothing more. Every route here is a real
// screen in the app. `short` is the title on a half-width tile.

export const HOME_PROMOS = {
  laundry: {
    key: "laundry",
    eyebrow: "LAUNDRY",
    icon: "shirt-outline",
    title: "Dirty laundry? We're here for you",
    body: "We pick it up, wash it and bring it back.",
    cta: "Book a pickup",
    route: "/laundry",
    image: require("../assets/images/promos/laundry.jpg"),
  },
  agent: {
    key: "agent",
    eyebrow: "CAMPUS AGENTS",
    icon: "videocam-outline",
    title: "Get paid as a campus agent",
    body: "Post room tours around your school. Students book, you get paid.",
    cta: "Join",
    route: "/hubclips/become-agent",
    image: require("../assets/images/promos/room-tour.jpg"),
  },
  transport: {
    key: "transport",
    eyebrow: "TRANSPORT",
    icon: "bus-outline",
    title: "Going home for the break?",
    short: "Going home?",
    body: "Pick your bus seat and pay in the app.",
    cta: "Book a seat",
    route: "/(categories)/(transport)",
    image: require("../assets/images/promos/bus-park.jpg"),
  },
  storage: {
    key: "storage",
    eyebrow: "STORAGE",
    icon: "cube-outline",
    title: "Leaving campus for vacation?",
    short: "Store your things",
    body: "We keep your things safe till you're back.",
    cta: "Store my things",
    route: "/(StorageForm)",
    image: require("../assets/images/promos/storage.jpg"),
  },
};
