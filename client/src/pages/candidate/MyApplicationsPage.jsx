import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Calendar, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getFileUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ApplicationPipeline from '../../components/ApplicationPipeline';
import ConfirmModal from '../../components/ConfirmModal';
import { EmptyStateIllustration } from '../../components/PastelIllustrations';
import { formatDate } from '../../utils/formatters';

export default function MyApplicationsPage() {
  const { updateLocalApplicationStatus, refreshCandidateApplications } = useAuth();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/my');
      setApplications(data.applications || []);
      refreshCandidateApplications();
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      await api.patch(`/applications/${withdrawTarget._id}/withdraw`);
      toast.success('Application withdrawn');
      setApplications((prev) =>
        prev.map((a) => (a._id === withdrawTarget._id ? { ...a, status: 'withdrawn' } : a))
      );
      updateLocalApplicationStatus(withdrawTarget._id, 'withdrawn');
      setWithdrawTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to withdraw application');
    } finally {
      setWithdrawing(false);
    }
  };

  const filtered = statusFilter
    ? applications.filter((a) => a.status === statusFilter)
    : applications;

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Monitor application stages, interview dates, and recruiter feedback."
      actions={
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2 text-sm font-semibold text-[#1B1524]"
        >
          <option value="">All Statuses</option>
          <option value="applied">Applied</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="interview">Interview</option>
          <option value="offered">Offered</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[20px]" />
      ) : filtered.length === 0 ? (
        <div className="saas-card p-12 text-center">
          <EmptyStateIllustration />
          <p className="mt-3 text-sm font-semibold text-[#645A72]">No applications found.</p>
          <Link to="/jobs" className="btn-primary mt-4 inline-block rounded-full px-5 py-2 text-xs">
            Browse Openings →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div key={app._id} className="saas-card space-y-4 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/jobs/${app.jobId?._id}`}
                      className="text-base font-extrabold text-[#1B1524] hover:text-[#5B21B6]"
                    >
                      {app.jobId?.title || 'Job Opening'}
                    </Link>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="mt-1 text-sm text-[#645A72]">
                    {app.jobId?.companyId?.name} · {app.jobId?.location} ({app.jobId?.workMode})
                  </p>
                  <p className="mt-1 text-xs text-[#645A72]/80">
                    Applied on {formatDate(app.appliedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  {app.resumeSnapshot?.url && (
                    <a
                      href={getFileUrl(app.resumeSnapshot.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#5B21B6]" />
                      Resume
                    </a>
                  )}
                  {['applied', 'shortlisted', 'interview'].includes(app.status) && (
                    <button
                      type="button"
                      onClick={() => setWithdrawTarget(app)}
                      className="rounded-full border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>

              <ApplicationPipeline status={app.status} appliedAt={app.appliedAt} />

              {(app.interviewDate || app.recruiterNotes) && (
                <div className="space-y-2 rounded-2xl border border-[#DDD6FE] bg-[#EDE9FE]/35 p-4 text-xs text-[#1B1524]">
                  {app.interviewDate && (
                    <p className="flex items-center gap-1.5 font-bold text-[#5B21B6]">
                      <Calendar className="h-3.5 w-3.5" />
                      Interview scheduled for {formatDate(app.interviewDate)}
                    </p>
                  )}
                  {app.recruiterNotes && (
                    <p className="flex items-start gap-1.5">
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B21B6]" />
                      <span>
                        <strong>Recruiter Note:</strong> {app.recruiterNotes}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message={`Are you sure you want to withdraw your application for "${withdrawTarget?.jobId?.title}"?`}
        confirmLabel="Withdraw"
        loading={withdrawing}
        onConfirm={handleWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
    </DashboardLayout>
  );
}
