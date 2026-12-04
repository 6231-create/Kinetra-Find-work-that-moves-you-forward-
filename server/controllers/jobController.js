import { validationResult } from 'express-validator';
import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Application from '../models/Application.js';
import Report from '../models/Report.js';
import { upsertNotification } from '../utils/notificationHelper.js';

export const getJobs = async (req, res, next) => {
  try {
    const {
      keyword = '',
      type = '',
      workMode = '',
      location = '',
      skills = '',
      experienceLevel = '',
      companyId = '',
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = { status: 'published' };
    if (companyId) filter.companyId = companyId;

    if (keyword.trim()) {
      const regex = new RegExp(keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchingCompanies = await Company.find({ name: regex }).select('_id');
      const companyIds = matchingCompanies.map((c) => c._id);

      filter.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { skills: regex },
        ...(companyIds.length ? [{ companyId: { $in: companyIds } }] : []),
      ];
    }

    if (type) filter.type = type;
    if (workMode) filter.workMode = workMode;
    if (experienceLevel) filter.experienceLevel = experienceLevel;

    if (location.trim()) {
      filter.location = new RegExp(location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (skills.trim()) {
      const skillList = skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
      if (skillList.length) {
        filter.skills = { $in: skillList };
      }
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      deadline: { deadline: 1 },
      salary_high: { 'compensation.max': -1, createdAt: -1 },
      popular: { applicantsCount: -1, createdAt: -1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(30, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const typeFacetFilter = { ...filter };
    delete typeFacetFilter.type;
    const modeFacetFilter = { ...filter };
    delete modeFacetFilter.workMode;

    const [jobs, total, typeFacetDocs, modeFacetDocs] = await Promise.all([
      Job.find(filter)
        .populate('companyId', 'name logoUrl location industry verificationStatus size')
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(filter),
      Job.find(typeFacetFilter).select('type'),
      Job.find(modeFacetFilter).select('workMode'),
    ]);

    const typeCounts = {};
    typeFacetDocs.forEach((doc) => {
      typeCounts[doc.type] = (typeCounts[doc.type] || 0) + 1;
    });

    const modeCounts = {};
    modeFacetDocs.forEach((doc) => {
      modeCounts[doc.workMode] = (modeCounts[doc.workMode] || 0) + 1;
    });

    res.json({
      jobs,
      facets: {
        typeCounts,
        modeCounts,
        totalTypeBase: typeFacetDocs.length,
        totalModeBase: modeFacetDocs.length,
      },
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'name description website logoUrl industry location size recruiterTitle verificationStatus')
      .populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    const isOwnerOrAdmin =
      req.user && (req.user.role === 'admin' || String(job.postedBy._id) === String(req.user._id));

    if (job.status !== 'published' && !isOwnerOrAdmin) {
      return res.status(404).json({ message: 'This job listing is no longer active.' });
    }

    let myApplication = null;
    if (req.user && req.user.role === 'candidate') {
      myApplication = await Application.findOne({
        jobId: job._id,
        candidateId: req.user._id,
      }).select('status appliedAt');
    }

    res.json({ job, myApplication });
  } catch (error) {
    next(error);
  }
};

export const getEmployerJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id })
      .populate('companyId', 'name logoUrl verificationStatus')
      .sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (error) {
    next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const company = await Company.findOne({ ownerId: req.user._id });
    if (!company) {
      return res.status(400).json({
        message: 'Please set up your company profile before posting a job.',
      });
    }

    const {
      title,
      description,
      responsibilities,
      type,
      workMode,
      location,
      compensation,
      skills,
      experienceLevel,
      eligibility,
      openings,
      deadline,
      status,
    } = req.body;

    const normalizedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === 'string'
      ? skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const normalizedResp = Array.isArray(responsibilities)
      ? responsibilities.map((r) => String(r).trim()).filter(Boolean)
      : typeof responsibilities === 'string'
      ? responsibilities
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean)
      : [];

    const job = await Job.create({
      companyId: company._id,
      postedBy: req.user._id,
      title: title.trim(),
      description: description.trim(),
      responsibilities: normalizedResp,
      type,
      workMode,
      location: location.trim(),
      compensation: {
        min: Number(compensation?.min) || 0,
        max: Number(compensation?.max) || 0,
        currency: compensation?.currency || 'INR',
        period: compensation?.period || (type === 'Internship' ? 'month' : 'year'),
        label: compensation?.label?.trim() || '',
      },
      skills: [...new Set(normalizedSkills)],
      experienceLevel: experienceLevel || 'Fresher / Entry',
      eligibility: eligibility?.trim() || '',
      openings: Math.max(1, Number(openings) || 1),
      deadline: new Date(deadline),
      status: ['draft', 'published', 'closed'].includes(status) ? status : 'published',
    });

    const populated = await job.populate('companyId', 'name logoUrl location verificationStatus');
    res.status(201).json({
      message: 'Job listing created successfully.',
      job: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to edit this listing.' });
    }

    const {
      title,
      description,
      responsibilities,
      type,
      workMode,
      location,
      compensation,
      skills,
      experienceLevel,
      eligibility,
      openings,
      deadline,
      status,
    } = req.body;

    if (title !== undefined) job.title = title.trim();
    if (description !== undefined) job.description = description.trim();
    if (type !== undefined) job.type = type;
    if (workMode !== undefined) job.workMode = workMode;
    if (location !== undefined) job.location = location.trim();
    if (experienceLevel !== undefined) job.experienceLevel = experienceLevel;
    if (eligibility !== undefined) job.eligibility = eligibility.trim();
    if (openings !== undefined) job.openings = Math.max(1, Number(openings) || 1);
    if (deadline !== undefined) job.deadline = new Date(deadline);
    if (status && ['draft', 'published', 'closed'].includes(status)) {
      job.status = status;
    }

    if (compensation && typeof compensation === 'object') {
      job.compensation = {
        min: Number(compensation.min) || 0,
        max: Number(compensation.max) || 0,
        currency: compensation.currency || job.compensation.currency || 'INR',
        period: compensation.period || job.compensation.period || 'year',
        label: compensation.label?.trim() ?? job.compensation.label,
      };
    }

    if (skills !== undefined) {
      const parsed = Array.isArray(skills)
        ? skills.map((s) => String(s).trim()).filter(Boolean)
        : String(skills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      job.skills = [...new Set(parsed)];
    }

    if (responsibilities !== undefined) {
      job.responsibilities = Array.isArray(responsibilities)
        ? responsibilities.map((r) => String(r).trim()).filter(Boolean)
        : String(responsibilities)
            .split('\n')
            .map((r) => r.trim())
            .filter(Boolean);
    }

    await job.save();
    const populated = await job.populate('companyId', 'name logoUrl location verificationStatus');

    res.json({
      message: 'Job listing updated successfully.',
      job: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to delete this listing.' });
    }

    await Promise.all([
      Application.deleteMany({ jobId: job._id }),
      Report.deleteMany({ jobId: job._id }),
      job.deleteOne(),
    ]);

    res.json({ message: 'Job listing deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

export const reportJob = async (req, res, next) => {
  try {
    const { reason, details } = req.body;
    if (!reason) {
      return res.status(400).json({ message: 'Please select a reason for reporting.' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    const existingOpen = await Report.findOne({
      reporterId: req.user._id,
      jobId: job._id,
      status: 'open',
    });

    if (existingOpen) {
      return res.status(409).json({ message: 'You have already reported this listing.' });
    }

    const report = await Report.create({
      reporterId: req.user._id,
      jobId: job._id,
      reason,
      details: details?.trim() || '',
    });

    await upsertNotification({
      userId: req.user._id,
      title: 'Listing Report Submitted',
      message: `Your report for "${job.title}" has been received and will be reviewed by an administrator.`,
      type: 'moderation',
      relatedUrl: `/jobs/${job._id}`,
    });

    res.status(201).json({
      message: 'Report submitted successfully. Our team will review it shortly.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformStats = async (req, res, next) => {
  try {
    const [activeOpenings, verifiedCompanies, candidatesHired, distinctLocations] =
      await Promise.all([
        Job.countDocuments({ status: 'published' }),
        Company.countDocuments({ verificationStatus: 'verified' }),
        Application.countDocuments({ status: 'offered' }),
        Job.distinct('location', { status: 'published' }),
      ]);

    const normalizedCities = new Set(
      distinctLocations
        .map((loc) => String(loc || '').split(',')[0].trim().toLowerCase())
        .filter(Boolean)
    );

    res.json({
      stats: {
        activeOpenings,
        verifiedCompanies,
        candidatesHired,
        citiesCovered: normalizedCities.size,
      },
    });
  } catch (error) {
    next(error);
  }
};
