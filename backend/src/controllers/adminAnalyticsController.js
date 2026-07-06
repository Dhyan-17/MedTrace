const getStudentModel = require('../utils/getStudentModel');
const BookAccessLog = require('../models/BookAccessLog');
const Book = require('../models/Book');
const { VALID_DEGREES } = require('../../shared/constants/degrees');

function getDateRange(range, from, to) {
  if (from && to) {
    return { from: new Date(from), to: new Date(to) };
  }
  const days = range === 'monthly' ? 30 : 7;
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  return { from: fromDate, to: new Date() };
}

async function getOverviewForModel(Model, fromDate, toDate) {
  // Average attendance across all students of this degree
  const attendanceAgg = await Model.aggregate([
    { $match: { 'attendance.totalClasses': { $gt: 0 } } },
    {
      $group: {
        _id: null,
        avgPercent: {
          $avg: {
            $multiply: [
              { $divide: ['$attendance.attendedClasses', '$attendance.totalClasses'] },
              100,
            ],
          },
        },
      },
    },
  ]);
  const averageAttendancePercent = Math.round(attendanceAgg[0]?.avgPercent || 0);

  // Semester distribution
  const semDist = await Model.aggregate([
    { $group: { _id: '$currentSemester', count: { $sum: 1 } } },
    { $project: { semester: '$_id', count: 1, _id: 0 } },
    { $sort: { semester: 1 } },
  ]);

  // Exam pass rate from embedded attempts
  const examAgg = await Model.aggregate([
    { $unwind: '$examAttempts' },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        passed: { $sum: { $cond: ['$examAttempts.passed', 1, 0] } }
      }
    }
  ]);
  const examData = examAgg[0] || { total: 0, passed: 0 };
  const overallPassRate = examData.total > 0 ? Math.round((examData.passed / examData.total) * 100) : 0;

  // Top accessed books for this degree
  const collectionName = Model.collection.name;
  const topBooks = await BookAccessLog.aggregate([
    { $match: { accessedAt: { $gte: fromDate, $lte: toDate } } },
    {
      $lookup: {
        from: collectionName,
        localField: 'student',
        foreignField: '_id',
        as: 'studentDoc'
      }
    },
    { $unwind: '$studentDoc' },
    { $group: { _id: '$book', accessCountInRange: { $sum: 1 } } },
    { $sort: { accessCountInRange: -1 } },
    { $limit: 5 },
    { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
    { $unwind: '$book' },
    { $project: { bookId: '$_id', title: '$book.title', accessCountInRange: 1, _id: 0 } },
  ]);

  const studentCount = await Model.countDocuments({});

  return {
    averageAttendancePercent,
    semesterDistribution: semDist,
    examPassRate: { overall: overallPassRate, bySemester: [] },
    topAccessedBooks: topBooks,
    studentCount,
  };
}

async function getCombinedOverview(req, res, next) {
  try {
    const { range = 'weekly', from, to } = req.query;
    const { from: fromDate, to: toDate } = getDateRange(range, from, to);

    let totalAttended = 0;
    let totalClasses = 0;
    const semDistMap = {};
    let totalExamAttempts = 0;
    let totalPassedExams = 0;
    let totalStudents = 0;

    for (const degree of VALID_DEGREES) {
      const Model = getStudentModel(degree);
      
      const attendance = await Model.aggregate([
        { $match: { 'attendance.totalClasses': { $gt: 0 } } },
        {
          $group: {
            _id: null,
            totalAttended: { $sum: '$attendance.attendedClasses' },
            totalClasses: { $sum: '$attendance.totalClasses' }
          }
        }
      ]);
      if (attendance.length > 0) {
        totalAttended += attendance[0].totalAttended;
        totalClasses += attendance[0].totalClasses;
      }

      const semDist = await Model.aggregate([
        { $group: { _id: '$currentSemester', count: { $sum: 1 } } }
      ]);
      semDist.forEach(item => {
        semDistMap[item._id] = (semDistMap[item._id] || 0) + item.count;
      });

      const examAgg = await Model.aggregate([
        { $unwind: '$examAttempts' },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            passed: { $sum: { $cond: ['$examAttempts.passed', 1, 0] } }
          }
        }
      ]);
      if (examAgg.length > 0) {
        totalExamAttempts += examAgg[0].total;
        totalPassedExams += examAgg[0].passed;
      }

      totalStudents += await Model.countDocuments({});
    }

    const averageAttendancePercent = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0;
    const semesterDistribution = Object.entries(semDistMap).map(([sem, count]) => ({
      semester: parseInt(sem, 10),
      count
    })).sort((a, b) => a.semester - b.semester);

    const overallPassRate = totalExamAttempts > 0 ? Math.round((totalPassedExams / totalExamAttempts) * 100) : 0;

    const topBooks = await BookAccessLog.aggregate([
      { $match: { accessedAt: { $gte: fromDate, $lte: toDate } } },
      { $group: { _id: '$book', accessCountInRange: { $sum: 1 } } },
      { $sort: { accessCountInRange: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $project: { bookId: '$_id', title: '$book.title', accessCountInRange: 1, _id: 0 } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        averageAttendancePercent,
        semesterDistribution,
        examPassRate: { overall: overallPassRate, bySemester: [] },
        topAccessedBooks: topBooks,
        studentCount: totalStudents,
        range,
        from: fromDate,
        to: toDate,
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/analytics/overview (or /api/admin/:degree/analytics/overview)
 */
async function getOverview(req, res, next) {
  const degree = req.params.degree;
  if (degree) {
    try {
      const { range = 'weekly', from, to } = req.query;
      const { from: fromDate, to: toDate } = getDateRange(range, from, to);
      const Model = getStudentModel(degree);
      const data = await getOverviewForModel(Model, fromDate, toDate);
      return res.status(200).json({
        success: true,
        data: {
          ...data,
          range,
          from: fromDate,
          to: toDate,
        }
      });
    } catch (err) {
      next(err);
    }
  } else {
    return getCombinedOverview(req, res, next);
  }
}

module.exports = { getOverview };
