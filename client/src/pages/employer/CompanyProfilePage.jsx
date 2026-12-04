import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getFileUrl } from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';

export default function CompanyProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [company, setCompany] = useState({
    name: '',
    description: '',
    website: '',
    industry: '',
    location: '',
    size: '11-50',
    recruiterTitle: '',
    logoUrl: '',
    verificationStatus: 'pending',
    verificationNote: '',
  });

  useEffect(() => {
    const loadCompany = async () => {
      try {
        const { data } = await api.get('/companies/me');
        setCompany(data.company);
      } catch {
        toast.error('Failed to load company profile');
      } finally {
        setLoading(false);
      }
    };
    loadCompany();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!company.name || company.name.trim().length < 2) {
      toast.error('Company name must be at least 2 characters.');
      return;
    }
    if (company.website && !/^https?:\/\/.+/i.test(company.website.trim())) {
      toast.error('Website URL must start with http:// or https://');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/companies/me', {
        ...company,
        name: company.name.trim(),
        website: company.website?.trim() || '',
      });
      setCompany(data.company);
      toast.success('Company profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save company');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      toast.error('Please upload a PNG, JPG, WebP, or SVG logo.');
      e.target.value = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Logo image must be 3 MB or smaller.');
      e.target.value = '';
      return;
    }
    const fd = new FormData();
    fd.append('logo', file);
    setUploadingLogo(true);
    try {
      const { data } = await api.post('/companies/logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCompany(data.company);
      toast.success('Company logo uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white';

  return (
    <DashboardLayout
      title="Company Profile"
      subtitle="Showcase your organization to prospective candidates."
    >
      {loading ? (
        <div className="skeleton h-80 rounded-[20px]" />
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-[20px] border border-[#EAE4F2] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE4F2] pb-5">
            <div className="flex items-center gap-4">
              {company.logoUrl ? (
                <img
                  src={getFileUrl(company.logoUrl)}
                  alt={company.name}
                  className="h-16 w-16 rounded-2xl border border-[#EAE4F2] bg-white object-cover p-1"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE9FE] text-2xl font-extrabold text-[#5B21B6]">
                  {company.name?.charAt(0) || 'C'}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-editorial text-lg font-bold text-[#1B1524]">
                    {company.name}
                  </span>
                  <StatusBadge status={company.verificationStatus} />
                </div>
                {company.verificationNote && (
                  <p className="mt-1 text-xs text-[#645A72]">
                    Admin note: {company.verificationNote}
                  </p>
                )}
              </div>
            </div>

            <label className="btn-secondary inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs">
              <Upload className="h-4 w-4 text-[#5B21B6]" />
              {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Company Name
              </label>
              <input
                type="text"
                required
                value={company.name}
                onChange={(e) => setCompany({ ...company, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Industry
              </label>
              <input
                type="text"
                value={company.industry}
                onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                placeholder="e.g. Cloud & SaaS, FinTech"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Website
              </label>
              <input
                type="url"
                value={company.website}
                onChange={(e) => setCompany({ ...company, website: e.target.value })}
                placeholder="https://company.com"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Headquarters
              </label>
              <input
                type="text"
                value={company.location}
                onChange={(e) => setCompany({ ...company, location: e.target.value })}
                placeholder="e.g. Bengaluru, India"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Company Size
              </label>
              <select
                value={company.size}
                onChange={(e) => setCompany({ ...company, size: e.target.value })}
                className={inputClass}
              >
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="500+">500+ employees</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Your Recruiter Title
              </label>
              <input
                type="text"
                value={company.recruiterTitle}
                onChange={(e) => setCompany({ ...company, recruiterTitle: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
              Company Description
            </label>
            <textarea
              rows={4}
              value={company.description}
              onChange={(e) => setCompany({ ...company, description: e.target.value })}
              placeholder="Tell candidates about your mission, tech stack, and work culture..."
              className={inputClass}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary rounded-full px-7 py-3 text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
