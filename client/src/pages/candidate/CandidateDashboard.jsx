import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  Briefcase,
  Clock,
  ArrowRight,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import useBookmarks from '../../hooks/useBookmarks';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ApplicationPipeline from '../../components/ApplicationPipeline';
import JobCard from '../../components/JobCard';
import { EmptyStateIllustration } from '../../components/PastelIllustrations';
import { computeSkillMatch } from '../../utils/media';
import { formatDate } from '../../utils/formatters';

export default function CandidateDashboard() {
  const { candidateSkills, candidateApplications, refreshCandidateApplications } = useAuth();
  const { savedJobs, isBookmarked, toggleBookmark } = useBookmarks();
  const [profile, setProfile] = useState(null);
  const [allJobs, setAllJobs] = useState([]);
  const [activeTab, setActiveTab] = useState('applications');
  const [loading, setLoading] = useState(true);

  const applications = candidateApplications;

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profRes, , jobsRes] = await Promise.all([
          api.get('/candidates/profile'),
          refreshCandidateApplications(),
          api.get('/jobs?limit=9&sort=newest'),
        ]);
        setProfile(profRes.data.profile);
        setAllJobs(jobsRes.data.jobs || []);
      } catch {
        // Handled by empty state
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [refreshCandidateApplications]);

  const calcCompleteness = () => {
    if (!profile) return 0;
    let score = 0;
    if (profile.headline) score += 20;
    if (profile.location) score += 10;
    if (profile.bio) score += 15;
    if (profile.skills?.length > 0) score += 20;
    if (profile.education?.length > 0) score += 15;
    if (profile.resumeUrl) score += 20;
    return score;
  };

  const completeness = calcCompleteness();
  const shortlistedCount = applications.filter((a) =>
    ['shortlisted', 'interview', 'offered'].includes(a.status)
  ).length;

  const effectiveSkills = profile?.skills?.length ? profile.skills : candidateSkills;

  const recommendedJobs = useMemo(() => {
    const appliedIds = new Set(applications.map((a) => String(a.jobId?._id || a.jobId)));
    return allJobs
      .filter((j) => !appliedIds.has(String(j._id)))
      .map((j) => ({
        job: j,
        score: computeSkillMatch(j.skills, effectiveSkills)?.percent || 0,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((item) => item.job);
  }, [allJobs, applications, effectiveSkills]);

  return (
    <DashboardLayout
      title="Candidate Dashboard"
      subtitle="Track your applications pipeline, saved openings, and personalized skill matches."
      actions={
        <Link to="/jobs" className="btn-primary rounded-full px-5 py-2.5 text-sm">
          Explore Openings →
        </Link>
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[20px]" />
      ) : (
        <div className="space-y-6">
          {/* 4 Pastel Summary KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#EDE9FE] p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Applications Sent
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#5B21B6]">
                  <Briefcase className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524]">
                {applications.length}
              </p>
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#FCE7F3] p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Shortlisted
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#BE185D]">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524]">
                {shortlistedCount}
              </p>
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#E0F2FE] p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Saved Roles
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0369A1]">
                  <Bookmark className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524]">
                {savedJobs.length}
              </p>
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-[#DCFCE7] p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#645A72]">
                  Profile Strength
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524]">
                {completeness}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-1.5 rounded-full bg-[#15803D] transition-all duration-500"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>
          </div>

          {!profile?.resumeUrl && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[#FBCFE8] bg-[#FCE7F3]/70 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#BE185D]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#1B1524]">Upload Your Resume PDF</h3>
                  <p className="text-xs text-[#645A72]">
                    A resume PDF is required before applying to jobs and internships.
                  </p>
                </div>
              </div>
              <Link
                to="/candidate/profile"
                className="btn-primary shrink-0 rounded-full px-5 py-2 text-xs"
              >
                Upload Resume
              </Link>
            </div>
          )}

          {/* Interactive Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'applications', label: `My Applications (${applications.length})` },
              { id: 'saved', label: `Saved Openings (${savedJobs.length})` },
              { id: 'recommended', label: `Recommended Roles (${recommendedJobs.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                  activeTab === t.id
                    ? 'bg-[#1B1524] text-white'
                    : 'border border-[#EAE4F2] bg-white text-[#645A72] hover:border-[#1B1524] hover:text-[#1B1524]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab 1: My Applications + Visual Pipeline */}
          {activeTab === 'applications' && (
            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#EAE4F2] pb-3">
                <h2 className="font-editorial text-lg font-bold text-[#1B1524]">
                  Application Pipeline
                </h2>
                <Link
                  to="/candidate/applications"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#5B21B6] hover:underline"
                >
                  Manage all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF9FC] p-8 text-center">
                  <EmptyStateIllustration />
                  <p className="mt-3 text-sm font-semibold text-[#645A72]">
                    You haven&apos;t applied to any openings yet.
                  </p>
                  <Link
                    to="/jobs"
                    className="mt-3 inline-block text-xs font-bold text-[#5B21B6] underline"
                  >
                    Browse Jobs &amp; Internships →
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#EAE4F2]">
                  {applications.slice(0, 5).map((app) => (
                    <div key={app._id} className="space-y-4 py-5 first:pt-2 last:pb-1">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <Link
                            to={`/jobs/${app.jobId?._id}`}
                            className="text-base font-extrabold text-[#1B1524] hover:text-[#5B21B6]"
                          >
                            {app.jobId?.title || 'Job Opening'}
                          </Link>
                          <p className="text-xs text-[#645A72]">
                            {app.jobId?.companyId?.name} · Applied on {formatDate(app.appliedAt)}
                          </p>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                      <ApplicationPipeline status={app.status} appliedAt={app.appliedAt} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Saved Openings */}
          {activeTab === 'saved' && (
            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#EAE4F2] pb-3">
                <h2 className="flex items-center gap-2 font-editorial text-lg font-bold text-[#1B1524]">
                  <Bookmark className="h-4 w-4 text-[#5B21B6]" />
                  Saved Openings ({savedJobs.length})
                </h2>
                <Link to="/jobs" className="text-xs font-bold text-[#5B21B6] hover:underline">
                  Explore more →
                </Link>
              </div>

              {savedJobs.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#645A72]">
                  Bookmark openings while browsing to compare and apply later.
                </p>
              ) : (
                <div className="space-y-3">
                  {savedJobs.map((job, idx) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      variant="row"
                      toneIndex={idx}
                      candidateSkills={effectiveSkills}
                      bookmarked={isBookmarked(job._id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Recommended Roles by Skill Match */}
          {activeTab === 'recommended' && (
            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-[#EAE4F2] pb-3">
                <h2 className="flex items-center gap-2 font-editorial text-lg font-bold text-[#1B1524]">
                  <Sparkles className="h-4 w-4 text-[#5B21B6]" />
                  Recommended for Your Skills
                </h2>
                <Link to="/candidate/profile" className="text-xs font-bold text-[#5B21B6] hover:underline">
                  Update skills →
                </Link>
              </div>

              {recommendedJobs.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#645A72]">
                  You&apos;ve already applied to all current recommendations!
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {recommendedJobs.map((job, idx) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      toneIndex={idx}
                      candidateSkills={effectiveSkills}
                      bookmarked={isBookmarked(job._id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
