import { useState, useEffect, useCallback, useRef, useContext } from "react";
import { UserContext } from "../../context/UserContext";
import API_BASE_URL from "../../utils/api/api";
import { cachedGet, peekCached } from "../../utils/apiCache";

// Pages are kept on the device for this long; pull to refresh checks now.
const MAX_AGE_MS = 10 * 60 * 1000;

const PAGE_SIZE = 20;

export const useAccommodations = () => {
  const { userInfo } = useContext(UserContext);
  const selectedUniversity = userInfo?.institution; // optional now

  const [accommodations, setAccommodations] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  const loadingRef = useRef(false);

  const fetchPage = useCallback(async (pageNumber = 0, replace = false, force = false) => {
    if (!replace && loadingRef.current) return;

    try {
      loadingRef.current = true;
      setLoading(true);
      setError(null);

      // Institution is optional; the endpoint is public, so no sign-in needed.
      const params = new URLSearchParams({ page: pageNumber, pageSize: PAGE_SIZE, fields: 'card' });
      if (selectedUniversity) params.append('institution', selectedUniversity);
      const url = `${API_BASE_URL}/api/accommodations?${params}`;

      // First page: draw the saved copy immediately while checking for changes.
      if (pageNumber === 0 && replace && !force) {
        const saved = await peekCached(url);
        if (saved?.data?.length) setAccommodations(saved.data);
      }

      const { data: result } = await cachedGet(url, { maxAgeMs: MAX_AGE_MS, force });
      const data = result?.data || [];

      replace ? setAccommodations(data) : setAccommodations(prev => [...prev, ...data]);
      setPage(pageNumber);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      console.error('Accommodations fetch error:', err);
      setError(err.message);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [selectedUniversity]);

  useEffect(() => {
    setAccommodations([]);
    setPage(0);
    setHasMore(true);
    setError(null);
    fetchPage(0, true); // fetch regardless of auth state
  }, [selectedUniversity, fetchPage]);

  const loadMore = useCallback(() => {
    if (!loadingRef.current && hasMore) fetchPage(page + 1);
  }, [page, hasMore, fetchPage]);

  const refresh = useCallback(() => {
    if (!loadingRef.current) { setHasMore(true); fetchPage(0, true, true); }
  }, [fetchPage]);

  return { accommodations, loading, error, hasMore, loadMore, refresh, selectedUniversity };
};