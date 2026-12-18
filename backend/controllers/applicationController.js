const mongoose = require('mongoose');
const Application = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeDate = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'INVALID_DATE' : parsed;
};

const pickApplicationFields = (body) => {
  const allowedFields = [
    'companyName',
    'jobRole',
    'location',
    'jobType',
    'salary',
    'applicationDate',
    'status',
    'interviewDate',
    'interviewTime',
    'interviewRounds',
    'description',
    'notes',
  ];

  const payload = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (payload.applicationDate !== undefined) {
    const normalized = normalizeDate(payload.applicationDate);
    if (normalized === 'INVALID_DATE') {
      throw new AppError('Invalid application date format', 400);
    }
    if (normalized !== null) {
      payload.applicationDate = normalized;
    } else {
      delete payload.applicationDate;
    }
  }

  if (payload.interviewDate !== undefined) {
    const normalized = normalizeDate(payload.interviewDate);
    if (normalized === 'INVALID_DATE') {
      throw new AppError('Invalid interview date format', 400);
    }
    payload.interviewDate = normalized;
  }

  if (Array.isArray(payload.interviewRounds)) {
    payload.interviewRounds = payload.interviewRounds.map((round) => {
      const normalizedRoundDate = round.date ? normalizeDate(round.date) : null;
      if (normalizedRoundDate === 'INVALID_DATE') {
        throw new AppError('Invalid interview round date format', 400);
      }
      return {
        ...(round._id && mongoose.Types.ObjectId.isValid(round._id) ? { _id: round._id } : {}),
        roundName: round.roundName ? String(round.roundName).trim() : '',
        date: normalizedRoundDate,
        time: round.time ? String(round.time).trim() : '',
        mode: round.mode || 'Online',
        status: round.status || 'Scheduled',
        notes: round.notes ? String(round.notes).trim() : '',
      };
    });
  }

  return payload;
};

const findOwnedApplication = async (id, userId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid application ID format', 400);
  }

  const application = await Application.findById(id);
  if (!application) {
    throw new AppError('Job application not found', 404);
  }

  if (application.userId.toString() !== userId.toString()) {
    throw new AppError('You are not authorized to access this application', 403);
  }

  return application;
};

// @desc    Create a new job application
// @route   POST /api/applications
// @access  Private
const createApplication = asyncHandler(async (req, res, next) => {
  const payload = pickApplicationFields(req.body);

  if (!payload.companyName || !String(payload.companyName).trim()) {
    return next(new AppError('Company name is required', 400));
  }
  if (!payload.jobRole || !String(payload.jobRole).trim()) {
    return next(new AppError('Job role is required', 400));
  }

  const application = await Application.create({
    ...payload,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Application added successfully',
    application,
  });
});

// @desc    Get all applications for authenticated user with search, filter, sort
// @route   GET /api/applications
// @access  Private
const getApplications = asyncHandler(async (req, res) => {
  const { search, status, jobType, sort = 'newest' } = req.query;

  const query = { userId: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (jobType && jobType !== 'All') {
    query.jobType = jobType;
  }

  if (search && String(search).trim()) {
    const safePattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    query.$or = [{ companyName: safePattern }, { jobRole: safePattern }];
  }

  let sortOption = { applicationDate: -1, createdAt: -1 };
  if (sort === 'oldest') {
    sortOption = { applicationDate: 1, createdAt: 1 };
  } else if (sort === 'interview') {
    sortOption = { interviewDate: 1, applicationDate: -1 };
  } else if (sort === 'company') {
    sortOption = { companyName: 1 };
  }

  const applications = await Application.find(query).sort(sortOption);

  res.status(200).json({
    success: true,
    count: applications.length,
    applications,
  });
});

// @desc    Get single job application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    application,
  });
});

// @desc    Update job application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  const payload = pickApplicationFields(req.body);

  Object.assign(application, payload);
  const updatedApplication = await application.save();

  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    application: updatedApplication,
  });
});

// @desc    Delete job application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findOwnedApplication(req.params.id, req.user._id);
  await application.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
