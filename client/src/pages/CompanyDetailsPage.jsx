import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Globe, MapPin, Users, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getFileUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useBookmarks from '../hooks/useBookmarks';
import JobCard from '../components/JobCard';
import WorkplaceImage from '../components/WorkplaceImage';
import { getCompanyCoverUrl } from '../utils/media';

export default function CompanyDetailsPage() {
  const { id } = useParams();
  const { candidateSkills } = useAuth();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompany = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/companies/${id}`);
        setCompany(data.company);
        setJobs(data.jobs || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load company profile');
      } finally {
        setLoading(false);
      }
    };
    loadCompany();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="skeleton h-80 rounded-[24px]" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="saas-card p-12">
          <h2 className="font-editorial text-2xl font-bold text-[#1B1524]">Company Not Found</h2>
          <Link to="/companies" className="btn-primary mt-6 inline-block rounded-full px-6 py-2.5 text-sm">
            ← Back to Companies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9FC] pb-16 text-[#1B1524]">
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          to="/companies"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#EAE4F2] bg-white px-4 py-1.5 text-xs font-bold text-[#645A72] transition hover:border-[#1B1524] hover:text-[#1B1524]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Companies
        </Link>

        {/* Company Cover Banner + Profile Header */}
        <div className="overflow-hidden rounded-[24px] border border-[#EAE4F2] bg-white">
          <div className="relative h-56 w-full sm:h-64">
            <WorkplaceImage
              src={getCompanyCoverUrl(company)}
              alt={`${company.name} workplace`}
              className="h-full w-full object-cover"
              fallbackLabel={company.name}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B1524]/70 via-[#1B1524]/15 to-transparent" />
          </div>

          <div className="px-6 pb-8 pt-6 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex items-center gap-4">
                {company.logoUrl ? (
                  <img
                    src={getFileUrl(company.logoUrl)}
                    alt={company.name}
                    className="-mt-14 relative z-10 h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover p-1 shadow-md"
                  />
                ) : (
                  <div className="-mt-14 relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-[#EDE9FE] text-2xl font-extrabold text-[#5B21B6] shadow-md">
                    {company.name?.charAt(0)}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-editorial text-2xl font-bold text-[#1B1524] sm:text-3xl">
                      {company.name}
                    </h1>
                    {company.verificationStatus === 'verified' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-bold text-[#15803D]">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified Employer
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs font-medium text-[#645A72]">
                    <span>{company.industry}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {company.location || 'India'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {company.size} employees
                    </span>
                  </div>
                </div>
              </div>

              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary inline-flex items-center gap-1.5 self-start rounded-full px-5 py-2.5 text-xs"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Visit Website
                </a>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#EAE4F2] pt-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#645A72]">
                  About {company.name}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1B1524]/85">
                  {company.description || 'Growing team hiring emerging engineering and product talent.'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#EAE4F2] bg-[#FAF9FC] p-5">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
                  <Sparkles className="h-3.5 w-3.5" /> Culture &amp; Hiring
                </p>
                <ul className="mt-3 space-y-2 text-xs text-[#645A72]">
                  <li>• {jobs.length} active opening{jobs.length === 1 ? '' : 's'} right now</li>
                  <li>• Direct recruiter review ({company.recruiterTitle || 'Hiring Team'})</li>
                  <li>• Structured stage updates &amp; transparent feedback</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Open Roles at This Company */}
        <div className="mt-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-bold text-[#1B1524]">
              Open Roles at {company.name} ({jobs.length})
            </h2>
            <Link
              to={`/jobs?companyId=${company._id}`}
              className="text-xs font-bold text-[#5B21B6] hover:underline"
            >
              Filter in Browse Openings →
            </Link>
          </div>

          {jobs.length === 0 ? (
            <div className="saas-card p-10 text-center text-sm text-[#645A72]">
              No active openings posted at {company.name} right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job, idx) => (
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
        </div>
      </div>
    </div>
  );
}
