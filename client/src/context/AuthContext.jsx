import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tb_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('tb_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('tb_token')));
  const [unreadCount, setUnreadCount] = useState(0);
  const [candidateSkills, setCandidateSkills] = useState([]);
  const [candidateApplications, setCandidateApplications] = useState([]);

  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem('tb_token')) {
      setUnreadCount(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications');
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore background notification fetch errors
    }
  }, []);

  const refreshCandidateApplications = useCallback(async () => {
    if (!localStorage.getItem('tb_token')) {
      setCandidateApplications([]);
      return;
    }
    try {
      const { data } = await api.get('/applications/my');
      setCandidateApplications(data.applications || []);
    } catch {
      // Ignore background application fetch errors
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('tb_token');
    if (!activeToken) {
      setCandidateSkills([]);
      setCandidateApplications([]);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setCandidateSkills(data.profile?.skills || []);
      localStorage.setItem('tb_user', JSON.stringify(data.user));
      await Promise.all([
        refreshNotifications(),
        data.user?.role === 'candidate'
          ? refreshCandidateApplications()
          : Promise.resolve(setCandidateApplications([])),
      ]);
    } catch {
      localStorage.removeItem('tb_token');
      localStorage.removeItem('tb_user');
      setToken(null);
      setUser(null);
      setCandidateSkills([]);
      setCandidateApplications([]);
    } finally {
      setLoading(false);
    }
  }, [refreshNotifications, refreshCandidateApplications]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
      setUnreadCount(0);
      setCandidateSkills([]);
      setCandidateApplications([]);
    };
    window.addEventListener('tb:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('tb:unauthorized', handleUnauthorized);
  }, []);

  const recordSubmittedApplication = useCallback(
    (newApp) => {
      if (!newApp?._id) return;
      setCandidateApplications((prev) => {
        const filtered = prev.filter((item) => String(item._id) !== String(newApp._id));
        return [newApp, ...filtered];
      });
      refreshNotifications();
    },
    [refreshNotifications]
  );

  const updateLocalApplicationStatus = useCallback((appId, status) => {
    setCandidateApplications((prev) =>
      prev.map((item) => (String(item._id) === String(appId) ? { ...item, status } : item))
    );
  }, []);

  const appliedJobMap = useMemo(() => {
    const map = {};
    candidateApplications.forEach((app) => {
      const jId = app.jobId?._id || app.jobId;
      if (jId) {
        map[String(jId)] = app;
      }
    });
    return map;
  }, [candidateApplications]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('tb_token', data.token);
    localStorage.setItem('tb_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('tb_token', data.token);
    localStorage.setItem('tb_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setUnreadCount(0);
    setCandidateSkills([]);
    setCandidateApplications([]);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('tb_token');
    localStorage.removeItem('tb_user');
    setToken(null);
    setUser(null);
    setUnreadCount(0);
    setCandidateSkills([]);
    setCandidateApplications([]);
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'employer') return '/employer/dashboard';
    return '/candidate/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        unreadCount,
        candidateSkills,
        candidateApplications,
        appliedJobMap,
        setUnreadCount,
        login,
        register,
        logout,
        refreshUser,
        refreshNotifications,
        refreshCandidateApplications,
        recordSubmittedApplication,
        updateLocalApplicationStatus,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
