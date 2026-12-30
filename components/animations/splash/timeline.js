// Timeline for the launch animation (components/animations/splash/LogoMorph).
// One clock `t` runs from 0 to DURATION ms; every piece reads its own window
// from it, so the whole sequence stays in sync on the UI thread.
//
//   0.08–1.0s  the five services appear around the centre, one after another
//   1.15–1.8s  they fly into the roof's peak and shrink away
//   1.35–2.0s  the roof draws itself
//   1.65–2.35s "Hostel", then the "Hubb" tag, then the services line
// Every window below is written at base speed; SLOW stretches the whole
// sequence evenly (1.35 → about 3.5s) without retuning each piece.
export const SLOW = 1.35;
export const DURATION = 2600 * SLOW;

export const SERVICES = [
  { image: require("../../../assets/images/launch/rooms.jpg"), label: "Rooms" },
  { image: require("../../../assets/images/launch/transport.jpg"), label: "Transport" },
  { image: require("../../../assets/images/launch/storage.jpg"), label: "Storage" },
  { image: require("../../../assets/images/launch/laundry.jpg"), label: "Laundry" },
  { image: require("../../../assets/images/launch/data.jpg"), label: "Data" },
];

/** 0 → 1 progress of t through [start, end] (base-speed ms), eased out. */
export function segment(t, start, end) {
  "worklet";
  const x = Math.min(1, Math.max(0, (t / SLOW - start) / (end - start)));
  return 1 - Math.pow(1 - x, 3);
}
