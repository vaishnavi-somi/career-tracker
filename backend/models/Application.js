const mongoose = require('mongoose');

const JOB_TYPES = ['Full-time', 'Internship', 'Remote'];
const APPLICATION_STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];
const INTERVIEW_MODES = ['Online', 'Onsite', 'Phone'];
const ROUND_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

const interviewRoundSchema = new mongoose.Schema(
  {
    roundName: {
      type: String,
      required: [true, 'Interview round name is required'],
      trim: true,
      maxlength: [100, 'Round name cannot exceed 100 characters'],
    },
    date: {
      type: Date,
      default: null,
    },
    time: {
      type: String,
      trim: true,
      maxlength: [20, 'Time cannot exceed 20 characters'],
      default: '',
    },
    mode: {
      type: String,
      enum: {
        values: INTERVIEW_MODES,
        message: 'Interview mode must be Online, Onsite, or Phone',
      },
      default: 'Online',
    },
    status: {
      type: String,
      enum: {
        values: ROUND_STATUSES,
        message: 'Round status must be Scheduled, Completed, or Cancelled',
      },
      default: 'Scheduled',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Round notes cannot exceed 1000 characters'],
      default: '',
    },
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required'],
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Full-time, Internship, or Remote',
      },
      default: 'Full-time',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [80, 'Salary cannot exceed 80 characters'],
      default: '',
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      required: [true, 'Application status is required'],
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Applied, Assessment, Interview, Selected, or Rejected',
      },
      default: 'Applied',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewTime: {
      type: String,
      trim: true,
      maxlength: [20, 'Interview time cannot exceed 20 characters'],
      default: '',
    },
    interviewRounds: {
      type: [interviewRoundSchema],
      default: [],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, interviewDate: 1 });

applicationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
module.exports.INTERVIEW_MODES = INTERVIEW_MODES;
module.exports.ROUND_STATUSES = ROUND_STATUSES;
