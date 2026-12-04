import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import WorkplaceImage from '../components/WorkplaceImage';
import { HERO_WORKSPACE_PHOTO } from '../utils/media';

const DEMO_ACCOUNTS = [
  { label: 'Candidate (Aarav)', email: 'aarav@student.dev', pass: 'Candidate@123', icon: GraduationCap, pill: 'bg-[#EDE9FE] text-[#5B21B6]' },
  { label: 'Employer (NovaTech)', email: 'recruiter@novatech.dev', pass: 'Employer@123', icon: Building2, pill: 'bg-[#FCE7F3] text-[#BE185D]' },
  { label: 'Admin', email: 'admin@kinetra.dev', pass: 'Admin@123', icon: ShieldCheck, pill: 'bg-[#DCFCE7] text-[#15803D]' },
];

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(location.state?.from?.pathname || getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[24px] border border-[#EAE4F2] bg-white shadow-[0_24px_50px_-15px_rgba(27,21,36,0.1)] lg:grid-cols-12">
        {/* Left Visual Editorial Panel */}
        <div className="hidden flex-col justify-between border-r border-[#EAE4F2] bg-gradient-to-br from-[#EDE9FE]/60 via-[#FAF9FC] to-[#FCE7F3]/50 p-10 lg:col-span-6 lg:flex">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAE4F2] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5B21B6]">
              Member Portal
            </span>
            <h2 className="mt-5 font-editorial text-3xl font-bold leading-snug text-[#1B1524]">
              Welcome back to{' '}
              <span className="italic font-semibold text-[#5B21B6]">thoughtful</span> hiring.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#645A72]">
              Sign in to track your application pipeline, manage your PDF resume, review applicants,
              or verify company profiles.
            </p>
          </div>

          <div className="my-6 overflow-hidden rounded-[20px] border border-[#EAE4F2] bg-white shadow-xs">
            <WorkplaceImage
              src={HERO_WORKSPACE_PHOTO}
              alt="Collaborative team workspace"
              className="h-52 w-full object-cover"
              fallbackLabel="Kinetra Collaborative Workspace"
            />
          </div>

          <div className="rounded-2xl border border-[#EAE4F2] bg-white p-4 text-xs text-[#645A72]">
            <p className="font-bold text-[#1B1524]">Live Application Tracking</p>
            <p className="mt-0.5">
              See every stage from Applied to Offer, with recruiter feedback and interview dates.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5B21B6]">Sign In</p>
            <h1 className="mt-1.5 font-editorial text-3xl font-bold text-[#1B1524]">
              Access your account
            </h1>
            <p className="mt-1 text-sm text-[#645A72]">
              Enter your credentials to continue to your dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-3 text-sm text-[#1B1524] placeholder-[#645A72]/60 outline-none transition focus:border-[#1B1524] focus:bg-white"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-[#5B21B6] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-3 text-sm text-[#1B1524] placeholder-[#645A72]/60 outline-none transition focus:border-[#1B1524] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-7 border-t border-[#EAE4F2] pt-5">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#645A72]">
              Quick Fill Demo Accounts
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setError('');
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-[#EAE4F2] bg-[#FAF9FC] px-3.5 py-2.5 text-left transition hover:border-[#1B1524] hover:bg-white"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${acc.pill}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1B1524]">{acc.label}</p>
                        <p className="truncate text-[11px] text-[#645A72]">{acc.email}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#645A72]" />
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[#645A72]">
            New to Kinetra?{' '}
            <Link to="/register" className="font-bold text-[#1B1524] underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
