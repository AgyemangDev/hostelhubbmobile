import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Saves public API responses on the device so screens open instantly and the
 * backend is only asked again when the saved copy is old.
 *
 *   cachedGet(url, { maxAgeMs })  → { data, fromCache }
 *     - younger than maxAgeMs: returned straight from the device, no network
 *     - older: asks the server with the saved ETag; "304 Not Modified" keeps
 *       the saved copy (empty response, nothing re-downloaded)
 *     - offline or server error: falls back to the saved copy if there is one
 *   peekCached(url)                → the saved data (any age) or null, for
 *                                    drawing the screen before revalidating
 *
 * Only for public data that's the same for everyone (hostels, schools,
 * catalogs). Never for anything personal.
 */
const PREFIX = "apicache:v1:";
const INDEX_KEY = `${PREFIX}__index`;
const MAX_ENTRIES = 80;
const memory = new Map(); // key → { data, etag, savedAt }

let indexCache = null;
async function loadIndex() {
  if (indexCache) return indexCache;
  try {
    indexCache = JSON.parse((await AsyncStorage.getItem(INDEX_KEY)) || "{}");
  } catch {
    indexCache = {};
  }
  return indexCache;
}

async function read(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    const entry = raw ? JSON.parse(raw) : null;
    if (entry) memory.set(key, entry);
    return entry;
  } catch {
    return null;
  }
}

async function write(key, entry) {
  memory.set(key, entry);
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(entry));
    const index = await loadIndex();
    index[key] = entry.savedAt;
    const keys = Object.keys(index);
    if (keys.length > MAX_ENTRIES) {
      // Drop the oldest so the cache never grows without limit.
      const oldest = keys.sort((a, b) => index[a] - index[b]).slice(0, keys.length - MAX_ENTRIES);
      oldest.forEach((k) => {
        delete index[k];
        memory.delete(k);
      });
      await AsyncStorage.multiRemove(oldest.map((k) => PREFIX + k));
    }
    await AsyncStorage.setItem(INDEX_KEY, JSON.stringify(index));
  } catch {
    // Storage full or unavailable: the in-memory copy still works this session.
  }
}

export async function peekCached(url) {
  return (await read(url))?.data ?? null;
}

export async function cachedGet(url, { maxAgeMs = 5 * 60 * 1000, force = false } = {}) {
  const entry = await read(url);
  if (entry && !force && Date.now() - entry.savedAt < maxAgeMs) {
    return { data: entry.data, fromCache: true };
  }
  try {
    const res = await fetch(url, { headers: entry?.etag ? { "If-None-Match": entry.etag } : {} });
    if (res.status === 304 && entry) {
      await write(url, { ...entry, savedAt: Date.now() });
      return { data: entry.data, fromCache: true };
    }
    if (!res.ok) {
      if (entry) return { data: entry.data, fromCache: true };
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Something went wrong. Please try again.");
    }
    const data = await res.json();
    await write(url, { data, etag: res.headers.get("etag"), savedAt: Date.now() });
    return { data, fromCache: false };
  } catch (err) {
    if (entry) return { data: entry.data, fromCache: true };
    throw err;
  }
}
