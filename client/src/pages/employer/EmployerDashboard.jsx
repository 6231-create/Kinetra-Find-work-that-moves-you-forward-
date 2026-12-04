import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Users, Briefcase, BadgeCheck, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import { EmptyStateIllustration } from '../../components/PastelIllustrations';
import { formatDate } from '../../utils/formatters';

export default function EmployerDashboard() {
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [recentApplicants, setRecentApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingAppId, setUpdatingAppId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [compRes, jobsRes, appRes] = await Promise.all([
        api.get('/companies/me'),
        api.get('/jobs/employer/my-jobs'),
        api.get('/applications/employer'),
      ]);
      setCompany(compRes.data.company);
      setJobs(jobsRes.data.jobs || []);
      setRecentApplicants(appRes.data.applications || []);
    } catch {
      toast.error('Failed to load employer dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleQuickAction = async (appId, status) => {
    setUpdatingAppId(appId);
    try {
      const { data } = await api.patch(`/applications/${appId}/status`, { status });
      toast.success(data.message);
      setRecentApplicants((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status } : a))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update status');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleDeleteJob = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/jobs/${deleteTarget._id}`);
      toast.success('Job listing deleted');
      setJobs((prev) => prev.filter((j) => j._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete listing');
    } finally {
      setDeleting(false);
    }
  };

  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicantsCount || 0), 0);
  const activeCount = jobs.filter((j) => j.status === 'published').length;

  return (
    <DashboardLayout
      title="Employer Dashboard"
      subtitle="Manage your job openings, review applicants in real time, and track verification."
      actions={
        <Link
          to="/employer/jobs/new"
          className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
        >
          <PlusCircle className="h-4 w-4" />
          Post New Opening
        </Link>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[20px]" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#EDE9FE] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Active Listings
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#5B21B6]">
                  <Briefcase className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524]">
                {activeCount}
              </p>
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#E0F2FE] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Total Applicants
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0369A1]">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524]">
                {totalApplicants}
              </p>
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#DCFCE7] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Company Status
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#15803D]">
                  <BadgeCheck className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="truncate text-sm font-bold text-[#1B1524]">{company?.name}</span>
                <StatusBadge status={company?.verificationStatus || 'pending'} />
              </div>
            </div>
          </div>

          {/* Active Job Listings Manager */}
          <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#EAE4F2] pb-3">
              <h2 className="font-editorial text-lg font-bold text-[#1B1524]">
                Active Job Listings Manager
              </h2>
              <Link
                to="/employer/applicants"
                className="text-xs font-bold text-[#5B21B6] hover:underline"
              >
                Full Applicants View →
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF9FC] p-10 text-center">
                <EmptyStateIllustration />
                <p className="mt-3 text-sm font-semibold text-[#645A72]">
                  You haven&apos;t posted any openings yet.
                </p>
                <Link
                  to="/employer/jobs/new"
                  className="mt-3 inline-block text-xs font-bold text-[#5B21B6] underline"
                >
                  Create your first listing →
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#EAE4F2] text-xs uppercase tracking-wider text-[#645A72]">
                    <tr>
                      <th className="pb-3 font-bold">Role</th>
                      <th className="pb-3 font-bold">Type</th>
                      <th className="pb-3 font-bold">Status</th>
                      <th className="pb-3 font-bold">Applicants</th>
                      <th className="pb-3 font-bold">Deadline</th>
                      <th className="pb-3 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE4F2]">
                    {jobs.map((job) => (
                      <tr key={job._id} className="transition hover:bg-[#FAF9FC]">
                        <td className="py-3.5 pr-4">
                          <Link
                            to={`/jobs/${job._id}`}
                            className="font-bold text-[#1B1524] hover:text-[#5B21B6]"
                          >
                            {job.title}
                          </Link>
                          <p className="text-xs text-[#645A72]">{job.location}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs font-semibold text-[#645A72]">
                          {job.type}
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={job.status} />
                        </td>
                        <td className="py-3.5 pr-4">
                          <Link
                            to={`/employer/jobs/${job._id}/applicants`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-bold text-[#5B21B6] transition hover:bg-[#1B1524] hover:text-white"
                          >
                            <Users className="h-3.5 w-3.5" />
                            {job.applicantsCount || 0}
                          </Link>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#645A72]">
                          {formatDate(job.deadline)}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/employer/jobs/${job._id}/edit`}
                              className="rounded-full p-2 text-[#645A72] hover:bg-[#EDE9FE] hover:text-[#5B21B6]"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(job)}
                              className="rounded-full p-2 text-[#645A72] hover:bg-rose-50 hover:text-rose-600"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Applicants Review Panel */}
          {recentApplicants.length > 0 && (
            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#EAE4F2] pb-3">
                <h2 className="font-editorial text-lg font-bold text-[#1B1524]">
                  Recent Applicants Review
                </h2>
                <Link
                  to="/employer/applicants"
                  className="text-xs font-bold text-[#5B21B6] hover:underline"
                >
                  Open full view →
                </Link>
              </div>
              <div className="divide-y divide-[#EAE4F2]">
                {recentApplicants.slice(0, 4).map((app) => (
                  <div
                    key={app._id}
                    className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#1B1524]">
                          {app.candidateId?.name}
                        </span>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-[#645A72]">
                        {app.jobId?.title} · {app.candidateId?.email} · Applied{' '}
                        {formatDate(app.appliedAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={updatingAppId === app._id || app.status === 'shortlisted'}
                        onClick={() => handleQuickAction(app._id, 'shortlisted')}
                        className="rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-bold text-[#5B21B6] transition hover:bg-[#DDD6FE] disabled:opacity-50"
                      >
                        {updatingAppId === app._id ? 'Saving...' : 'Shortlist'}
                      </button>
                      <button
                        type="button"
                        disabled={updatingAppId === app._id || app.status === 'interview'}
                        onClick={() => handleQuickAction(app._id, 'interview')}
                        className="rounded-full bg-[#FCE7F3] px-3 py-1 text-xs font-bold text-[#BE185D] transition hover:bg-[#FBCFE8] disabled:opacity-50"
                      >
                        Interview
                      </button>
                      <button
                        type="button"
                        disabled={updatingAppId === app._id || app.status === 'rejected'}
                        onClick={() => handleQuickAction(app._id, 'rejected')}
                        className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Job Listing"
        message={`Deleting "${deleteTarget?.title}" will permanently remove the listing and its associated applications.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={handleDeleteJob}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
