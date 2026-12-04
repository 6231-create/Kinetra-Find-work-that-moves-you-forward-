export const HERO_WORKSPACE_PHOTO =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80';

export const WORKPLACE_COVERS = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1100&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1100&q=80',
];

export function getCompanyCoverUrl(company, index = 0) {
  if (company?.coverImageUrl) return company.coverImageUrl;
  const seed = company?.name
    ? company.name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    : index;
  return WORKPLACE_COVERS[seed % WORKPLACE_COVERS.length];
}

/**
 * Computes genuine skill overlap % between a job's required skills and candidate's profile skills.
 * Returns null if candidateSkills is empty or job has no skills listed.
 */
export function computeSkillMatch(jobSkills = [], candidateSkills = []) {
  if (!Array.isArray(jobSkills) || jobSkills.length === 0) return null;
  if (!Array.isArray(candidateSkills) || candidateSkills.length === 0) return null;

  const normalizedCandidate = candidateSkills.map((s) => String(s).trim().toLowerCase());
  const matched = jobSkills.filter((reqSkill) => {
    const req = String(reqSkill).trim().toLowerCase();
    return normalizedCandidate.some(
      (cs) => cs === req || cs.includes(req) || req.includes(cs)
    );
  });

  const pct = Math.round((matched.length / jobSkills.length) * 100);
  return {
    percent: pct,
    matchedCount: matched.length,
    totalRequired: jobSkills.length,
    matchedSkills: matched,
  };
}
