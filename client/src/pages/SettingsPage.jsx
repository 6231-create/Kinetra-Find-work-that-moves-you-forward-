import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user?.name]);

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      const msg = 'Full name must be at least 2 characters.';
      setNameError(msg);
      toast.error(msg);
      return;
    }

    setNameError('');
    setSavingName(true);
    try {
      await api.put('/auth/account', { name: trimmed });
      await refreshUser();
      toast.success('Account name updated successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update account';
      setNameError(msg);
      toast.error(msg);
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword) {
      const msg = 'Please enter your current password.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }
    if (passwords.newPassword.length < 6) {
      const msg = 'New password must be at least 6 characters long.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }
    if (passwords.newPassword === passwords.currentPassword) {
      const msg = 'New password must be different from your current password.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      const msg = 'New password and confirmation do not match.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }

    setPasswordError('');
    setSavingPass(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success(data.message || 'Password updated successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password';
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setSavingPass(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white';

  return (
    <DashboardLayout
      title="Account Settings"
      subtitle="Manage your basic account details and security credentials."
    >
      <div className="space-y-6">
        <form
          onSubmit={handleUpdateAccount}
          noValidate
          className="space-y-4 rounded-[20px] border border-[#EAE4F2] bg-white p-6"
        >
          <h2 className="font-editorial text-lg font-bold text-[#1B1524]">Account Information</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError('');
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Email
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC]/70 px-4 py-2.5 text-sm text-[#645A72]"
              />
            </div>
          </div>
          {nameError && <p className="text-xs font-semibold text-rose-600">{nameError}</p>}
          <button
            type="submit"
            disabled={savingName}
            className="btn-primary rounded-full px-6 py-2.5 text-sm disabled:opacity-60"
          >
            {savingName ? 'Saving...' : 'Update Name'}
          </button>
        </form>

        <form
          onSubmit={handleChangePassword}
          noValidate
          className="space-y-4 rounded-[20px] border border-[#EAE4F2] bg-white p-6"
        >
          <h2 className="font-editorial text-lg font-bold text-[#1B1524]">Change Password</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => {
                  setPasswords({ ...passwords, currentPassword: e.target.value });
                  if (passwordError) setPasswordError('');
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => {
                  setPasswords({ ...passwords, newPassword: e.target.value });
                  if (passwordError) setPasswordError('');
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.confirmPassword}
                onChange={(e) => {
                  setPasswords({ ...passwords, confirmPassword: e.target.value });
                  if (passwordError) setPasswordError('');
                }}
                className={inputClass}
              />
            </div>
          </div>
          {passwordError && <p className="text-xs font-semibold text-rose-600">{passwordError}</p>}
          <button
            type="submit"
            disabled={savingPass}
            className="btn-secondary rounded-full px-6 py-2.5 text-sm disabled:opacity-60"
          >
            {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
