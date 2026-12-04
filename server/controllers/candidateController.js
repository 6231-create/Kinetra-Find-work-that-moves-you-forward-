import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import CandidateProfile from '../models/CandidateProfile.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getMyProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role createdAt'
    );

    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id });
      profile = await profile.populate('userId', 'name email role createdAt');
    }

    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const { name, headline, phone, location, bio, skills, education, experience, links } = req.body;

    if (name && name.trim().length >= 2) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === 'string'
      ? skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const updateFields = {};
    if (headline !== undefined) updateFields.headline = headline.trim();
    if (phone !== undefined) updateFields.phone = phone.trim();
    if (location !== undefined) updateFields.location = location.trim();
    if (bio !== undefined) updateFields.bio = bio.trim();
    if (normalizedSkills !== undefined) updateFields.skills = [...new Set(normalizedSkills)];
    if (Array.isArray(education)) updateFields.education = education;
    if (Array.isArray(experience)) updateFields.experience = experience;
    if (links && typeof links === 'object') {
      updateFields.links = {
        portfolio: links.portfolio?.trim() || '',
        github: links.github?.trim() || '',
        linkedin: links.linkedin?.trim() || '',
      };
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updateFields },
      { new: true, upsert: true, runValidators: true }
    ).populate('userId', 'name email role createdAt');

    res.json({
      message: 'Candidate profile saved successfully.',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMyResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF resume file to upload.' });
    }

    const existing = await CandidateProfile.findOne({ userId: req.user._id });
    if (existing?.resumeUrl && existing.resumeUrl.startsWith('/uploads/resumes/')) {
      const oldPath = path.resolve(__dirname, '..', existing.resumeUrl.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;
    const profile = await CandidateProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          resumeUrl,
          resumeOriginalName: req.file.originalname,
        },
      },
      { new: true, upsert: true }
    ).populate('userId', 'name email role createdAt');

    res.json({
      message: 'Resume uploaded successfully.',
      resumeUrl,
      resumeOriginalName: req.file.originalname,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

export const getCandidateById = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.params.userId }).populate(
      'userId',
      'name email role createdAt'
    );

    if (!profile) {
      return res.status(404).json({ message: 'Candidate profile not found.' });
    }

    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export const getMyBookmarks = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.user._id }).populate({
      path: 'savedJobs',
      populate: {
        path: 'companyId',
        select: 'name logoUrl location industry verificationStatus size',
      },
    });

    const savedJobs = (profile?.savedJobs || []).filter((j) => j && j.status === 'published');
    res.json({
      savedJobs,
      savedIds: savedJobs.map((j) => String(j._id)),
    });
  } catch (error) {
    next(error);
  }
};

export const toggleBookmark = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id });
    }

    const exists = (profile.savedJobs || []).some((id) => String(id) === String(jobId));
    if (exists) {
      profile.savedJobs = profile.savedJobs.filter((id) => String(id) !== String(jobId));
    } else {
      profile.savedJobs.push(jobId);
    }

    await profile.save();
    res.json({
      saved: !exists,
      savedIds: profile.savedJobs.map((id) => String(id)),
      message: !exists ? 'Saved to bookmarks.' : 'Removed from bookmarks.',
    });
  } catch (error) {
    next(error);
  }
};
