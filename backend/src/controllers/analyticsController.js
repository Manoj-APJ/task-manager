const mongoose = require('mongoose');
const Task = require('../models/Task');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc    Get summary metrics via Mongo Aggregation pipeline
// @route   GET /api/tasks/analytics/summary
const getSummary = asyncHandler(async (req, res, next) => {
  const userId = new mongoose.Types.ObjectId(req.userId);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [result] = await Task.aggregate([
    { $match: { userId } },
    {
      $facet: {
        total: [{ $count: 'count' }],
        completed: [
          { $match: { status: 'Done' } },
          { $count: 'count' }
        ],
        pending: [
          { $match: { status: { $ne: 'Done' } } },
          { $count: 'count' }
        ],
        pendingToday: [
          {
            $match: {
              status: { $ne: 'Done' },
              dueDate: { $gte: startOfToday, $lte: endOfToday }
            }
          },
          { $count: 'count' }
        ]
      }
    }
  ]);

  const total = result.total[0]?.count || 0;
  const completed = result.completed[0]?.count || 0;
  const pending = result.pending[0]?.count || 0;
  const pendingToday = result.pendingToday[0]?.count || 0;
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  res.status(200).json({
    total,
    completed,
    pending,
    completionPercentage,
    pendingToday
  });
});

// @desc    Get daily completion count for last N days via aggregation
// @route   GET /api/tasks/analytics/daily
const getDailyCompletions = asyncHandler(async (req, res, next) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const days = Math.min(30, Math.max(1, parseInt(req.query.days, 10) || 7));

  // Compute cutoff start date N days ago at 00:00:00
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - (days - 1));
  startDate.setHours(0, 0, 0, 0);

  const rawStats = await Task.aggregate([
    {
      $match: {
        userId,
        status: 'Done',
        completedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$completedAt' }
        },
        completedCount: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const countMap = {};
  rawStats.forEach(item => {
    countMap[item._id] = item.completedCount;
  });

  // Construct complete continuous date array for the requested N days
  const dailyData = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    dailyData.push({
      date: dateStr,
      completedCount: countMap[dateStr] || 0
    });
  }

  res.status(200).json(dailyData);
});

module.exports = {
  getSummary,
  getDailyCompletions
};
