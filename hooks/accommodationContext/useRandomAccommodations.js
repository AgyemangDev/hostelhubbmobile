import { useState, useEffect, useContext } from "react";
import { UserContext } from "../../context/UserContext";
import API_BASE_URL from "../../utils/api/api";
import { cachedGet, peekCached } from "../../utils/apiCache";

// The home list is kept on the device for this long before asking again.
const MAX_AGE_MS = 15 * 60 * 1000;

/**
 * Hostels for the home screen. Drawn instantly from the last saved list, and
 * refreshed from the server at most every 15 minutes. Public data, so it no
 * longer waits for (or refetches after) sign-in.
 */
export const useRandomAccommodations = (limit = 40) => {
  const { userInfo } = useContext(UserContext);
  const selectedUniversity = userInfo?.institution;

  const [accommodations, setAccommodations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ limit, fields: "card" });
    if (selectedUniversity) params.append("institution", selectedUniversity);
    const url = `${API_BASE_URL}/api/accommodations/random?${params}`;

    (async () => {
      setError(null);
      const saved = await peekCached(url);
      if (active && saved?.data?.length) setAccommodations(saved.data);
      else if (active) setLoading(true);
      try {
        const { data } = await cachedGet(url, { maxAgeMs: MAX_AGE_MS });
        if (active) setAccommodations(data?.data || []);
      } catch (err) {
        console.error("Random accommodations error:", err);
        if (active && !saved?.data?.length) {
          setError(err.message);
          setAccommodations([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [selectedUniversity, limit]);

  return { accommodations, loading, error };
};
