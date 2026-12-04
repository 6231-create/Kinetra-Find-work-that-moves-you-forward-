import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, Trash2, Check, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { EmptyStateIllustration } from '../components/PastelIllustrations';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';

const TYPE_STYLES = {
  application_status: { label: 'Application', cls: 'bg-[#EDE9FE] text-[#5B21B6]' },
  new_application: { label: 'New Applicant', cls: 'bg-[#E0F2FE] text-[#0369A1]' },
  company_verification: { label: 'Verification', cls: 'bg-[#DCFCE7] text-[#15803D]' },
  moderation: { label: 'Moderation', cls: 'bg-[#FCE7F3] text-[#BE185D]' },
  system: { label: 'System', cls: 'bg-[#FAF9FC] text-[#645A72]' },
};

export default function NotificationsPage() {
  const { setUnreadCount } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const navigate = useNavigate();

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      const items = data.notifications || [];
      setNotifications(items);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadTotal = useMemo(() => notifications.filter((n) => !n.readAt).length, [notifications]);
  const readTotal = useMemo(() => notifications.filter((n) => Boolean(n.readAt)).length, [notifications]);

  const visibleNotifications = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.readAt);
    if (filter === 'read') return notifications.filter((n) => Boolean(n.readAt));
    return notifications;
  }, [notifications, filter]);

  const handleMarkSingleRead = async (e, item) => {
    e.stopPropagation();
    if (item.readAt) return;
    try {
      await api.patch(`/notifications/${item._id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleDeleteSingle = async (e, item) => {
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${item._id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== item._id));
      if (!item.readAt) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
      toast.success('Notification removed');
    } catch {
      toast.error('Failed to remove notification');
    }
  };

  const handleOpen = async (item) => {
    if (!item.readAt) {
      try {
        await api.patch(`/notifications/${item._id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, readAt: new Date().toISOString() } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Ignore silent read update failure
      }
    }
    if (item.relatedUrl) {
      navigate(item.relatedUrl);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))
      );
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const handleClearRead = async () => {
    setClearing(true);
    try {
      const { data } = await api.delete('/notifications/clear-read');
      setNotifications((prev) => prev.filter((n) => !n.readAt));
      toast.success(data.message || 'Cleared read notifications');
    } catch {
      toast.error('Failed to clear read notifications');
    } finally {
      setClearing(false);
    }
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Stay updated on application reviews, interviews, and verification alerts."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {unreadTotal > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
            >
              <CheckCheck className="h-4 w-4 text-[#5B21B6]" />
              Mark all read
            </button>
          )}
          {readTotal > 0 && (
            <button
              type="button"
              disabled={clearing}
              onClick={handleClearRead}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE4F2] bg-white px-4 py-2 text-xs font-bold text-[#645A72] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {clearing ? 'Clearing...' : 'Clear read'}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${notifications.length})` },
            { id: 'unread', label: `Unread (${unreadTotal})` },
            { id: 'read', label: `Read (${readTotal})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                filter === tab.id
                  ? 'bg-[#1B1524] text-white'
                  : 'border border-[#EAE4F2] bg-white text-[#645A72] hover:border-[#1B1524] hover:text-[#1B1524]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="skeleton h-64 rounded-[20px]" />
        ) : visibleNotifications.length === 0 ? (
          <div className="saas-card p-12 text-center">
            <EmptyStateIllustration />
            <p className="mt-3 text-sm font-semibold text-[#645A72]">
              {filter === 'unread'
                ? 'You are all caught up — no unread notifications.'
                : filter === 'read'
                ? 'No read notifications yet.'
                : 'No notifications yet.'}
            </p>
            {filter !== 'all' && notifications.length > 0 && (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="btn-secondary mt-4 rounded-full px-5 py-2 text-xs"
              >
                Show All Notifications
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#EAE4F2] overflow-hidden rounded-[20px] border border-[#EAE4F2] bg-white">
            {visibleNotifications.map((n) => {
              const typeMeta = TYPE_STYLES[n.type] || TYPE_STYLES.system;
              return (
                <div
                  key={n._id}
                  className={`flex w-full flex-col justify-between gap-3 p-5 text-left transition hover:bg-[#FAF9FC] sm:flex-row sm:items-center ${
                    !n.readAt ? 'bg-[#EDE9FE]/35' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpen(n)}
                    className="min-w-0 flex-1 text-left focus:outline-none"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {!n.readAt && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[#5B21B6]"
                          title="Unread"
                        />
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${typeMeta.cls}`}
                      >
                        {typeMeta.label}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#1B1524]">{n.title}</h3>
                    </div>
                    <p className="mt-1.5 text-sm text-[#645A72]">{n.message}</p>
                    <p className="mt-1.5 text-[11px] font-medium text-[#645A72]/80">
                      {formatRelativeTime(n.createdAt)} · {formatDateTime(n.createdAt)}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                    {!n.readAt && (
                      <button
                        type="button"
                        onClick={(e) => handleMarkSingleRead(e, n)}
                        title="Mark as read"
                        className="inline-flex items-center gap-1 rounded-full border border-[#EAE4F2] bg-white px-3 py-1.5 text-[11px] font-bold text-[#5B21B6] transition hover:border-[#5B21B6]"
                      >
                        <Check className="h-3 w-3" />
                        Mark read
                      </button>
                    )}
                    {n.relatedUrl && (
                      <button
                        type="button"
                        onClick={() => handleOpen(n)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#EAE4F2] bg-white px-3 py-1.5 text-[11px] font-bold text-[#1B1524] transition hover:border-[#1B1524]"
                        title="Open related view"
                      >
                        Open
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSingle(e, n)}
                      title="Remove notification"
                      aria-label="Remove notification"
                      className="rounded-full p-2 text-[#645A72] transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
