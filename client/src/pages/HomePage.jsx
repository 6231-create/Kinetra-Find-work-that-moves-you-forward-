import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  Award,
  Compass,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Code2,
  Cpu,
  Palette,
  Megaphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api, { getFileUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useBookmarks from '../hooks/useBookmarks';
import JobCard from '../components/JobCard';
import WorkplaceImage from '../components/WorkplaceImage';
import { HERO_WORKSPACE_PHOTO, getCompanyCoverUrl } from '../utils/media';

const STAT_CARDS = [
  {
    key: 'activeOpenings',
    label: 'Active Openings',
    note: 'Live published roles',
    icon: Briefcase,
    bg: 'bg-[#EDE9FE]',
    iconText: 'text-[#5B21B6]',
  },
  {
    key: 'verifiedCompanies',
    label: 'Verified Companies',
    note: 'Admin approved teams',
    icon: Building2,
    bg: 'bg-[#FCE7F3]',
    iconText: 'text-[#BE185D]',
  },
  {
    key: 'candidatesHired',
    label: 'Candidates Hired',
    note: 'Offers extended',
    icon: Award,
    bg: 'bg-[#DCFCE7]',
    iconText: 'text-[#15803D]',
  },
  {
    key: 'citiesCovered',
    label: 'Cities Covered',
    note: 'On-site & remote',
    icon: Compass,
    bg: 'bg-[#E0F2FE]',
    iconText: 'text-[#0369A1]',
  },
];

const ROLE_CATEGORIES = [
  {
    label: 'Engineering',
    query: 'React',
    subtitle: 'Full-Stack, Backend & QA',
    icon: Code2,
    tint: 'bg-[#EDE9FE]/65 border-[#DDD6FE]',
    iconBg: 'bg-white text-[#5B21B6]',
  },
  {
    label: 'AI & Data',
    query: 'Python',
    subtitle: 'Analytics, ML & SQL',
    icon: Cpu,
    tint: 'bg-[#E0F2FE]/70 border-[#BAE6FD]',
    iconBg: 'bg-white text-[#0369A1]',
  },
  {
    label: 'Product Design',
    query: 'Figma',
    subtitle: 'UI/UX & Frontend Systems',
    icon: Palette,
    tint: 'bg-[#FCE7F3]/70 border-[#FBCFE8]',
    iconBg: 'bg-white text-[#BE185D]',
  },
  {
    label: 'Marketing & Ops',
    query: 'Internship',
    subtitle: 'Growth & Campus Programs',
    icon: Megaphone,
    tint: 'bg-[#DCFCE7]/70 border-[#BBF7D0]',
    iconBg: 'bg-white text-[#15803D]',
  },
];

export default function HomePage() {
  const { user, candidateSkills, getDashboardPath } = useAuth();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [stats, setStats] = useState({
    activeOpenings: 0,
    verifiedCompanies: 0,
    candidatesHired: 0,
    citiesCovered: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      try {
        const [jobsRes, statsRes, compRes] = await Promise.all([
          api.get('/jobs?limit=6&sort=newest'),
          api.get('/jobs/stats'),
          api.get('/companies'),
        ]);
        if (!active) return;
        setFeaturedJobs(jobsRes.data.jobs || []);
        if (statsRes.data?.stats) setStats(statsRes.data.stats);
        setCompanies(compRes.data?.companies || []);
      } catch {
        if (active) setFeaturedJobs([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (locationQuery.trim()) params.set('location', locationQuery.trim());
    const qs = params.toString();
    navigate(`/jobs${qs ? `?${qs}` : ''}`);
  };

  const spotlightJob = featuredJobs[0] || null;

  return (
    <div className="bg-[#FAF9FC] text-[#1B1524]">
      {/* ── 1. EDITORIAL HERO SECTION ─────────────────────────────────────── */}
      <section className="border-b border-[#EAE4F2] bg-gradient-to-b from-white via-[#FAF9FC] to-[#FAF9FC]">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Left Column */}
            <div className="animate-fade-up lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE4F2] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5B21B6]">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                Kinetra · Career &amp; Internship Network
              </div>

              <h1 className="mt-6 font-editorial text-4xl font-bold leading-[1.06] tracking-tight text-[#1B1524] sm:text-5xl lg:text-[3.75rem]">
                Find work that{' '}
                <span className="italic font-semibold text-[#5B21B6]">moves</span> you forward.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#645A72] sm:text-lg">
                From your first internship to your next big engineering or design role, connect with
                verified companies and track every application step transparently.
              </p>

              {/* Floating Pill Search Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-8 rounded-[24px] border border-[#EAE4F2] bg-white p-2 shadow-[0_18px_40px_-15px_rgba(27,21,36,0.12)] sm:rounded-full"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center sm:gap-0">
                  <div className="flex items-center gap-2.5 px-4 py-2 sm:col-span-6 sm:border-r sm:border-[#EAE4F2]">
                    <Search className="h-4 w-4 shrink-0 text-[#5B21B6]" />
                    <input
                      type="text"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="Role, skill, or company"
                      className="w-full bg-transparent text-sm text-[#1B1524] placeholder-[#645A72]/75 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2.5 px-4 py-2 sm:col-span-4">
                    <MapPin className="h-4 w-4 shrink-0 text-[#BE185D]" />
                    <input
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="Location / Remote"
                      className="w-full bg-transparent text-sm text-[#1B1524] placeholder-[#645A72]/75 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="btn-primary w-full rounded-full px-5 py-3 text-sm"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/jobs"
                  className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
                >
                  Explore Openings
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={user ? getDashboardPath() : '/companies'}
                  className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm"
                >
                  {user ? 'Go to Dashboard' : 'Explore Companies'}
                </Link>
              </div>
            </div>

            {/* Right Column: Real Collaborative Workspace Photo + Floating Live Micro-Cards */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                <div className="overflow-hidden rounded-[24px] border border-[#EAE4F2] bg-[#EDE9FE] shadow-[0_24px_50px_-18px_rgba(27,21,36,0.18)]">
                  <WorkplaceImage
                    src={HERO_WORKSPACE_PHOTO}
                    alt="Engineers and designers collaborating at a modern studio workspace"
                    className="h-[360px] w-full object-cover sm:h-[410px]"
                    fallbackLabel="Collaborative Engineering Studio"
                  />
                </div>

                {/* Floating Micro-Card 1 (Top-Right): Live Hiring Network */}
                <div className="animate-float-slow absolute -right-2 top-4 hidden rounded-2xl border border-[#EAE4F2] bg-white/95 px-4 py-3 shadow-[0_18px_35px_-12px_rgba(27,21,36,0.16)] backdrop-blur-md sm:block">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#645A72]">
                        Live Hiring Network
                      </p>
                      <p className="text-xs font-extrabold text-[#1B1524]">
                        {stats.activeOpenings} Active Roles Open
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating Micro-Card 2 (Bottom-Left): Newest Opening */}
                {spotlightJob && (
                  <Link
                    to={`/jobs/${spotlightJob._id}`}
                    className="absolute -bottom-5 left-3 flex max-w-[300px] items-center gap-3 rounded-2xl border border-[#EAE4F2] bg-white/95 p-3.5 shadow-[0_18px_35px_-12px_rgba(27,21,36,0.18)] backdrop-blur-md transition hover:-translate-y-0.5 sm:left-5"
                  >
                    {spotlightJob.companyId?.logoUrl ? (
                      <img
                        src={getFileUrl(spotlightJob.companyId.logoUrl)}
                        alt={spotlightJob.companyId?.name}
                        className="h-10 w-10 shrink-0 rounded-xl border border-[#EAE4F2] bg-white object-cover p-1"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] text-sm font-extrabold text-[#5B21B6]">
                        {spotlightJob.companyId?.name?.charAt(0) || 'K'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#5B21B6]">
                        Newest Opening
                      </p>
                      <p className="line-clamp-2 text-xs font-bold leading-snug text-[#1B1524]">
                        {spotlightJob.title}
                      </p>
                      <p className="truncate text-[11px] text-[#645A72]">
                        {spotlightJob.companyId?.name} · {spotlightJob.location}
                      </p>
                    </div>
                  </Link>
                )}

                {/* Floating Micro-Card 3 (Bottom-Right): Verified Companies */}
                <div className="absolute -bottom-5 right-3 hidden items-center gap-2.5 rounded-2xl border border-[#EAE4F2] bg-white/95 px-4 py-3 shadow-[0_18px_35px_-12px_rgba(27,21,36,0.16)] backdrop-blur-md sm:flex">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDE9FE] text-[#5B21B6]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#645A72]">
                      Verified Companies
                    </p>
                    <p className="text-xs font-extrabold text-[#1B1524]">
                      {stats.verifiedCompanies} Approved Teams
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. BENTO STATS & CLICKABLE CATEGORIES GRID ────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* 4 Pastel Bento Stats Tiles */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STAT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.key}
                className={`rounded-[20px] border border-[#EAE4F2] p-5 transition duration-200 hover:-translate-y-0.5 ${card.bg}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#645A72]">
                    {card.label}
                  </span>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-white ${card.iconText}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-editorial text-3xl font-bold text-[#1B1524] sm:text-4xl">
                  {stats[card.key] ?? 0}
                </p>
                <p className="mt-1 text-xs font-medium text-[#645A72]">{card.note}</p>
              </div>
            );
          })}
        </div>

        {/* Clickable Role Categories */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                to={`/jobs?keyword=${encodeURIComponent(cat.query)}`}
                className={`group flex items-center justify-between rounded-[20px] border p-4 transition duration-200 hover:-translate-y-0.5 ${cat.tint}`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-2xs ${cat.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#1B1524]">{cat.label}</p>
                    <p className="text-xs text-[#645A72]">{cat.subtitle}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#645A72] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1B1524]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── 3. INTERACTIVE FEATURED COMPANIES STRIP ───────────────────────── */}
      {companies.length > 0 && (
        <section className="border-y border-[#EAE4F2] bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5B21B6]">
                  Hiring Studios &amp; Teams
                </p>
                <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1B1524]">
                  Featured <span className="italic font-semibold">Companies</span>
                </h2>
              </div>
              <Link
                to="/companies"
                className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs"
              >
                View all companies
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {companies.slice(0, 4).map((comp, idx) => (
                <div
                  key={comp._id}
                  className="saas-card overflow-hidden"
                >
                  <div className="relative h-40 w-full overflow-hidden">
                    <WorkplaceImage
                      src={getCompanyCoverUrl(comp, idx)}
                      alt={`${comp.name} workplace`}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      fallbackLabel={comp.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B1524]/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 flex items-center gap-2">
                      <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#1B1524]">
                        {comp.industry || 'Technology'}
                      </span>
                      <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
                        {comp.openJobsCount || 0} open role{comp.openJobsCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {comp.logoUrl ? (
                          <img
                            src={getFileUrl(comp.logoUrl)}
                            alt={comp.name}
                            className="h-11 w-11 rounded-xl border border-[#EAE4F2] bg-white object-cover p-1"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE9FE] font-bold text-[#5B21B6]">
                            {comp.name?.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-extrabold text-[#1B1524]">
                              {comp.name}
                            </h3>
                            {comp.verificationStatus === 'verified' && (
                              <BadgeCheck className="h-4 w-4 text-[#15803D]" title="Verified" />
                            )}
                          </div>
                          <p className="text-xs text-[#645A72]">
                            {comp.location || 'India'} · {comp.size} employees
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#645A72]">
                      {comp.description}
                    </p>

                    <div className="mt-4 flex items-center gap-2.5">
                      <Link
                        to={`/companies/${comp._id}`}
                        className="btn-secondary flex-1 rounded-full py-2 text-center text-xs"
                      >
                        Company Profile
                      </Link>
                      <Link
                        to={`/jobs?companyId=${comp._id}`}
                        className="btn-primary flex-1 rounded-full py-2 text-center text-xs"
                      >
                        Filter Roles ({comp.openJobsCount || 0})
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 4. LATEST JOBS & INTERNSHIPS (3-COLUMN GRID) ──────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5B21B6]">
              Open Opportunities
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1B1524] sm:text-4xl">
              Latest Jobs &amp; <span className="italic font-semibold">Internships</span>
            </h2>
          </div>
          <Link
            to="/jobs"
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs"
          >
            Browse all openings
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton h-64 rounded-[20px]" />
            ))}
          </div>
        ) : featuredJobs.length === 0 ? (
          <div className="saas-card p-12 text-center">
            <p className="text-sm font-medium text-[#645A72]">
              No published openings right now. Sign in as an employer to post the first role!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job, idx) => (
              <JobCard
                key={job._id}
                job={job}
                toneIndex={idx}
                candidateSkills={candidateSkills}
                bookmarked={isBookmarked(job._id)}
                onToggleBookmark={toggleBookmark}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── 5. EDITORIAL BOTTOM CTA ───────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[24px] border border-[#EAE4F2] bg-gradient-to-br from-[#EDE9FE] via-white to-[#FCE7F3] px-6 py-14 sm:px-14 sm:py-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#5B21B6]">
              Start Your Next Chapter
            </span>
            <h2 className="mt-4 font-editorial text-3xl font-bold leading-tight text-[#1B1524] sm:text-4xl">
              Your next opportunity is <span className="italic font-semibold">closer</span> than
              you think.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#645A72] sm:text-base">
              Join Kinetra to build a structured skill profile, match with curated roles, or review
              qualified candidates in real time.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/jobs"
                className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm"
              >
                Explore Opportunities
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="btn-secondary inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm"
              >
                I&apos;m Hiring Talent
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
