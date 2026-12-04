import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';

export default function JobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    type: 'Internship',
    workMode: 'Hybrid',
    location: '',
    experienceLevel: 'Fresher / Entry',
    openings: 1,
    deadline: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    status: 'published',
    minComp: '',
    maxComp: '',
    compPeriod: 'month',
    compLabel: '',
    skillsText: '',
    eligibility: '',
    responsibilitiesText: '',
    description: '',
  });

  useEffect(() => {
    if (!isEdit) return;
    const loadJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        const j = data.job;
        setForm({
          title: j.title || '',
          type: j.type || 'Internship',
          workMode: j.workMode || 'Hybrid',
          location: j.location || '',
          experienceLevel: j.experienceLevel || 'Fresher / Entry',
          openings: j.openings || 1,
          deadline: j.deadline ? new Date(j.deadline).toISOString().split('T')[0] : '',
          status: j.status || 'published',
          minComp: j.compensation?.min || '',
          maxComp: j.compensation?.max || '',
          compPeriod: j.compensation?.period || 'year',
          compLabel: j.compensation?.label || '',
          skillsText: (j.skills || []).join(', '),
          eligibility: j.eligibility || '',
          responsibilitiesText: (j.responsibilities || []).join('\n'),
          description: j.description || '',
        });
      } catch {
        toast.error('Failed to load job for editing');
        navigate('/employer/dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id, isEdit, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      toast.error('Role title must be at least 3 characters.');
      return;
    }
    if (form.location.trim().length < 2) {
      toast.error('Please specify a valid location.');
      return;
    }
    if (
      form.minComp !== '' &&
      form.maxComp !== '' &&
      Number(form.minComp) > Number(form.maxComp)
    ) {
      toast.error('Minimum compensation cannot exceed maximum compensation.');
      return;
    }
    if (form.description.trim().length < 20) {
      toast.error('Description should be at least 20 characters.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title,
        type: form.type,
        workMode: form.workMode,
        location: form.location,
        experienceLevel: form.experienceLevel,
        openings: Number(form.openings) || 1,
        deadline: form.deadline,
        status: form.status,
        compensation: {
          min: Number(form.minComp) || 0,
          max: Number(form.maxComp) || 0,
          currency: 'INR',
          period: form.compPeriod,
          label: form.compLabel,
        },
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        eligibility: form.eligibility,
        responsibilities: form.responsibilitiesText
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
        description: form.description,
      };

      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
        toast.success('Job listing updated!');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job listing published!');
      }
      navigate('/employer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save listing');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none focus:border-[#1B1524] focus:bg-white';

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Job / Internship' : 'Post New Opening'}
      subtitle="Provide clear role expectations, compensation, and required skills."
    >
      {loading ? (
        <div className="skeleton h-96 rounded-[20px]" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[20px] border border-[#EAE4F2] bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Role Title
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Full-Stack Engineering Intern (MERN)"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Opening Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClass}
              >
                <option value="Internship">Internship</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Work Mode
              </label>
              <select
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                className={inputClass}
              >
                <option value="On-Site">On-Site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Location
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Bengaluru, India or Remote"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Experience Level
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className={inputClass}
              >
                <option value="Fresher / Entry">Fresher / Entry</option>
                <option value="0-2 Years">0-2 Years</option>
                <option value="2-5 Years">2-5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                Application Deadline
              </label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Openings
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.openings}
                  onChange={(e) => setForm({ ...form, openings: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className={inputClass}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#EAE4F2] bg-[#FAF9FC] p-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#645A72]">Min Amount</label>
              <input
                type="number"
                min={0}
                value={form.minComp}
                onChange={(e) => setForm({ ...form, minComp: e.target.value })}
                placeholder="25000"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#645A72]">Max Amount</label>
              <input
                type="number"
                min={0}
                value={form.maxComp}
                onChange={(e) => setForm({ ...form, maxComp: e.target.value })}
                placeholder="35000"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#645A72]">Period</label>
              <select
                value={form.compPeriod}
                onChange={(e) => setForm({ ...form, compPeriod: e.target.value })}
                className={inputClass}
              >
                <option value="month">Per Month</option>
                <option value="year">Per Year</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#645A72]">
                Display Label (Opt.)
              </label>
              <input
                type="text"
                value={form.compLabel}
                onChange={(e) => setForm({ ...form, compLabel: e.target.value })}
                placeholder="₹25k - ₹35k / mo"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="React, Node.js, Express, MongoDB"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
              Eligibility
            </label>
            <input
              type="text"
              value={form.eligibility}
              onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
              placeholder="e.g. Final-year B.Tech / B.E. / MCA students"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
              Role Description (min. 20 characters)
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
              Key Responsibilities (one per line)
            </label>
            <textarea
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
              placeholder="Build reusable React components&#10;Collaborate with backend engineers"
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/employer/dashboard')}
              className="btn-secondary rounded-full px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary rounded-full px-7 py-2.5 text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : isEdit ? 'Update Listing' : 'Publish Opening'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
