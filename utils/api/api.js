import Constants from "expo-constants";

const PRODUCTION_API = "https://hostelhubbmobilebackend.onrender.com";
const LOCAL_PORT = 3002;

/**
 * Local development (`npx expo start`) talks to the backend running on this
 * computer; store builds and OTA updates always use production (__DEV__ is
 * false in release bundles).
 *
 * The computer's address is taken from where Metro is served (e.g.
 * 192.168.1.20:8081), so it works on a real phone on the same Wi-Fi and on
 * emulators. Set EXPO_PUBLIC_API_BASE_URL in .env.local to override it, e.g.
 * to point a dev build at production.
 */
function devApiUrl() {
  if (process.env.EXPO_PUBLIC_API_BASE_URL) return process.env.EXPO_PUBLIC_API_BASE_URL;
  const host = (Constants.expoConfig?.hostUri || "").split(":")[0];
  return host ? `http://${host}:${LOCAL_PORT}` : `http://localhost:${LOCAL_PORT}`;
}

const API_BASE_URL = __DEV__ ? devApiUrl() : PRODUCTION_API;

export default API_BASE_URL;
