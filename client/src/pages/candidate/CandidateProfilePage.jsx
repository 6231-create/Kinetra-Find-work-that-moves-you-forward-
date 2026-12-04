import { useEffect, useState } from 'react';
import { Upload, FileText, Plus, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getFileUrl } from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function CandidateProfilePage() {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [form, setForm] = useState({
    name: '',
    headline: '',
    phone: '',
    location: '',
    bio: '',
    skillsText: '',
    links: { portfolio: '', github: '', linkedin: '' },
    education: [],
    experience: [],
    resumeUrl: '',
    resumeOriginalName: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/candidates/profile');
        const p = data.profile;
        setForm({
          name: p.userId?.name || '',
          headline: p.headline || '',
          phone: p.phone || '',
          location: p.location || '',
          bio: p.bio || '',
          skillsText: (p.skills || []).join(', '),
          links: {
            portfolio: p.links?.portfolio || '',
            github: p.links?.github || '',
            linkedin: p.links?.linkedin || '',
          },
          education: p.education || [],
          experience: p.experience || [],
          resumeUrl: p.resumeUrl || '',
          resumeOriginalName: p.resumeOriginalName || '',
        });
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const isValidUrl = (val) => {
    if (!val || !val.trim()) return true;
    return /^https?:\/\/.+/i.test(val.trim());
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }
    if (
      !isValidUrl(form.links.portfolio) ||
      !isValidUrl(form.links.github) ||
      !isValidUrl(form.links.linkedin)
    ) {
      toast.error('Portfolio, GitHub, and LinkedIn links must start with http:// or https://');
      return;
    }
    const invalidEdu = form.education.some(
      (edu) => !String(edu.institution || '').trim() || !String(edu.degree || '').trim()
    );
    if (invalidEdu) {
      toast.error('Please enter both Institution and Degree for every education entry.');
      return;
    }
    const invalidExp = form.experience.some(
      (exp) => !String(exp.title || '').trim() || !String(exp.company || '').trim()
    );
    if (invalidExp) {
      toast.error('Please enter both Role/Title and Company for every experience entry.');
      return;
    }

    setSaving(true);
    try {
      await api.put('/candidates/profile', {
        name: form.name.trim(),
        headline: form.headline.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        bio: form.bio.trim(),
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        links: {
          portfolio: form.links.portfolio.trim(),
          github: form.links.github.trim(),
          linkedin: form.links.linkedin.trim(),
        },
        education: form.education,
        experience: form.experience,
      });
      await refreshUser();
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      toast.error('Please select a valid PDF file (.pdf).');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Resume file size must be 5 MB or less.');
      e.target.value = '';
      return;
    }

    const fd = new FormData();
    fd.append('resume', file);
    setUploadingResume(true);
    try {
      const { data } = await api.post('/candidates/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        resumeUrl: data.resumeUrl,
        resumeOriginalName: data.resumeOriginalName,
      }));
      toast.success('Resume PDF uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
    }
  };

  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' },
      ],
    }));
  };

  const updateEducation = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.education];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, education: next };
    });
  };

  const removeEducation = (idx) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== idx),
    }));
  };

  const addExperience = () => {
    setForm((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { title: '', company: '', location: '', duration: '', description: '' },
      ],
    }));
  };

  const updateExperience = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.experience];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, experience: next };
    });
  };

  const removeExperience = (idx) => {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== idx),
    }));
  };

  const inputClass =
    'w-full rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-4 py-2.5 text-sm text-[#1B1524] outline-none transition focus:border-[#1B1524] focus:bg-white';

  return (
    <DashboardLayout
      title="Profile & Resume"
      subtitle="Keep your resume, target role, skills, and portfolio links synced for job matching."
    >
      {loading ? (
        <div className="skeleton h-96 rounded-[20px]" />
      ) : (
        <div className="space-y-6">
          <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
            <h2 className="font-editorial text-lg font-bold text-[#1B1524]">Resume (PDF)</h2>
            <p className="mt-1 text-xs text-[#645A72]">
              Upload your latest PDF resume (max 5 MB). Recruiters view this when you apply.
            </p>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {form.resumeUrl ? (
                <div className="flex items-center gap-3 rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/50 px-4 py-2.5 text-sm text-[#1B1524]">
                  <FileText className="h-5 w-5 text-[#15803D]" />
                  <span className="font-semibold">{form.resumeOriginalName || 'resume.pdf'}</span>
                  <a
                    href={getFileUrl(form.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] underline"
                  >
                    Open <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <p className="text-sm text-[#645A72]">No resume uploaded yet.</p>
              )}

              <label className="btn-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs">
                <Upload className="h-4 w-4" />
                {uploadingResume ? 'Uploading...' : form.resumeUrl ? 'Replace PDF' : 'Upload PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={uploadingResume}
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-4 rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <h2 className="font-editorial text-lg font-bold text-[#1B1524]">
                Personal Details &amp; Target Role
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Target Role / Headline
                  </label>
                  <input
                    type="text"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    placeholder="e.g. Final-Year CS Student | Full-Stack Developer"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Bengaluru, India"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Skills (comma-separated — powers your Skill Match %)
                </label>
                <input
                  type="text"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  placeholder="React, Node.js, MongoDB, Tailwind CSS, Python"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                  Bio / Summary
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Summarize your technical interests, projects, and career goals..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={form.links.portfolio}
                    onChange={(e) =>
                      setForm({ ...form, links: { ...form.links, portfolio: e.target.value } })
                    }
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={form.links.github}
                    onChange={(e) =>
                      setForm({ ...form, links: { ...form.links, github: e.target.value } })
                    }
                    placeholder="https://github.com/..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#645A72]">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={form.links.linkedin}
                    onChange={(e) =>
                      setForm({ ...form, links: { ...form.links, linkedin: e.target.value } })
                    }
                    placeholder="https://linkedin.com/in/..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-editorial text-lg font-bold text-[#1B1524]">Education</h2>
                <button
                  type="button"
                  onClick={addEducation}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EDE9FE] px-3.5 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#DDD6FE]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </button>
              </div>

              {form.education.length === 0 ? (
                <p className="text-xs text-[#645A72]">No education entries added yet.</p>
              ) : (
                <div className="space-y-4">
                  {form.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE4F2] bg-[#FAF9FC] p-4 sm:grid-cols-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Institution / University"
                        value={edu.institution}
                        onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Degree (e.g. B.Tech CS)"
                        value={edu.degree}
                        onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                        className={inputClass}
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Years (e.g. 2023-2027)"
                          value={edu.endYear}
                          onChange={(e) => updateEducation(idx, 'endYear', e.target.value)}
                          className={inputClass}
                        />
                        <input
                          type="text"
                          placeholder="CGPA/%"
                          value={edu.grade}
                          onChange={(e) => updateEducation(idx, 'grade', e.target.value)}
                          className="w-24 rounded-xl border border-[#EAE4F2] bg-white px-3 py-2 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeEducation(idx)}
                          className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[20px] border border-[#EAE4F2] bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-editorial text-lg font-bold text-[#1B1524]">
                  Experience / Internships
                </h2>
                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] px-3.5 py-1.5 text-xs font-bold text-[#BE185D] hover:bg-[#FBCFE8]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Experience
                </button>
              </div>

              {form.experience.length === 0 ? (
                <p className="text-xs text-[#645A72]">No work/internship experience added yet.</p>
              ) : (
                <div className="space-y-4">
                  {form.experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-2xl border border-[#EAE4F2] bg-[#FAF9FC] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          required
                          placeholder="Role / Title"
                          value={exp.title}
                          onChange={(e) => updateExperience(idx, 'title', e.target.value)}
                          className={inputClass}
                        />
                        <input
                          type="text"
                          required
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                          className={inputClass}
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Duration (e.g. May-Jul 2026)"
                            value={exp.duration}
                            onChange={(e) => updateExperience(idx, 'duration', e.target.value)}
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() => removeExperience(idx)}
                            className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Brief summary of responsibilities & impact"
                        value={exp.description}
                        onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary rounded-full px-7 py-3 text-sm disabled:opacity-60"
              >
                {saving ? 'Saving Profile...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
