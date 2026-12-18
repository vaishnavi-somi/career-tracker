const Application = require('../models/Application');
const { APPLICATION_STATUSES, JOB_TYPES } = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get dashboard statistics, charts data, recent applications & upcoming interviews
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [statusAgg, jobTypeAgg, recentApplications, upcomingInterviews, interviewCountByDate] =
    await Promise.all([
      Application.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { userId } },
        { $group: { _id: '$jobType', count: { $sum: 1 } } },
      ]),
      Application.find({ userId })
        .sort({ applicationDate: -1, createdAt: -1 })
        .limit(5),
      Application.find({
        userId,
        interviewDate: { $gte: startOfToday },
        status: { $ne: 'Rejected' },
      })
        .sort({ interviewDate: 1 })
        .limit(6),
      Application.countDocuments({
        userId,
        status: { $ne: 'Rejected' },
        $or: [{ status: 'Interview' }, { interviewDate: { $gte: startOfToday } }],
      }),
    ]);

  const statusMap = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  let totalApplications = 0;
  for (const item of statusAgg) {
    if (Object.prototype.hasOwnProperty.call(statusMap, item._id)) {
      statusMap[item._id] = item.count;
    }
    totalApplications += item.count;
  }

  const jobTypeMap = JOB_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {});

  for (const item of jobTypeAgg) {
    if (Object.prototype.hasOwnProperty.call(jobTypeMap, item._id)) {
      jobTypeMap[item._id] = item.count;
    }
  }

  res.status(200).json({
    success: true,
    stats: {
      totalApplications,
      appliedCount: statusMap.Applied,
      assessmentCount: statusMap.Assessment,
      interviewCount: statusMap.Interview,
      interviewsScheduled: interviewCountByDate,
      selectedCount: statusMap.Selected,
      rejectedCount: statusMap.Rejected,
    },
    statusBreakdown: APPLICATION_STATUSES.map((status) => ({
      status,
      count: statusMap[status],
    })),
    jobTypeBreakdown: JOB_TYPES.map((jobType) => ({
      jobType,
      count: jobTypeMap[jobType],
    })),
    recentApplications,
    upcomingInterviews,
  });
});

module.exports = { getDashboardStats };
