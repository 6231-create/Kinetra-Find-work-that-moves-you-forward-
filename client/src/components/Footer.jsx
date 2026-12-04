import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#EAE4F2] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B1524] text-white">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="5" cy="5" r="2.2" fill="#EDE9FE" />
                  <circle cx="11.5" cy="5" r="2.2" fill="#FCE7F3" />
                  <path
                    d="M3 12C4.6 9.3 11.4 9.3 13 12"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="font-ui text-lg font-extrabold text-[#1B1524]">
                Kine<span className="font-editorial italic font-semibold">tra</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#645A72]">
              A curated career &amp; internship platform built to move emerging talent and verified
              hiring teams forward.
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs font-semibold text-[#645A72]">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#1B1524]"
              >
                LinkedIn <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#1B1524]"
              >
                X / Twitter <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#1B1524]"
              >
                GitHub <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="md:col-span-2 md:col-start-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1B1524]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#645A72]">
              <li>
                <Link to="/jobs" className="transition hover:text-[#1B1524]">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link to="/jobs?type=Internship" className="transition hover:text-[#1B1524]">
                  Internships
                </Link>
              </li>
              <li>
                <Link to="/companies" className="transition hover:text-[#1B1524]">
                  Companies
                </Link>
              </li>
            </ul>
          </div>

          {/* For Professionals */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1B1524]">
              For Professionals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#645A72]">
              <li>
                <Link to="/register" className="transition hover:text-[#1B1524]">
                  Create Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/jobs?experienceLevel=Fresher%20%2F%20Entry"
                  className="transition hover:text-[#1B1524]"
                >
                  Entry-Level Roles
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-[#1B1524]">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* For Employers */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1B1524]">
              For Employers
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#645A72]">
              <li>
                <Link to="/employer/jobs/new" className="transition hover:text-[#1B1524]">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link to="/employer/applicants" className="transition hover:text-[#1B1524]">
                  Find Talent
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-[#1B1524]">
                  Recruiter Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#EAE4F2] pt-6 text-xs text-[#645A72] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Kinetra. Built for purposeful career discovery.</p>
          <div className="flex items-center gap-4">
            <span>Verified Employers</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
            <span>Transparent Hiring Pipeline</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
