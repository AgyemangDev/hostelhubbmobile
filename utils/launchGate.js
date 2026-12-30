// utils/launchGate.js
//
// Tells the launch animation (components/layout/LaunchOverlay) when the app
// underneath is ready to be shown: the signed-in user is known and the first
// screen has been chosen. MainLayout calls markLaunchReady().
let ready = false;
const listeners = new Set();

export function markLaunchReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

/** Calls fn once the app is ready (right away if it already is). Returns an unsubscribe. */
export function onLaunchReady(fn) {
  if (ready) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}
