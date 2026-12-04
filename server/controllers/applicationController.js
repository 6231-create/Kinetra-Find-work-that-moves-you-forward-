import Application from '../models/Application.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Job from '../models/Job.js';
import { upsertNotification } from '../utils/notificationHelper.js';

const STATUS_LABELS = {
  applied: 'Application Received',
  shortlisted: 'Shortlisted',
  interview: 'Interview Scheduled',
  offered: 'Offer Extended',
  rejected: 'Not Selected',
  withdrawn: 'Withdrawn',
};

export const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { coverLetter = '' } = req.body;

    const job = await Job.findById(jobId).populate('companyId', 'name logoUrl location verificationStatus');
    if (!job || job.status !== 'published') {
      return res.status(404).json({ message: 'This job opening is no longer accepting applications.' });
    }

    if (job.deadline && new Date(job.deadline) < new Date()) {
      return res.status(400).json({ message: 'The application deadline for this role has passed.' });
    }

    const existing = await Application.findOne({
      jobId: job._id,
      candidateId: req.user._id,
    });

    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this opening.' });
    }

    const profile = await CandidateProfile.findOne({ userId: req.user._id });
    let resumeSnapshot = null;

    if (req.file) {
      resumeSnapshot = {
        url: `/uploads/resumes/${req.file.filename}`,
        originalName: req.file.originalname,
      };
      if (profile && !profile.resumeUrl) {
        profile.resumeUrl = resumeSnapshot.url;
        profile.resumeOriginalName = resumeSnapshot.originalName;
        await profile.save();
      }
    } else if (profile?.resumeUrl) {
      resumeSnapshot = {
        url: profile.resumeUrl,
        originalName: profile.resumeOriginalName || 'resume.pdf',
      };
    }

    if (!resumeSnapshot) {
      return res.status(400).json({
        message: 'Please upload a PDF resume in your profile or attach one with your application.',
      });
    }

    const application = await Application.create({
      jobId: job._id,
      candidateId: req.user._id,
      resumeSnapshot,
      coverLetter: coverLetter.trim(),
      status: 'applied',
    });

    await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

    const companyName = job.companyId?.name || 'the employer';

    await Promise.all([
      upsertNotification({
        userId: job.postedBy,
        title: 'New Application Received',
        message: `${req.user.name} applied for "${job.title}".`,
        type: 'new_application',
        relatedUrl: `/employer/jobs/${job._id}/applicants`,
      }),
      upsertNotification({
        userId: req.user._id,
        title: 'Application Submitted',
        message: `Your application for "${job.title}" at ${companyName} is now in the Applied stage.`,
        type: 'application_status',
        relatedUrl: '/candidate/dashboard',
      }),
    ]);

    const populatedApplication = await Application.findById(application._id).populate({
      path: 'jobId',
      select: 'title type workMode location compensation deadline status companyId',
      populate: {
        path: 'companyId',
        select: 'name logoUrl location verificationStatus',
      },
    });

    res.status(201).json({
      message: `Application submitted to ${companyName}!`,
      application: populatedApplication || application,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate({
        path: 'jobId',
        select: 'title type workMode location compensation deadline status companyId',
        populate: {
          path: 'companyId',
          select: 'name logoUrl location verificationStatus',
        },
      })
      .sort({ appliedAt: -1 });

    res.json({ applications });
  } catch (error) {
    next(error);
  }
};

export const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (String(application.candidateId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only withdraw your own applications.' });
    }

    if (['withdrawn', 'rejected', 'offered'].includes(application.status)) {
      return res.status(400).json({
        message: `Cannot withdraw an application that is already ${application.status}.`,
      });
    }

    application.status = 'withdrawn';
    await application.save();

    res.json({
      message: 'Application withdrawn.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

export const getEmployerApplications = async (req, res, next) => {
  try {
    const { jobId = '', status = '' } = req.query;

    const employerJobs = await Job.find({ postedBy: req.user._id }).select('_id title');
    const employerJobIds = employerJobs.map((j) => String(j._id));

    if (jobId && !employerJobIds.includes(String(jobId))) {
      return res.status(403).json({ message: 'You do not have access to applicants for this job.' });
    }

    const filter = {
      jobId: jobId ? jobId : { $in: employerJobIds },
    };
    if (status) {
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate('jobId', 'title type workMode location status')
      .populate('candidateId', 'name email createdAt')
      .sort({ appliedAt: -1 });

    const candidateUserIds = applications
      .map((a) => a.candidateId?._id)
      .filter(Boolean);

    const profiles = await CandidateProfile.find({ userId: { $in: candidateUserIds } });
    const profileMap = new Map(profiles.map((p) => [String(p.userId), p]));

    const enriched = applications.map((app) => ({
      ...app.toObject(),
      candidateProfile: app.candidateId
        ? profileMap.get(String(app.candidateId._id)) || null
        : null,
    }));

    res.json({ applications: enriched, jobs: employerJobs });
  } catch (error) {
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, recruiterNotes, interviewDate } = req.body;
    const allowedStatuses = ['applied', 'shortlisted', 'interview', 'offered', 'rejected'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status value.' });
    }

    const application = await Application.findById(req.params.id).populate({
      path: 'jobId',
      select: 'title postedBy companyId',
      populate: { path: 'companyId', select: 'name' },
    });
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (!application.jobId || String(application.jobId.postedBy) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to manage this application.' });
    }

    const previousStatus = application.status;
    if (status) application.status = status;
    if (recruiterNotes !== undefined) application.recruiterNotes = recruiterNotes.trim();
    if (interviewDate !== undefined) {
      application.interviewDate = interviewDate ? new Date(interviewDate) : null;
    }

    await application.save();

    if (status && status !== previousStatus) {
      const companyName = application.jobId.companyId?.name;
      await upsertNotification({
        userId: application.candidateId,
        title: `Application ${STATUS_LABELS[status] || status}`,
        message: `Your application for "${application.jobId.title}"${
          companyName ? ` at ${companyName}` : ''
        } has been updated to: ${STATUS_LABELS[status] || status}.`,
        type: 'application_status',
        relatedUrl: '/candidate/applications',
      });
    }

    res.json({
      message: 'Applicant status updated successfully.',
      application,
    });
  } catch (error) {
    next(error);
  }
};
