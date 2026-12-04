import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  Clock,
  IndianRupee,
  BadgeCheck,
  Globe,
  Flag,
  CheckCircle2,
  ArrowLeft,
  Upload,
  FileText,
  X,
  Users,
  Bookmark,
  Sparkles,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getFileUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useBookmarks from '../hooks/useBookmarks';
import StatusBadge from '../components/StatusBadge';
import ApplicationPipeline from '../components/ApplicationPipeline';
import WorkplaceImage from '../components/WorkplaceImage';
import { computeSkillMatch, getCompanyCoverUrl } from '../utils/media';
import { formatDate } from '../utils/formatters';

export default function JobDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user, candidateSkills, recordSubmittedApplication } = useAuth();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [myApplication, setMyApplication] = useState(null);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Spam or Fake Listing');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job);
        setMyApplication(data.myApplication || null);

        if (user?.role === 'candidate') {
          const profRes = await api.get('/candidates/profile');
          setCandidateProfile(profRes.data.profile);
          if (
            searchParams.get('apply') === '1' &&
            !data.myApplication &&
            data.job?.status === 'published'
          ) {
            setApplyModalOpen(true);
          }
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load job details');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id, user?.role, searchParams]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile && !candidateProfile?.resumeUrl) {
      toast.error('Please attach a PDF resume or upload one in your profile first.');
      return;
    }

    if (resumeFile) {
      const isPdf =
        resumeFile.type === 'application/pdf' ||
        resumeFile.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        toast.error('Resume must be a PDF document (.pdf).');
        return;
      }
      if (resumeFile.size > 5 * 1024 * 1024) {
        toast.error('Resume PDF must be smaller than 5 MB.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('coverLetter', coverLetter.trim());
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const { data } = await api.post(`/applications/jobs/${job._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(data.message || 'Application submitted!');
      setMyApplication(data.application);
      recordSubmittedApplication(data.application);
      setJob((prev) => ({ ...prev, applicantsCount: (prev.applicantsCount || 0) + 1 }));
      setApplyModalOpen(false);
      setCoverLetter('');
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReporting(true);
    try {
      const { data } = await api.post(`/jobs/${job._id}/report`, {
        reason: reportReason,
        details: reportDetails,
      });
      toast.success(data.message);
      setReportModalOpen(false);
      setReportDetails('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="skeleton h-96 rounded-[20px]" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="saas-card p-12">
          <h2 className="font-editorial text-2xl font-bold text-[#1B1524]">Opening Not Found</h2>
          <p className="mt-2 text-sm text-[#645A72]">
            This job listing may have been closed or removed.
          </p>
          <Link to="/jobs" className="btn-primary mt-6 inline-block rounded-full px-6 py-2.5 text-sm">
            ← Back to all listings
          </Link>
        </div>
      </div>
    );
  }

  const company = job.companyId || {};
  const isExpired = job.deadline && new Date(job.deadline) < new Date();
  const saved = isBookmarked(job._id);
  const match = computeSkillMatch(job.skills, candidateSkills);
  const compText =
    job.compensation?.label ||
    (job.compensation?.max
      ? `₹${job.compensation.min.toLocaleString()} – ₹${job.compensation.max.toLocaleString()} / ${
          job.compensation.period || 'year'
        }`
      : 'Competitive');

  return (
    <div className="min-h-screen bg-[#FAF9FC] pb-16 text-[#1B1524]">
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          to="/jobs"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#EAE4F2] bg-white px-4 py-1.5 text-xs font-bold text-[#645A72] transition hover:border-[#1B1524] hover:text-[#1B1524]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all openings
        </Link>

        {/* Header Card */}
        <header className="mb-8 rounded-[24px] border border-[#EAE4F2] bg-gradient-to-br from-[#EDE9FE]/70 via-white to-[#FCE7F3]/50 p-7 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              {company.logoUrl ? (
                <img
                  src={getFileUrl(company.logoUrl)}
                  alt={company.name}
                  className="h-16 w-16 rounded-2xl border border-[#EAE4F2] bg-white object-cover p-1"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE9FE] text-xl font-extrabold text-[#5B21B6]">
                  {company.name?.charAt(0) || 'K'}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={company._id ? `/companies/${company._id}` : '/companies'}
                    className="text-sm font-bold text-[#645A72] hover:text-[#1B1524] hover:underline"
                  >
                    {company.name}
                  </Link>
                  {company.verificationStatus === 'verified' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )}
                  {match && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-bold text-[#5B21B6]">
                      <Sparkles className="h-3 w-3" />
                      {match.percent}% Skill Match
                    </span>
                  )}
                </div>
                <h1 className="mt-1 font-editorial text-2xl font-bold text-[#1B1524] sm:text-3xl">
                  {job.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="rounded-full border border-[#EAE4F2] bg-white px-4 py-1.5 text-xs font-bold text-[#1B1524]">
                {job.type} · {job.workMode}
              </span>
              <button
                type="button"
                onClick={() => toggleBookmark(job._id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  saved
                    ? 'border-[#1B1524] bg-[#1B1524] text-white'
                    : 'border-[#EAE4F2] bg-white text-[#1B1524] hover:border-[#1B1524]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left 2 Columns */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE4F2] bg-[#FAF9FC] p-4 text-sm sm:grid-cols-4">
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                    <MapPin className="h-3.5 w-3.5 text-[#5B21B6]" /> Location
                  </span>
                  <p className="mt-1 font-bold text-[#1B1524]">
                    {job.location} ({job.workMode})
                  </p>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                    <IndianRupee className="h-3.5 w-3.5 text-[#15803D]" /> Compensation
                  </span>
                  <p className="mt-1 font-bold text-[#15803D]">{compText}</p>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                    <Briefcase className="h-3.5 w-3.5 text-[#645A72]" /> Experience
                  </span>
                  <p className="mt-1 font-bold text-[#1B1524]">{job.experienceLevel}</p>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                    <Clock className="h-3.5 w-3.5 text-[#645A72]" /> Deadline
                  </span>
                  <p className="mt-1 font-bold text-[#1B1524]">{formatDate(job.deadline)}</p>
                </div>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <h2 className="text-base font-extrabold text-[#1B1524]">About This Role</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#645A72]">
                    {job.description}
                  </p>
                </div>

                {job.responsibilities?.length > 0 && (
                  <div>
                    <h2 className="text-base font-extrabold text-[#1B1524]">
                      Key Responsibilities
                    </h2>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#645A72]">
                      {job.responsibilities.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5B21B6]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.eligibility && (
                  <div className="rounded-2xl border border-[#DDD6FE] bg-[#EDE9FE]/45 p-4">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
                      Eligibility Criteria
                    </h2>
                    <p className="mt-1 text-sm font-medium text-[#1B1524]">{job.eligibility}</p>
                  </div>
                )}

                {job.skills?.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-extrabold text-[#1B1524]">Required Skills</h2>
                      {match && (
                        <span className="text-xs font-semibold text-[#15803D]">
                          {match.matchedCount} of {match.totalRequired} matched with your profile
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {job.skills.map((skill) => {
                        const isMatched = match?.matchedSkills?.includes(skill);
                        return (
                          <span
                            key={skill}
                            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-semibold ${
                              isMatched
                                ? 'border border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                                : 'border border-[#EAE4F2] bg-[#FAF9FC] text-[#1B1524]'
                            }`}
                          >
                            {isMatched && <Check className="h-3 w-3" />}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5B21B6]">
                Application Action
              </h3>

              <div className="mt-4">
                {!user ? (
                  <div className="space-y-3">
                    <p className="text-sm text-[#645A72]">
                      Sign in as a candidate to apply for this opening with your PDF resume.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } })
                      }
                      className="btn-primary w-full rounded-full py-3 text-sm"
                    >
                      Sign In to Apply
                    </button>
                  </div>
                ) : user.role === 'candidate' ? (
                  myApplication ? (
                    <div className="space-y-3.5 rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/45 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[#15803D]">
                          <CheckCircle2 className="h-5 w-5 shrink-0" />
                          <span className="text-sm font-bold">Application Submitted</span>
                        </div>
                        <StatusBadge status={myApplication.status} />
                      </div>
                      <ApplicationPipeline
                        status={myApplication.status}
                        appliedAt={myApplication.appliedAt}
                      />
                      <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                        <Link
                          to="/candidate/dashboard"
                          className="font-bold text-[#5B21B6] hover:underline"
                        >
                          Dashboard Pipeline →
                        </Link>
                        <Link
                          to="/candidate/applications"
                          className="font-bold text-[#1B1524] underline"
                        >
                          My Applications
                        </Link>
                      </div>
                    </div>
                  ) : isExpired || job.status !== 'published' ? (
                    <p className="rounded-2xl bg-[#FAF9FC] p-3.5 text-center text-sm font-semibold text-[#645A72]">
                      Applications are closed for this opening.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setApplyModalOpen(true)}
                      className="btn-primary w-full rounded-full py-3 text-sm"
                    >
                      Apply Now
                    </button>
                  )
                ) : (
                  <p className="rounded-2xl bg-[#FAF9FC] p-3.5 text-xs text-[#645A72]">
                    Signed in as <strong className="capitalize text-[#1B1524]">{user.role}</strong>.
                    Switch to a candidate account to apply.
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EAE4F2] pt-4 text-xs text-[#645A72]">
                <span>{job.openings || 1} opening(s)</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#5B21B6]" />
                  {job.applicantsCount || 0} applicant(s)
                </span>
              </div>

              {user && user.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#EAE4F2] py-2 text-xs font-semibold text-[#645A72] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report this listing
                </button>
              )}
            </div>

            {/* Company Snapshot Card with Workplace Banner */}
            <div className="overflow-hidden rounded-[20px] border border-[#EAE4F2] bg-white">
              <div className="h-28 w-full overflow-hidden">
                <WorkplaceImage
                  src={getCompanyCoverUrl(company)}
                  alt={`${company.name} office`}
                  className="h-full w-full object-cover"
                  fallbackLabel={company.name}
                />
              </div>
              <div className="p-6">
                <h3 className="text-base font-extrabold text-[#1B1524]">About {company.name}</h3>
                <p className="mt-1 text-xs font-semibold text-[#5B21B6]">
                  {company.industry} · {company.size} employees · {company.location}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#645A72]">
                  {company.description || 'Verified recruiter on Kinetra.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {company._id && (
                    <Link
                      to={`/companies/${company._id}`}
                      className="btn-secondary rounded-full px-4 py-1.5 text-xs"
                    >
                      Company Profile
                    </Link>
                  )}
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#FAF9FC] border border-[#EAE4F2] px-4 py-1.5 text-xs font-bold text-[#1B1524]"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Website
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1524]/50 p-4 backdrop-blur-xs">
          <div className="animate-scale-in w-full max-w-lg rounded-[24px] border border-[#EAE4F2] bg-[#FAF9FC] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EAE4F2] pb-4">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#1B1524]">
                  Apply for {job.title}
                </h3>
                <p className="text-xs font-semibold text-[#5B21B6]">{company.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                className="rounded-full bg-white p-1.5 text-[#645A72] hover:text-[#1B1524]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Resume (PDF)
                </label>
                {candidateProfile?.resumeUrl && !resumeFile && (
                  <div className="mb-2.5 flex items-center justify-between rounded-2xl border border-[#DDD6FE] bg-[#EDE9FE]/60 px-3.5 py-2.5 text-xs text-[#1B1524]">
                    <span className="flex items-center gap-2 truncate font-semibold">
                      <FileText className="h-4 w-4 shrink-0 text-[#5B21B6]" />
                      Using profile resume: {candidateProfile.resumeOriginalName || 'resume.pdf'}
                    </span>
                    <a
                      href={getFileUrl(candidateProfile.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#5B21B6] underline"
                    >
                      View
                    </a>
                  </div>
                )}

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D8CEF0] bg-white px-4 py-3.5 text-xs font-bold text-[#1B1524] transition hover:border-[#1B1524]">
                  <Upload className="h-4 w-4 text-[#5B21B6]" />
                  <span>
                    {resumeFile
                      ? `Selected: ${resumeFile.name}`
                      : candidateProfile?.resumeUrl
                      ? 'Or upload a different PDF resume'
                      : 'Upload PDF resume (max 5 MB)'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Cover Note (Optional)
                </label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Briefly highlight why you are a strong fit for this role..."
                  className="w-full rounded-2xl border border-[#EAE4F2] bg-white p-3.5 text-sm text-[#1B1524] focus:border-[#1B1524] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="btn-secondary rounded-full px-5 py-2.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary rounded-full px-6 py-2.5 text-sm disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1524]/50 p-4 backdrop-blur-xs">
          <div className="animate-scale-in w-full max-w-md rounded-[24px] border border-[#EAE4F2] bg-[#FAF9FC] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EAE4F2] pb-3">
              <h3 className="font-editorial text-lg font-bold text-[#1B1524]">
                Report Job Listing
              </h3>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded-full bg-white p-1 text-[#645A72]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Reason
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-2xl border border-[#EAE4F2] bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="Spam or Fake Listing">Spam or Fake Listing</option>
                  <option value="Misleading Compensation">Misleading Compensation</option>
                  <option value="Inappropriate Content">Inappropriate Content</option>
                  <option value="Expired / Duplicate">Expired / Duplicate</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Details
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Share any context for the moderator..."
                  className="w-full rounded-2xl border border-[#EAE4F2] bg-white p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="btn-secondary rounded-full px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reporting}
                  className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  {reporting ? 'Sending...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
