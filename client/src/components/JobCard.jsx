import { Link } from 'react-router-dom';
import { BadgeCheck, Bookmark, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import { getFileUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { computeSkillMatch } from '../utils/media';

const TINT_ACCENTS = [
  { bg: 'bg-[#EDE9FE]/45', chip: 'bg-[#EDE9FE] text-[#5B21B6]' },
  { bg: 'bg-[#FCE7F3]/45', chip: 'bg-[#FCE7F3] text-[#BE185D]' },
  { bg: 'bg-[#E0F2FE]/45', chip: 'bg-[#E0F2FE] text-[#0369A1]' },
  { bg: 'bg-[#DCFCE7]/45', chip: 'bg-[#DCFCE7] text-[#15803D]' },
];

const STAGE_LABELS = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  offered: 'Offered',
  rejected: 'Not Selected',
  withdrawn: 'Withdrawn',
};

export default function JobCard({
  job,
  variant = 'default',
  toneIndex = 0,
  candidateSkills = [],
  bookmarked = false,
  onToggleBookmark,
}) {
  const { appliedJobMap } = useAuth();
  const company = job.companyId || {};
  const accent = TINT_ACCENTS[toneIndex % TINT_ACCENTS.length];
  const match = computeSkillMatch(job.skills, candidateSkills);
  const existingApp = appliedJobMap?.[String(job._id)] || null;

  const compText =
    job.compensation?.label ||
    (job.compensation?.max
      ? `₹${job.compensation.min.toLocaleString()} – ₹${job.compensation.max.toLocaleString()} / ${
          job.compensation.period || 'year'
        }`
      : 'Competitive');

  const LogoBadge = () =>
    company.logoUrl ? (
      <img
        src={getFileUrl(company.logoUrl)}
        alt={company.name || 'Company logo'}
        className="h-11 w-11 shrink-0 rounded-xl border border-[#EAE4F2] bg-white object-cover p-1"
      />
    ) : (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#EAE4F2] bg-[#EDE9FE] text-sm font-extrabold text-[#5B21B6]">
        {company.name?.charAt(0) || 'K'}
      </div>
    );

  const BookmarkButton = () =>
    onToggleBookmark ? (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggleBookmark(job._id);
        }}
        aria-label={bookmarked ? 'Remove bookmark' : 'Save job'}
        title={bookmarked ? 'Saved' : 'Save opening'}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
          bookmarked
            ? 'border-[#1B1524] bg-[#1B1524] text-white'
            : 'border-[#EAE4F2] bg-white text-[#645A72] hover:border-[#1B1524] hover:text-[#1B1524]'
        }`}
      >
        <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
      </button>
    ) : null;

  const MatchBadge = () =>
    match ? (
      <span
        className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
          match.percent >= 70
            ? 'bg-[#DCFCE7] text-[#15803D]'
            : 'bg-[#EDE9FE] text-[#5B21B6]'
        }`}
      >
        <Sparkles className="h-3 w-3 shrink-0" />
        {match.percent}% Match
      </span>
    ) : null;

  const PrimaryCta = ({ compact = false }) =>
    existingApp ? (
      <Link
        to="/candidate/applications"
        className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#BBF7D0] bg-[#DCFCE7] font-bold text-[#15803D] transition hover:bg-emerald-200/70 ${
          compact ? 'px-4 py-2 text-xs' : 'py-2.5 px-3 text-xs'
        }`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{STAGE_LABELS[existingApp.status] || 'Applied'}</span>
      </Link>
    ) : (
      <Link
        to={`/jobs/${job._id}?apply=1`}
        className={`btn-primary flex items-center justify-center whitespace-nowrap rounded-full text-xs ${
          compact ? 'px-4 py-2' : 'py-2.5 px-3'
        }`}
      >
        Apply Now
      </Link>
    );

  if (variant === 'row') {
    return (
      <article className="saas-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-3.5">
          <LogoBadge />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-xs font-semibold text-[#645A72]">
                {company.name || 'Company'}
              </span>
              {company.verificationStatus === 'verified' && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#15803D]" title="Verified" />
              )}
              <MatchBadge />
            </div>
            <h3 className="mt-0.5 text-base font-extrabold leading-snug text-[#1B1524]">
              <Link to={`/jobs/${job._id}`} className="hover:text-[#5B21B6]">
                {job.title}
              </Link>
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B1524]">
                {job.type}
              </span>
              <span className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#645A72]">
                {job.workMode}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${accent.chip}`}>
                {compText}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <BookmarkButton />
          <Link to={`/jobs/${job._id}`} className="btn-secondary rounded-full px-4 py-2 text-xs">
            Details
          </Link>
          <PrimaryCta compact />
        </div>
      </article>
    );
  }

  // Default 3-Column SaaS Editorial Card
  return (
    <article className="saas-card group flex flex-col justify-between overflow-hidden p-5">
      <div>
        <div className={`-mx-5 -mt-5 mb-4 border-b border-[#EAE4F2] px-5 py-4 ${accent.bg}`}>
          <div className="flex items-start justify-between gap-2.5">
            <LogoBadge />
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <MatchBadge />
              <BookmarkButton />
            </div>
          </div>

          <h3 className="mt-3.5 line-clamp-2 min-h-[2.75rem] text-lg font-extrabold leading-snug text-[#1B1524] transition-colors group-hover:text-[#5B21B6]">
            <Link to={`/jobs/${job._id}`}>{job.title}</Link>
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#645A72]">
            <span className="truncate max-w-[160px]">{company.name || 'Company'}</span>
            {company.verificationStatus === 'verified' && (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#15803D]" title="Verified Employer" />
            )}
            <span className="text-[#645A72]/50">·</span>
            <span className="inline-flex items-center gap-0.5">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate max-w-[130px]">{job.location}</span>
            </span>
          </div>
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-[#645A72]">{job.description}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-2.5 py-1 text-[11px] font-semibold text-[#1B1524]">
            {job.type}
          </span>
          <span className="rounded-full border border-[#EAE4F2] bg-[#FAF9FC] px-2.5 py-1 text-[11px] font-semibold text-[#645A72]">
            {job.workMode}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${accent.chip}`}>
            {compText}
          </span>
        </div>

        {job.skills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 3).map((s) => (
              <span
                key={s}
                className="rounded-md bg-[#FAF9FC] px-2 py-0.5 text-[11px] font-medium text-[#645A72]"
              >
                {s}
              </span>
            ))}
            {job.skills.length > 3 && (
              <span className="rounded-md bg-[#FAF9FC] px-2 py-0.5 text-[11px] font-medium text-[#645A72]">
                +{job.skills.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#EAE4F2] pt-4">
        <Link
          to={`/jobs/${job._id}`}
          className="btn-secondary flex items-center justify-center whitespace-nowrap rounded-full px-3 py-2.5 text-xs"
        >
          Details
        </Link>
        <PrimaryCta />
      </div>
    </article>
  );
}
