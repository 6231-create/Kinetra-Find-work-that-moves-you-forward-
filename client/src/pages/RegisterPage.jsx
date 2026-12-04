import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Building2, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import WorkplaceImage from '../components/WorkplaceImage';
import { WORKPLACE_COVERS } from '../utils/media';

const ROLE_OPTIONS = [
  {
    value: 'candidate',
    icon: Briefcase,
    title: 'Candidate / Student',
    desc: 'Build profile & apply',
  },
  {
    value: 'employer',
    icon: Building2,
    title: 'Employer / Recruiter',
    desc: 'Post jobs & hire talent',
  },
];

export default function RegisterPage() {
  const { register, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('candidate');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (role === 'employer' && !companyName.trim()) {
      setError('Please enter your company name.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        companyName: role === 'employer' ? companyName.trim() : undefined,
      });
      toast.success('Account created successfully!');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[24px] border border-[#EAE4F2] bg-white shadow-[0_24px_50px_-15px_rgba(27,21,36,0.1)] lg:grid-cols-12">
        <div className="hidden flex-col justify-between border-r border-[#EAE4F2] bg-gradient-to-br from-[#FCE7F3]/50 via-[#FAF9FC] to-[#EDE9FE]/60 p-10 lg:col-span-6 lg:flex">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAE4F2] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5B21B6]">
              Join Kinetra
            </span>
            <h2 className="mt-5 font-editorial text-3xl font-bold leading-snug text-[#1B1524]">
              One account.{' '}
              <span className="italic font-semibold text-[#5B21B6]">Intentional</span> career
              connections.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#645A72]">
              Create a candidate profile to match with verified roles, or register your company to
              publish internships and manage applicants.
            </p>
          </div>

          <div className="my-5 overflow-hidden rounded-[20px] border border-[#EAE4F2] bg-white shadow-xs">
            <WorkplaceImage
              src={WORKPLACE_COVERS[1]}
              alt="Team discussing design and engineering projects"
              className="h-48 w-full object-cover"
              fallbackLabel="Modern Engineering & Product Teams"
            />
          </div>

          <ul className="space-y-2 text-xs font-semibold text-[#1B1524]">
            {[
              'Skill match scoring across published openings',
              'PDF resume uploads & visual application pipeline',
              'Verified company trust badges',
            ].map((pt) => (
              <li key={pt} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5B21B6]">
              Create Account
            </p>
            <h1 className="mt-1.5 font-editorial text-3xl font-bold text-[#1B1524]">
              Get started for free
            </h1>
            <p className="mt-1 text-sm text-[#645A72]">
              Choose your role to personalize your workspace.
            </p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = role === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRole(opt.value)}
                  className={`flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[#1B1524] bg-[#EDE9FE]/65 text-[#1B1524]'
                      : 'border-[#EAE4F2] bg-[#FAF9FC] text-[#645A72] hover:border-[#1B1524]/40'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      active ? 'bg-[#1B1524] text-white' : 'bg-white text-[#645A72]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1B1524]">{opt.title}</p>
                    <p className="mt-0.5 text-[11px] leading-tight text-[#645A72]">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white"
              />
            </div>

            {role === 'employer' && (
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. NovaTech Cloud Systems"
                  className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Password (min. 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-1 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#645A72]">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#1B1524] underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
