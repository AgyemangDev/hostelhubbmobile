// Timeline for the launch animation (components/animations/splash/LogoMorph).
// One clock `t` runs from 0 to DURATION ms; every piece reads its own window
// from it, so the whole sequence stays in sync on the UI thread.
//
//   0.08–1.0s  the five services appear around the centre, one after another
//   1.15–1.8s  they fly into the roof's peak and shrink away
//   1.35–2.0s  the roof draws itself
//   1.65–2.35s "Hostel", then the "Hubb" tag, then the services line
export const DURATION = 2600;

export const SERVICES = [
  { icon: "bed-outline", label: "Rooms" },
  { icon: "bus", label: "Transport" },
  { icon: "package-variant-closed", label: "Storage" },
  { icon: "washing-machine", label: "Laundry" },
  { icon: "wifi", label: "Data" },
];

/** 0 → 1 progress of t through [start, end], eased out. */
export function segment(t, start, end) {
  "worklet";
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return 1 - Math.pow(1 - x, 3);
}
