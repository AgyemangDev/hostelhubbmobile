import API_BASE_URL from "./api";
import { cachedGet } from "../apiCache";

const CACHE_MS = 30 * 60 * 1000;
let cached = null;

/**
 * Every school HostelHubb operates in (set in the dashboard under Schools):
 * [{ id, name, code, logo_url, offers_storage }]. Empty list if offline.
 */
export async function getSchools() {
  if (cached && cached.expires > Date.now()) return cached.schools;
  try {
    // Saved on the device for a day; schools change a few times a term.
    const { data } = await cachedGet(`${API_BASE_URL}/api/schools`, { maxAgeMs: 24 * 60 * 60 * 1000 });
    const schools = Array.isArray(data?.schools) ? data.schools : [];
    cached = { schools, expires: Date.now() + CACHE_MS };
    return schools;
  } catch {
    return cached?.schools || [];
  }
}
