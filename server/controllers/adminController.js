import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Report from '../models/Report.js';
import { upsertNotification } from '../utils/notificationHelper.js';

export const getAdminOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      candidatesCount,
      employersCount,
      totalCompanies,
      pendingCompanies,
      totalJobs,
      publishedJobs,
      totalApplications,
      openReports,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'candidate' }),
      User.countDocuments({ role: 'employer' }),
      Company.countDocuments(),
      Company.countDocuments({ verificationStatus: 'pending' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'published' }),
      Application.countDocuments(),
      Report.countDocuments({ status: 'open' }),
    ]);

    res.json({
      stats: {
        totalUsers,
        candidatesCount,
        employersCount,
        totalCompanies,
        pendingCompanies,
        totalJobs,
        publishedJobs,
        totalApplications,
        openReports,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role = '', search = '' } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
    }

    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
    await user.save();

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCompanies = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = status ? { verificationStatus: status } : {};

    const companies = await Company.find(filter)
      .populate('ownerId', 'name email isActive')
      .sort({ createdAt: -1 });

    res.json({ companies });
  } catch (error) {
    next(error);
  }
};

export const verifyCompany = async (req, res, next) => {
  try {
    const { verificationStatus, verificationNote = '' } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Invalid verification status.' });
    }

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { verificationStatus, verificationNote: verificationNote.trim() },
      { new: true }
    ).populate('ownerId', 'name email');

    if (!company) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    await upsertNotification({
      userId: company.ownerId._id,
      title: `Company Verification: ${verificationStatus.toUpperCase()}`,
      message:
        verificationStatus === 'verified'
          ? `Congratulations! "${company.name}" has been verified by the platform admin.`
          : `Your company "${company.name}" verification status was updated to ${verificationStatus}.${
              verificationNote ? ` Note: ${verificationNote}` : ''
            }`,
      type: 'company_verification',
      relatedUrl: '/employer/company',
    });

    res.json({
      message: `Company status updated to ${verificationStatus}.`,
      company,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllReports = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = status ? { status } : {};

    const reports = await Report.find(filter)
      .populate('reporterId', 'name email')
      .populate({
        path: 'jobId',
        select: 'title status location companyId postedBy',
        populate: { path: 'companyId', select: 'name' },
      })
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (error) {
    next(error);
  }
};

export const resolveReport = async (req, res, next) => {
  try {
    const { status, adminNote = '', removeJob = false } = req.body;
    if (!['resolved', 'dismissed', 'open'].includes(status)) {
      return res.status(400).json({ message: 'Invalid report status.' });
    }

    const report = await Report.findById(req.params.id).populate('jobId');
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    report.status = status;
    report.adminNote = adminNote.trim();
    await report.save();

    if (removeJob && report.jobId) {
      await Job.findByIdAndUpdate(report.jobId._id, { status: 'removed' });
      await Notification.create({
        userId: report.jobId.postedBy,
        title: 'Job Listing Removed by Moderation',
        message: `Your listing "${report.jobId.title}" was removed following a moderation review.${
          adminNote ? ` Reason: ${adminNote}` : ''
        }`,
        type: 'moderation',
        relatedUrl: '/employer/dashboard',
      });
    }

    res.json({
      message: 'Report updated successfully.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate('companyId', 'name verificationStatus')
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (error) {
    next(error);
  }
};
