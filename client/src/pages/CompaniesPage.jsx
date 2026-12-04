import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BadgeCheck, MapPin, Users, ArrowUpRight } from 'lucide-react';
import api, { getFileUrl } from '../services/api';
import WorkplaceImage from '../components/WorkplaceImage';
import { EmptyStateIllustration } from '../components/PastelIllustrations';
import { getCompanyCoverUrl } from '../utils/media';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCompanies = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (verifiedOnly) params.set('verifiedOnly', 'true');
        const { data } = await api.get(`/companies?${params.toString()}`);
        setCompanies(data.companies || []);
      } catch {
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };
    loadCompanies();
  }, [search, verifiedOnly]);

  return (
    <div className="min-h-screen bg-[#FAF9FC] pb-16 text-[#1B1524]">
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5B21B6]">
              Employer Directory
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B1524] sm:text-4xl">
              Explore Hiring <span className="italic font-semibold">Companies</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#645A72]">
              Discover verified engineering studios, startups, and product teams actively recruiting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-[#EAE4F2] bg-white px-4 py-2.5 shadow-2xs">
              <Search className="h-4 w-4 text-[#5B21B6]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company or industry..."
                className="w-52 bg-transparent text-sm text-[#1B1524] placeholder-[#645A72]/75 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-bold transition ${
                verifiedOnly
                  ? 'border-[#1B1524] bg-[#1B1524] text-white'
                  : 'border-[#EAE4F2] bg-white text-[#1B1524] hover:border-[#1B1524]'
              }`}
            >
              <BadgeCheck className="h-4 w-4" />
              Verified Only
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton h-80 rounded-[20px]" />
            ))}
          </div>
        ) : companies.length === 0 ? (
          <div className="saas-card p-12 text-center">
            <EmptyStateIllustration />
            <h2 className="mt-4 font-editorial text-xl font-bold text-[#1B1524]">
              No companies match your search
            </h2>
            <p className="mt-1 text-sm text-[#645A72]">
              Try clearing your search or toggling off the Verified Only filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setVerifiedOnly(false);
              }}
              className="btn-primary mt-5 rounded-full px-6 py-2.5 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((comp, idx) => (
              <article key={comp._id} className="saas-card flex flex-col justify-between overflow-hidden">
                <div>
                  <div className="relative h-40 w-full overflow-hidden">
                    <WorkplaceImage
                      src={getCompanyCoverUrl(comp, idx)}
                      alt={`${comp.name} workplace`}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      fallbackLabel={comp.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B1524]/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 flex items-center gap-2">
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#1B1524]">
                        {comp.industry || 'Technology'}
                      </span>
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                        {comp.openJobsCount || 0} open role{comp.openJobsCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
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
                          <h2 className="text-base font-extrabold text-[#1B1524]">{comp.name}</h2>
                          {comp.verificationStatus === 'verified' && (
                            <BadgeCheck className="h-4 w-4 text-[#15803D]" title="Verified" />
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-[#645A72]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {comp.location || 'India'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" /> {comp.size}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#645A72]">
                      {comp.description || 'Active employer on Kinetra.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-[#EAE4F2] p-4">
                  <Link
                    to={`/companies/${comp._id}`}
                    className="btn-primary flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs"
                  >
                    View Profile
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to={`/jobs?companyId=${comp._id}`}
                    className="btn-secondary rounded-full px-4 py-2.5 text-xs"
                  >
                    Jobs ({comp.openJobsCount || 0})
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
