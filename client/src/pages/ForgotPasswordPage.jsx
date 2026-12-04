import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      toast.success(data.message);
      if (data.demoResetCode) {
        setDemoCode(data.demoResetCode);
        setResetCode(data.demoResetCode);
      }
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to generate reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        email: email.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-[#FAF9FC] px-4 py-12">
      <div className="saas-card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDE9FE] text-[#5B21B6]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-editorial text-2xl font-bold text-[#1B1524]">Reset Password</h1>
          <p className="mt-1 text-sm text-[#645A72]">
            {step === 1
              ? 'Enter your registered email to receive a reset code.'
              : 'Enter the verification code and choose a new password.'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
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
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-3 text-sm outline-none focus:border-[#1B1524] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm"
            >
              {loading ? 'Generating Code...' : 'Generate Reset Code'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {demoCode && (
              <div className="rounded-2xl border border-[#DDD6FE] bg-[#EDE9FE]/60 p-3.5 text-xs text-[#1B1524]">
                <strong>Demo Reset Code:</strong>{' '}
                <code className="rounded-full bg-white px-2.5 py-0.5 font-mono font-bold text-[#5B21B6]">
                  {demoCode}
                </code>
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Reset Code
              </label>
              <input
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-3 text-sm uppercase outline-none focus:border-[#1B1524]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-3 text-sm outline-none focus:border-[#1B1524]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full rounded-full py-3 text-sm"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#645A72]">
          <Link to="/login" className="font-bold text-[#1B1524] underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
