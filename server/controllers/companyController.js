import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Company from '../models/Company.js';
import Job from '../models/Job.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getMyCompany = async (req, res, next) => {
  try {
    let company = await Company.findOne({ ownerId: req.user._id });
    if (!company) {
      company = await Company.create({
        ownerId: req.user._id,
        name: `${req.user.name}'s Company`,
        verificationStatus: 'pending',
      });
    }
    res.json({ company });
  } catch (error) {
    next(error);
  }
};

export const updateMyCompany = async (req, res, next) => {
  try {
    const { name, description, website, industry, location, size, recruiterTitle, logoUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Company name is required.' });
    }

    const updateFields = {
      name: name.trim(),
      description: description?.trim() || '',
      website: website?.trim() || '',
      industry: industry?.trim() || 'Technology',
      location: location?.trim() || '',
      size: size || '11-50',
      recruiterTitle: recruiterTitle?.trim() || 'Talent Acquisition Lead',
    };

    if (logoUrl !== undefined) {
      updateFields.logoUrl = logoUrl.trim();
    }

    const company = await Company.findOneAndUpdate(
      { ownerId: req.user._id },
      { $set: updateFields },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      message: 'Company profile updated successfully.',
      company,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadCompanyLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file for the company logo.' });
    }

    const existing = await Company.findOne({ ownerId: req.user._id });
    if (existing?.logoUrl && existing.logoUrl.startsWith('/uploads/logos/')) {
      const oldPath = path.resolve(__dirname, '..', existing.logoUrl.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    const logoUrl = `/uploads/logos/${req.file.filename}`;
    const company = await Company.findOneAndUpdate(
      { ownerId: req.user._id },
      { $set: { logoUrl } },
      { new: true, upsert: true }
    );

    res.json({
      message: 'Company logo uploaded successfully.',
      logoUrl,
      company,
    });
  } catch (error) {
    next(error);
  }
};

export const getCompanies = async (req, res, next) => {
  try {
    const { search = '', industry = '', verifiedOnly = '' } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { industry: regex }, { location: regex }, { description: regex }];
    }
    if (industry.trim()) {
      filter.industry = new RegExp(industry.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (verifiedOnly === 'true') {
      filter.verificationStatus = 'verified';
    }

    const [companies, jobCounts] = await Promise.all([
      Company.find(filter).sort({ verificationStatus: -1, createdAt: -1 }),
      Job.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$companyId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(jobCounts.map((item) => [String(item._id), item.count]));
    const enriched = companies.map((c) => ({
      ...c.toObject(),
      openJobsCount: countMap.get(String(c._id)) || 0,
    }));

    res.json({ companies: enriched });
  } catch (error) {
    next(error);
  }
};

export const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).populate('ownerId', 'name email');
    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    const activeJobs = await Job.find({ companyId: company._id, status: 'published' })
      .sort({ createdAt: -1 })
      .populate('companyId', 'name logoUrl location industry verificationStatus size');

    res.json({ company, jobs: activeJobs });
  } catch (error) {
    next(error);
  }
};
