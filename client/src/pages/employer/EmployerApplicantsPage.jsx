import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, ExternalLink, X, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getFileUrl } from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { EmptyStateIllustration } from '../../components/PastelIllustrations';
import { formatDate } from '../../utils/formatters';

export default function EmployerApplicantsPage() {
  const { jobId: paramJobId } = useParams();
  const [jobFilter, setJobFilter] = useState(paramJobId || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedApp, setSelectedApp] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    status: 'applied',
    recruiterNotes: '',
    interviewDate: '',
  });
  const [saving, setSaving] = useState(false);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (jobFilter) params.set('jobId', jobFilter);
      if (statusFilter) params.set('status', statusFilter);

      const { data } = await api.get(`/applications/employer?${params.toString()}`);
      setApplications(data.applications || []);
      setJobs(data.jobs || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load applicants');
    } finally {
      setLoading(false);
    }
  }, [jobFilter, statusFilter]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  const openReviewModal = (app) => {
    setSelectedApp(app);
    setUpdateForm({
      status: app.status,
      recruiterNotes: app.recruiterNotes || '',
      interviewDate: app.interviewDate
        ? new Date(app.interviewDate).toISOString().split('T')[0]
        : '',
    });
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/applications/${selectedApp._id}/status`, updateForm);
      toast.success(data.message);
      setApplications((prev) =>
        prev.map((a) =>
          a._id === selectedApp._id
            ? {
                ...a,
                status: updateForm.status,
                recruiterNotes: updateForm.recruiterNotes,
                interviewDate: updateForm.interviewDate || null,
              }
            : a
        )
      );
      setSelectedApp(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update applicant');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Manage Applicants"
      subtitle="Review candidate profiles, inspect PDF resumes, and update hiring stages."
      actions={
        <div className="flex flex-wrap gap-2">
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2 text-sm font-semibold text-[#1B1524]"
          >
            <option value="">All Openings</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>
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
          </select>
        </div>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[20px]" />
      ) : applications.length === 0 ? (
        <div className="saas-card p-12 text-center">
          <EmptyStateIllustration />
          <p className="mt-3 text-sm font-semibold text-[#645A72]">
            No applicants match the selected filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const candidate = app.candidateId || {};
            const profile = app.candidateProfile || {};
            return (
              <div
                key={app._id}
                className="saas-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-extrabold text-[#1B1524]">{candidate.name}</h3>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-xs text-[#645A72]">
                    {candidate.email} {profile.headline ? `· ${profile.headline}` : ''}
                  </p>
                  <p className="text-xs font-bold text-[#5B21B6]">
                    Applied for: {app.jobId?.title} · {formatDate(app.appliedAt)}
                  </p>
                  {profile.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {profile.skills.slice(0, 5).map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B1524]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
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
                  <button
                    type="button"
                    onClick={() => openReviewModal(app)}
                    className="btn-primary rounded-full px-4 py-2 text-xs"
                  >
                    Review &amp; Update
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1524]/50 p-4 backdrop-blur-xs">
          <div className="animate-scale-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-[#EAE4F2] bg-[#FAF9FC] p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#EAE4F2] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EDE9FE] text-[#5B21B6]">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-editorial text-lg font-bold text-[#1B1524]">
                    {selectedApp.candidateId?.name}
                  </h3>
                  <p className="text-xs text-[#645A72]">
                    {selectedApp.candidateId?.email} · {selectedApp.jobId?.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-full bg-white p-1.5 text-[#645A72]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              {selectedApp.candidateProfile?.bio && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Candidate Bio
                  </p>
                  <p className="mt-1 text-[#1B1524]">{selectedApp.candidateProfile.bio}</p>
                </div>
              )}

              {selectedApp.coverLetter && (
                <div className="rounded-2xl border border-[#EAE4F2] bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Cover Note
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[#1B1524]">
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3 text-xs">
                {selectedApp.resumeSnapshot?.url && (
                  <a
                    href={getFileUrl(selectedApp.resumeSnapshot.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#5B21B6] underline"
                  >
                    <FileText className="h-4 w-4" />
                    Open Resume ({selectedApp.resumeSnapshot.originalName})
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {selectedApp.candidateProfile?.links?.github && (
                  <a
                    href={selectedApp.candidateProfile.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#1B1524] underline"
                  >
                    GitHub ↗
                  </a>
                )}
                {selectedApp.candidateProfile?.links?.linkedin && (
                  <a
                    href={selectedApp.candidateProfile.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#1B1524] underline"
                  >
                    LinkedIn ↗
                  </a>
                )}
              </div>

              <form onSubmit={handleUpdateStatus} className="space-y-4 border-t border-[#EAE4F2] pt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                      Application Stage
                    </label>
                    <select
                      value={updateForm.status}
                      onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                      className="w-full rounded-xl border border-[#EAE4F2] bg-white px-3.5 py-2.5 text-sm"
                    >
                      <option value="applied">Applied</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="interview">Interview</option>
                      <option value="offered">Offered</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                      Interview Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={updateForm.interviewDate}
                      onChange={(e) =>
                        setUpdateForm({ ...updateForm, interviewDate: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#EAE4F2] bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Recruiter Notes / Feedback
                  </label>
                  <textarea
                    rows={3}
                    value={updateForm.recruiterNotes}
                    onChange={(e) =>
                      setUpdateForm({ ...updateForm, recruiterNotes: e.target.value })
                    }
                    placeholder="Add feedback or interview instructions..."
                    className="w-full rounded-xl border border-[#EAE4F2] bg-white p-3.5 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedApp(null)}
                    className="btn-secondary rounded-full px-5 py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary rounded-full px-6 py-2 text-sm disabled:opacity-60"
                  >
                    {saving ? 'Updating...' : 'Save & Notify Candidate'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
