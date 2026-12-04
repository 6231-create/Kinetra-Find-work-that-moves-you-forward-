import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const LOCAL_KEY = 'tb_guest_bookmarks';

export default function useBookmarks() {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [togglingId, setTogglingId] = useState(null);

  const loadBookmarks = useCallback(async () => {
    if (user?.role === 'candidate') {
      try {
        // Read and clear guest bookmarks synchronously to prevent StrictMode double-toggle
        let guestIds = [];
        try {
          const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
          if (Array.isArray(raw) && raw.length > 0) {
            guestIds = raw;
            localStorage.removeItem(LOCAL_KEY);
          }
        } catch {
          guestIds = [];
        }

        const { data } = await api.get('/candidates/bookmarks');
        let currentIds = data.savedIds || [];

        const toSync = guestIds.filter((gid) => !currentIds.includes(String(gid)));
        if (toSync.length > 0) {
          await Promise.all(
            toSync.map((gid) => api.post(`/candidates/bookmarks/${gid}`).catch(() => null))
          );
          const refreshed = await api.get('/candidates/bookmarks');
          setSavedIds(refreshed.data.savedIds || []);
          setSavedJobs(refreshed.data.savedJobs || []);
          return;
        }

        setSavedIds(currentIds);
        setSavedJobs(data.savedJobs || []);
      } catch {
        setSavedIds([]);
        setSavedJobs([]);
      }
      return;
    }

    try {
      const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
      setSavedIds(Array.isArray(local) ? local : []);
    } catch {
      setSavedIds([]);
    }
  }, [user?.role]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const isBookmarked = useCallback(
    (jobId) => savedIds.includes(String(jobId)),
    [savedIds]
  );

  const toggleBookmark = useCallback(
    async (jobId) => {
      const id = String(jobId);
      setTogglingId(id);

      if (user?.role === 'candidate') {
        try {
          const { data } = await api.post(`/candidates/bookmarks/${id}`);
          setSavedIds(data.savedIds || []);
          toast.success(data.message);
          loadBookmarks();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Unable to update bookmark');
        } finally {
          setTogglingId(null);
        }
        return;
      }

      const exists = savedIds.includes(id);
      const next = exists ? savedIds.filter((item) => item !== id) : [...savedIds, id];
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      setSavedIds(next);
      toast.success(exists ? 'Removed from saved roles' : 'Saved role locally');
      setTogglingId(null);
    },
    [user?.role, savedIds, loadBookmarks]
  );

  return {
    savedIds,
    savedJobs,
    isBookmarked,
    toggleBookmark,
    togglingId,
    reloadBookmarks: loadBookmarks,
  };
}
