const departmentService = require('../services/departmentService');
const { sendSuccess } = require('../utils/response');

async function getDepartmentsHandler(req, res, next) {
  try {
    const departments = await departmentService.listDepartments({
      uid: req.user.uid,
      role: req.user.role,
    });
    return sendSuccess(
      res,
      200,
      departments.length === 0
        ? 'No departments found'
        : 'Departments retrieved successfully',
      departments
    );
  } catch (err) {
    return next(err);
  }
}

async function createDepartmentHandler(req, res, next) {
  try {
    const created = await departmentService.createDepartment({
      payload: req.body,
      uid: req.user.uid,
    });
    return sendSuccess(res, 201, 'Department created successfully', created);
  } catch (err) {
    return next(err);
  }
}

async function updateDepartmentHandler(req, res, next) {
  try {
    const updated = await departmentService.updateDepartment({
      id: req.params.id,
      payload: req.body,
      uid: req.user.uid,
      role: req.user.role,
    });
    return sendSuccess(res, 200, 'Department updated successfully', updated);
  } catch (err) {
    return next(err);
  }
}

async function deleteDepartmentHandler(req, res, next) {
  try {
    const deleted = await departmentService.deleteDepartment({
      id: req.params.id,
      uid: req.user.uid,
      role: req.user.role,
    });
    return sendSuccess(res, 200, 'Department deleted successfully', deleted);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDepartmentsHandler,
  createDepartmentHandler,
  updateDepartmentHandler,
  deleteDepartmentHandler,
};
