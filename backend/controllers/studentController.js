const studentService = require('../services/studentService');
const { sendSuccess } = require('../utils/response');

async function createStudentHandler(req, res, next) {
  try {
    const created = await studentService.createStudent({
      payload: req.body,
      uid: req.user.uid,
    });
    return sendSuccess(res, 201, 'Student created successfully', created);
  } catch (err) {
    return next(err);
  }
}

async function getAllStudentsHandler(req, res, next) {
  try {
    const { search, department, year, status, page, limit } = req.query;
    const result = await studentService.listStudents({
      uid: req.user.uid,
      role: req.user.role,
      search,
      department,
      year,
      status,
      page,
      limit,
    });
    return sendSuccess(
      res,
      200,
      result.students.length === 0
        ? 'No student records found'
        : 'Students retrieved successfully',
      result.students,
      result.meta
    );
  } catch (err) {
    return next(err);
  }
}

async function getStudentByIdHandler(req, res, next) {
  try {
    const student = await studentService.getStudentById({
      id: req.params.id,
      uid: req.user.uid,
      role: req.user.role,
    });
    return sendSuccess(res, 200, 'Student retrieved successfully', student);
  } catch (err) {
    return next(err);
  }
}

async function updateStudentHandler(req, res, next) {
  try {
    const updated = await studentService.updateStudent({
      id: req.params.id,
      payload: req.body,
      uid: req.user.uid,
      role: req.user.role,
    });
    return sendSuccess(res, 200, 'Student updated successfully', updated);
  } catch (err) {
    return next(err);
  }
}

async function deleteStudentHandler(req, res, next) {
  try {
    const deleted = await studentService.deleteStudent({
      id: req.params.id,
      uid: req.user.uid,
      role: req.user.role,
    });
    return sendSuccess(res, 200, 'Student deleted successfully', deleted);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createStudentHandler,
  getAllStudentsHandler,
  getStudentByIdHandler,
  updateStudentHandler,
  deleteStudentHandler,
};
