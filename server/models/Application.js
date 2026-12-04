import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resumeSnapshot: {
      url: { type: String, required: [true, 'Resume is required to apply'] },
      originalName: { type: String, default: 'resume.pdf' },
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: 2500,
      default: '',
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'],
      default: 'applied',
    },
    recruiterNotes: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate applications for the same job by the same candidate
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
