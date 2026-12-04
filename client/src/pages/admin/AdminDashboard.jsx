import { useEffect, useState, useCallback } from 'react';
import { Users, Building2, Briefcase, Flag, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminDashboard() {
  const [tab, setTab] = useState('companies');
  const [stats, setStats] = useState({});
  const [companies, setCompanies] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [confirmState, setConfirmState] = useState({ open: false, type: '', target: null });
  const [processing, setProcessing] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, comp, rep, usr, jb] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/companies'),
        api.get('/admin/reports'),
        api.get('/admin/users'),
        api.get('/admin/jobs'),
      ]);
      setStats(ov.data.stats || {});
      setCompanies(comp.data.companies || []);
      setReports(rep.data.reports || []);
      setUsers(usr.data.users || []);
      setJobs(jb.data.jobs || []);
    } catch {
      toast.error('Failed to load admin console');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleVerifyCompany = async (companyId, verificationStatus) => {
    try {
      await api.patch(`/admin/companies/${companyId}/verify`, { verificationStatus });
      toast.success(`Company marked as ${verificationStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleResolveReport = async (reportId, status, removeJob = false) => {
    try {
      await api.patch(`/admin/reports/${reportId}`, {
        status,
        removeJob,
        adminNote: removeJob ? 'Removed by admin moderation' : 'Reviewed by admin',
      });
      toast.success('Report updated');
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleConfirmAction = async () => {
    const { type, target } = confirmState;
    if (!target) return;
    setProcessing(true);
    try {
      if (type === 'toggleUser') {
        const { data } = await api.patch(`/admin/users/${target._id}/status`, {
          isActive: !target.isActive,
        });
        toast.success(data.message);
      } else if (type === 'deleteJob') {
        await api.delete(`/jobs/${target._id}`);
        toast.success('Job listing deleted');
      } else if (type === 'removeReportedJob') {
        await api.patch(`/admin/reports/${target._id}`, {
          status: 'resolved',
          removeJob: true,
          adminNote: 'Removed following report review',
        });
        toast.success('Reported listing removed and report resolved');
      }
      setConfirmState({ open: false, type: '', target: null });
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Admin Control Console"
      subtitle="Verify employers, moderate reported job listings, and manage platform users."
    >
      {loading ? (
        <div className="skeleton h-80 rounded-[20px]" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#EDE9FE] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Users
                </span>
                <Users className="h-4 w-4 text-[#5B21B6]" />
              </div>
              <p className="mt-2 font-editorial text-2xl font-bold text-[#1B1524]">
                {stats.totalUsers || 0}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#FCE7F3] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Pending Co.
                </span>
                <Building2 className="h-4 w-4 text-[#BE185D]" />
              </div>
              <p className="mt-2 font-editorial text-2xl font-bold text-[#1B1524]">
                {stats.pendingCompanies || 0}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#DCFCE7] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Active Jobs
                </span>
                <Briefcase className="h-4 w-4 text-[#15803D]" />
              </div>
              <p className="mt-2 font-editorial text-2xl font-bold text-[#1B1524]">
                {stats.publishedJobs || 0}
              </p>
            </div>
            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#E0F2FE] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Open Reports
                </span>
                <Flag className="h-4 w-4 text-[#0369A1]" />
              </div>
              <p className="mt-2 font-editorial text-2xl font-bold text-[#1B1524]">
                {stats.openReports || 0}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'companies', label: `Companies (${companies.length})` },
              { id: 'reports', label: `Reports (${reports.length})` },
              { id: 'users', label: `Users (${users.length})` },
              { id: 'jobs', label: `All Listings (${jobs.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-[#1B1524] text-white'
                    : 'border border-[#EAE4F2] bg-white text-[#645A72] hover:border-[#1B1524] hover:text-[#1B1524]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'companies' && (
            <div className="divide-y divide-[#EAE4F2] rounded-[20px] border border-[#EAE4F2] bg-white">
              {companies.map((c) => (
                <div
                  key={c._id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#1B1524]">{c.name}</h3>
                      <StatusBadge status={c.verificationStatus} />
                    </div>
                    <p className="mt-1 text-xs text-[#645A72]">
                      {c.industry} · {c.location || 'No location'} · Recruiter: {c.ownerId?.name} (
                      {c.ownerId?.email})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyCompany(c._id, 'verified')}
                      className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-4 py-2 text-xs font-bold text-[#15803D] hover:bg-emerald-200"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerifyCompany(c._id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reports' && (
            <div className="divide-y divide-[#EAE4F2] rounded-[20px] border border-[#EAE4F2] bg-white">
              {reports.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#645A72]">No reports submitted.</p>
              ) : (
                reports.map((r) => (
                  <div
                    key={r._id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#1B1524]">
                          {r.jobId?.title || 'Deleted Job'}
                        </span>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="mt-1 text-xs text-[#1B1524]">
                        <strong>Reason:</strong> {r.reason} — {r.details || 'No extra details'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#645A72]">
                        Reported by {r.reporterId?.name} ({r.reporterId?.email})
                      </p>
                    </div>
                    {r.status === 'open' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleResolveReport(r._id, 'dismissed', false)}
                          className="btn-secondary rounded-full px-4 py-2 text-xs"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({ open: true, type: 'removeReportedJob', target: r })
                          }
                          className="rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                        >
                          Remove Listing
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'users' && (
            <div className="overflow-x-auto rounded-[20px] border border-[#EAE4F2] bg-white p-5">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EAE4F2] text-xs uppercase tracking-wider text-[#645A72]">
                  <tr>
                    <th className="pb-3 font-bold">User</th>
                    <th className="pb-3 font-bold">Role</th>
                    <th className="pb-3 font-bold">Account Status</th>
                    <th className="pb-3 text-right font-bold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE4F2]">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-[#FAF9FC]">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-[#1B1524]">{u.name}</p>
                        <p className="text-xs text-[#645A72]">{u.email}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-bold uppercase text-[#5B21B6]">
                        {u.role}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={u.isActive ? 'verified' : 'rejected'} />
                      </td>
                      <td className="py-3.5 text-right">
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({ open: true, type: 'toggleUser', target: u })
                            }
                            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                              u.isActive
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'bg-[#DCFCE7] text-[#15803D] hover:bg-emerald-200'
                            }`}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'jobs' && (
            <div className="divide-y divide-[#EAE4F2] rounded-[20px] border border-[#EAE4F2] bg-white">
              {jobs.map((j) => (
                <div
                  key={j._id}
                  className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#1B1524]">{j.title}</span>
                      <StatusBadge status={j.status} />
                    </div>
                    <p className="text-xs text-[#645A72]">
                      {j.companyId?.name} · {j.type} · {j.applicantsCount || 0} applicants
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmState({ open: true, type: 'deleteJob', target: j })}
                    className="inline-flex items-center gap-1 self-start rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title="Confirm Administrative Action"
        message={
          confirmState.type === 'toggleUser'
            ? `Are you sure you want to ${
                confirmState.target?.isActive ? 'deactivate' : 'activate'
              } ${confirmState.target?.name}?`
            : confirmState.type === 'removeReportedJob'
            ? `Remove "${confirmState.target?.jobId?.title}" from public listings and mark this report resolved?`
            : `Permanently delete "${confirmState.target?.title}"?`
        }
        confirmLabel="Confirm"
        loading={processing}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState({ open: false, type: '', target: null })}
      />
    </DashboardLayout>
  );
}
