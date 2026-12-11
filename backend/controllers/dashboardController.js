const studentService = require('../services/studentService');
const departmentService = require('../services/departmentService');
const activityService = require('../services/activityService');
const { sendSuccess } = require('../utils/response');

async function getDashboardStatsHandler(req, res, next) {
  try {
    const { uid, role } = req.user;
    const [studentResult, departments, recentActivity] = await Promise.all([
      studentService.listStudents({ uid, role, limit: 1000 }),
      departmentService.listDepartments({ uid, role }),
      activityService.getRecentActivity({ uid, role, limit: 10 }),
    ]);

    const students = studentResult.students;
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.status === 'Active').length;
    const inactiveStudents = students.filter((s) => s.status === 'Inactive').length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const newRegistrations = students.filter(
      (s) => new Date(s.createdAt) >= thirtyDaysAgo
    ).length;

    const departmentCountsMap = {};
    students.forEach((s) => {
      const dept = s.department || 'Unassigned';
      departmentCountsMap[dept] = (departmentCountsMap[dept] || 0) + 1;
    });

    const departmentBreakdown = Object.entries(departmentCountsMap).map(
      ([department, count]) => ({ department, count })
    );

    return sendSuccess(res, 200, 'Dashboard statistics retrieved successfully', {
      totalStudents,
      activeStudents,
      inactiveStudents,
      newRegistrations,
      totalDepartments: departments.length,
      departmentBreakdown,
      recentStudents: students.slice(0, 5),
      recentActivity,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStatsHandler,
};
