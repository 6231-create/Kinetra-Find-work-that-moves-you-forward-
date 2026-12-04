import { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  SlidersHorizontal,
  ChevronDown,
  Bookmark,
  Building2,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import useBookmarks from '../hooks/useBookmarks';
import JobCard from '../components/JobCard';
import { EmptyStateIllustration } from '../components/PastelIllustrations';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { candidateSkills } = useAuth();
  const { savedIds, isBookmarked, toggleBookmark } = useBookmarks();

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    type: searchParams.get('type') || '',
    workMode: searchParams.get('workMode') || '',
    location: searchParams.get('location') || '',
    skills: searchParams.get('skills') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    companyId: searchParams.get('companyId') || '',
    sort: searchParams.get('sort') || 'popular',
  });
  const [minSalary, setMinSalary] = useState(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [openSections, setOpenSections] = useState({
    jobType: true,
    workType: true,
    employment: true,
    functions: true,
  });

  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [jobs, setJobs] = useState([]);
  const [facets, setFacets] = useState({
    typeCounts: {},
    modeCounts: {},
    totalTypeBase: 0,
    totalModeBase: 0,
  });
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async (activeFilters, activePage) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      params.set('page', String(activePage));
      params.set('limit', '9');

      const { data } = await api.get(`/jobs?${params.toString()}`);
      setJobs(data.jobs || []);
      if (data.facets) {
        setFacets(data.facets);
      }
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs(filters, page);
  }, [fetchJobs, filters, page]);

  const applyFilterChange = (field, value) => {
    const next = { ...filters, [field]: value };
    setFilters(next);
    setPage(1);

    const nextParams = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) nextParams.set(k, v);
    });
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    const empty = {
      keyword: '',
      type: '',
      workMode: '',
      location: '',
      skills: '',
      experienceLevel: '',
      companyId: '',
      sort: 'popular',
    };
    setFilters(empty);
    setMinSalary(0);
    setSavedOnly(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const counts = useMemo(() => {
    const fallbackTypes = {};
    const fallbackModes = {};
    jobs.forEach((j) => {
      fallbackTypes[j.type] = (fallbackTypes[j.type] || 0) + 1;
      fallbackModes[j.workMode] = (fallbackModes[j.workMode] || 0) + 1;
    });
    return {
      typeCounts: Object.keys(facets.typeCounts || {}).length ? facets.typeCounts : fallbackTypes,
      modeCounts: Object.keys(facets.modeCounts || {}).length ? facets.modeCounts : fallbackModes,
      totalTypeBase: facets.totalTypeBase || pagination.total || jobs.length,
      totalModeBase: facets.totalModeBase || pagination.total || jobs.length,
    };
  }, [jobs, facets, pagination.total]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.keyword) chips.push({ key: 'keyword', label: `Keyword: ${filters.keyword}` });
    if (filters.location) chips.push({ key: 'location', label: `Location: ${filters.location}` });
    if (filters.experienceLevel)
      chips.push({ key: 'experienceLevel', label: `Experience: ${filters.experienceLevel}` });
    if (filters.type) chips.push({ key: 'type', label: `Type: ${filters.type}` });
    if (filters.workMode) chips.push({ key: 'workMode', label: `Mode: ${filters.workMode}` });
    if (filters.skills) chips.push({ key: 'skills', label: `Skills: ${filters.skills}` });
    if (minSalary > 0)
      chips.push({ key: 'minSalary', label: `Min Salary: ₹${minSalary.toLocaleString()}+` });
    if (savedOnly) chips.push({ key: 'savedOnly', label: `Saved Only (${savedIds.length})` });
    return chips;
  }, [filters, minSalary, savedOnly, savedIds.length]);

  const displayedJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (savedOnly && !savedIds.includes(String(job._id))) {
        return false;
      }
      if (minSalary > 0) {
        const compMax = job.compensation?.max || job.compensation?.min || 0;
        const normalizedMonthly =
          job.compensation?.period === 'year' ? Math.round(compMax / 12) : compMax;
        if (normalizedMonthly < minSalary) {
          return false;
        }
      }
      return true;
    });
  }, [jobs, savedOnly, savedIds, minSalary]);

  const activeCompanyName =
    filters.companyId && jobs[0]?.companyId?.name ? jobs[0].companyId.name : null;

  return (
    <div className="min-h-screen bg-[#FAF9FC] pb-16 text-[#1B1524]">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Top Floating Search & Salary Filter Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchJobs(filters, 1);
          }}
          className="mb-8 rounded-[24px] border border-[#EAE4F2] bg-white p-3 shadow-[0_14px_34px_-16px_rgba(27,21,36,0.12)] lg:rounded-full lg:px-4 lg:py-2.5"
        >
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center lg:gap-0">
            <div className="flex items-center gap-2.5 px-3 py-1.5 lg:col-span-3 lg:border-r lg:border-[#EAE4F2]">
              <Search className="h-4 w-4 shrink-0 text-[#5B21B6]" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => applyFilterChange('keyword', e.target.value)}
                placeholder="Role, skill, or company"
                className="w-full bg-transparent text-sm font-medium text-[#1B1524] placeholder-[#645A72]/75 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5 px-3 py-1.5 lg:col-span-2 lg:border-r lg:border-[#EAE4F2]">
              <MapPin className="h-4 w-4 shrink-0 text-[#BE185D]" />
              <input
                type="text"
                value={filters.location}
                onChange={(e) => applyFilterChange('location', e.target.value)}
                placeholder="Location"
                className="w-full bg-transparent text-sm font-medium text-[#1B1524] placeholder-[#645A72]/75 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 lg:col-span-2 lg:border-r lg:border-[#EAE4F2]">
              <Briefcase className="h-4 w-4 shrink-0 text-[#5B21B6]" />
              <select
                value={filters.experienceLevel}
                onChange={(e) => applyFilterChange('experienceLevel', e.target.value)}
                aria-label="Experience level"
                className="w-full bg-transparent text-sm font-medium text-[#1B1524] focus:outline-none"
              >
                <option value="">Any Experience</option>
                <option value="Fresher / Entry">Fresher / Entry</option>
                <option value="0-2 Years">0-2 Years</option>
                <option value="2-5 Years">2-5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </div>

            <div className="px-3 py-1 lg:col-span-3 lg:px-5">
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#645A72]">Min Salary (Monthly)</span>
                <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[#5B21B6]">
                  {minSalary === 0 ? 'Any' : `₹${minSalary.toLocaleString()}+`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100000}
                step={5000}
                value={minSalary}
                onChange={(e) => setMinSalary(Number(e.target.value))}
                className="saas-slider w-full"
                aria-label="Minimum monthly salary"
              />
            </div>

            <div className="lg:col-span-2 lg:pl-2">
              <button
                type="submit"
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>
        </form>

        {/* Active Company Filter Banner */}
        {filters.companyId && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-[#DDD6FE] bg-[#EDE9FE]/60 px-4 py-3 text-xs font-semibold text-[#1B1524]">
            <span className="inline-flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#5B21B6]" />
              Showing roles {activeCompanyName ? `at ${activeCompanyName}` : 'for selected company'}
            </span>
            <button
              type="button"
              onClick={() => applyFilterChange('companyId', '')}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1B1524] hover:bg-[#FCE7F3]"
            >
              <X className="h-3 w-3" /> Clear company
            </button>
          </div>
        )}

        {/* Mobile Filter Toggle */}
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full border border-[#EAE4F2] bg-white px-4 py-2 text-xs font-bold text-[#1B1524]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#5B21B6]" />
            {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
          </button>
          <span className="text-xs font-semibold text-[#645A72]">
            {displayedJobs.length} shown
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Filter Sidebar */}
          <aside className={`lg:col-span-3 ${mobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-24 rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-5 flex items-center justify-between border-b border-[#EAE4F2] pb-3.5">
                <h2 className="text-base font-extrabold text-[#1B1524]">Filters</h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-bold text-[#5B21B6] hover:underline"
                >
                  Reset Filters
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSavedOnly((prev) => !prev)}
                className={`mb-5 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                  savedOnly
                    ? 'border-[#1B1524] bg-[#EDE9FE] text-[#1B1524]'
                    : 'border-[#EAE4F2] bg-[#FAF9FC] text-[#645A72] hover:border-[#1B1524]/40'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Bookmark
                    className={`h-3.5 w-3.5 ${savedOnly ? 'fill-current text-[#1B1524]' : ''}`}
                  />
                  Saved Bookmarks
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-[#5B21B6]">
                  {savedIds.length}
                </span>
              </button>

              {/* Job Type */}
              <div className="border-b border-[#EAE4F2] pb-4">
                <button
                  type="button"
                  onClick={() => toggleSection('jobType')}
                  className="flex w-full items-center justify-between py-1 text-xs font-extrabold uppercase tracking-wider text-[#1B1524]"
                >
                  <span>Job Type</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#645A72] transition-transform ${
                      openSections.jobType ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openSections.jobType && (
                  <div className="mt-3 space-y-2">
                    {['', 'Full-Time', 'Part-Time', 'Internship', 'Contract'].map((t) => {
                      const active = filters.type === t;
                      const count = t ? counts.typeCounts[t] || 0 : counts.totalTypeBase;
                      return (
                        <button
                          key={t || 'all'}
                          type="button"
                          onClick={() => applyFilterChange('type', t)}
                          className="flex w-full items-center justify-between text-left text-xs transition hover:text-[#1B1524]"
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                active
                                  ? 'border-[#1B1524] bg-[#1B1524]'
                                  : 'border-[#D8CEF0] bg-white'
                              }`}
                            >
                              {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                            </span>
                            <span className={active ? 'font-bold text-[#1B1524]' : 'text-[#645A72]'}>
                              {t || 'All Openings'}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#645A72]/75">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Work Mode */}
              <div className="border-b border-[#EAE4F2] py-4">
                <button
                  type="button"
                  onClick={() => toggleSection('workType')}
                  className="flex w-full items-center justify-between py-1 text-xs font-extrabold uppercase tracking-wider text-[#1B1524]"
                >
                  <span>Work Mode</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#645A72] transition-transform ${
                      openSections.workType ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openSections.workType && (
                  <div className="mt-3 space-y-2">
                    {['', 'On-Site', 'Remote', 'Hybrid'].map((mode) => {
                      const active = filters.workMode === mode;
                      const count = mode ? counts.modeCounts[mode] || 0 : counts.totalModeBase;
                      return (
                        <button
                          key={mode || 'any'}
                          type="button"
                          onClick={() => applyFilterChange('workMode', mode)}
                          className="flex w-full items-center justify-between text-left text-xs transition hover:text-[#1B1524]"
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border ${
                                active
                                  ? 'border-[#1B1524] bg-[#EDE9FE]'
                                  : 'border-[#D8CEF0] bg-white'
                              }`}
                            >
                              {active && <span className="h-2 w-2 rounded-xs bg-[#1B1524]" />}
                            </span>
                            <span className={active ? 'font-bold text-[#1B1524]' : 'text-[#645A72]'}>
                              {mode || 'Any Mode'}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#645A72]/75">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Experience */}
              <div className="border-b border-[#EAE4F2] py-4">
                <button
                  type="button"
                  onClick={() => toggleSection('employment')}
                  className="flex w-full items-center justify-between py-1 text-xs font-extrabold uppercase tracking-wider text-[#1B1524]"
                >
                  <span>Experience</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#645A72] transition-transform ${
                      openSections.employment ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openSections.employment && (
                  <div className="mt-3 space-y-2">
                    {['', 'Fresher / Entry', '0-2 Years', '2-5 Years', '5+ Years'].map((lvl) => {
                      const active = filters.experienceLevel === lvl;
                      return (
                        <button
                          key={lvl || 'any-lvl'}
                          type="button"
                          onClick={() => applyFilterChange('experienceLevel', lvl)}
                          className="flex w-full items-center gap-2.5 text-left text-xs transition hover:text-[#1B1524]"
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#5B21B6] bg-[#5B21B6]'
                                : 'border-[#D8CEF0] bg-white'
                            }`}
                          >
                            {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                          </span>
                          <span className={active ? 'font-bold text-[#1B1524]' : 'text-[#645A72]'}>
                            {lvl || 'All Levels'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Skills */}
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => toggleSection('functions')}
                  className="flex w-full items-center justify-between py-1 text-xs font-extrabold uppercase tracking-wider text-[#1B1524]"
                >
                  <span>Skills</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#645A72] transition-transform ${
                      openSections.functions ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openSections.functions && (
                  <div className="mt-3 space-y-2.5">
                    <input
                      type="text"
                      value={filters.skills}
                      onChange={(e) => applyFilterChange('skills', e.target.value)}
                      placeholder="React, Node.js, Python..."
                      className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-3.5 py-2 text-xs text-[#1B1524] placeholder-[#645A72]/70 focus:border-[#1B1524] focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {['React', 'Node.js', 'Python', 'Figma'].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => applyFilterChange('skills', tag)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            filters.skills.toLowerCase() === tag.toLowerCase()
                              ? 'bg-[#1B1524] text-white'
                              : 'bg-[#EDE9FE] text-[#5B21B6] hover:bg-[#DDD6FE]'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Main 3-Column Job Grid */}
          <div className="lg:col-span-9">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-editorial text-2xl font-bold text-[#1B1524] sm:text-3xl">
                {filters.keyword ? `${filters.keyword} ` : 'All Openings '}
                <span className="font-ui text-base font-semibold text-[#645A72]">
                  Search Result ({displayedJobs.length}
                  {pagination.total > displayedJobs.length ? ` of ${pagination.total}` : ''})
                </span>
              </h1>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#645A72]">Sort by:</span>
                <select
                  value={filters.sort}
                  onChange={(e) => applyFilterChange('sort', e.target.value)}
                  aria-label="Sort openings"
                  className="rounded-full border border-[#EAE4F2] bg-white px-4 py-2 text-xs font-bold text-[#1B1524] focus:border-[#1B1524] focus:outline-none"
                >
                  <option value="popular">Popular</option>
                  <option value="newest">Newest First</option>
                  <option value="deadline">Closing Soon</option>
                  <option value="salary_high">Highest Compensation</option>
                </select>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => {
                      if (chip.key === 'minSalary') setMinSalary(0);
                      else if (chip.key === 'savedOnly') setSavedOnly(false);
                      else applyFilterChange(chip.key, '');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD6FE] bg-[#EDE9FE]/70 px-3 py-1 text-xs font-bold text-[#5B21B6] transition hover:bg-[#EDE9FE]"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-full px-2.5 py-1 text-xs font-bold text-[#645A72] hover:text-[#1B1524] hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="skeleton h-64 rounded-[20px]" />
                ))}
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="saas-card p-12 text-center">
                <EmptyStateIllustration />
                <h3 className="mt-4 font-editorial text-xl font-bold text-[#1B1524]">
                  No matching openings found
                </h3>
                <p className="mt-1.5 text-sm text-[#645A72]">
                  {savedOnly
                    ? 'You have no bookmarked openings matching these filters.'
                    : 'Try adjusting your salary slider, keywords, or filter selections.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-primary mt-6 rounded-full px-6 py-2.5 text-xs"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {displayedJobs.map((job, idx) => (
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

                {pagination.totalPages > 1 && !savedOnly && (
                  <div className="mt-10 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="btn-secondary rounded-full px-5 py-2 text-xs disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="rounded-full bg-[#EDE9FE] px-4 py-2 text-xs font-bold text-[#5B21B6]">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="btn-secondary rounded-full px-5 py-2 text-xs disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
