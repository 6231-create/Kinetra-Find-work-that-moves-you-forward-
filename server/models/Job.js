import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    type: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship', 'Contract'],
      required: true,
      default: 'Full-Time',
    },
    workMode: {
      type: String,
      enum: ['On-Site', 'Remote', 'Hybrid'],
      required: true,
      default: 'On-Site',
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    compensation: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      period: {
        type: String,
        enum: ['month', 'year'],
        default: 'year',
      },
      label: { type: String, trim: true, default: '' },
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['Fresher / Entry', '0-2 Years', '2-5 Years', '5+ Years'],
      default: 'Fresher / Entry',
    },
    eligibility: {
      type: String,
      trim: true,
      default: '',
    },
    openings: {
      type: Number,
      min: 1,
      default: 1,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'removed'],
      default: 'published',
    },
    applicantsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', location: 'text', skills: 'text' });

const Job = mongoose.model('Job', jobSchema);
export default Job;
