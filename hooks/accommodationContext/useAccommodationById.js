import { useEffect, useState } from "react";
import API_BASE_URL from "../../utils/api/api";
import { cachedGet, peekCached } from "../../utils/apiCache";

// A hostel's page rarely changes; the server clears its own copy when the
// owner edits it, and the phone checks back after this long.
const MAX_AGE_MS = 10 * 60 * 1000;

/**
 * One hostel. Opens instantly from the copy saved on this device, then checks
 * for changes only when that copy is older than 10 minutes. Listing details
 * are public, so no sign-in is needed (shared links work for everyone).
 */
export const useAccommodationById = (accommodationId) => {
  const [accommodation, setAccommodation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!accommodationId) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    const url = `${API_BASE_URL}/api/accommodations/${accommodationId}`;

    (async () => {
      setError(null);
      const saved = await peekCached(url);
      if (active && saved?.data) {
        setAccommodation(saved.data);
        setLoading(false);
      } else if (active) {
        setLoading(true);
      }
      try {
        const { data } = await cachedGet(url, { maxAgeMs: MAX_AGE_MS });
        if (active) setAccommodation(data?.data || null);
      } catch (err) {
        console.error("Accommodation by ID error:", err);
        if (active && !saved?.data) {
          setError(err.message);
          setAccommodation(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [accommodationId]);

  return { accommodation, loading, error };
};
