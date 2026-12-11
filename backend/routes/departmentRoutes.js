const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const {
  getDepartmentsHandler,
  createDepartmentHandler,
  updateDepartmentHandler,
  deleteDepartmentHandler,
} = require('../controllers/departmentController');

const router = express.Router();
router.use(authenticate);

router.get('/', getDepartmentsHandler);
router.post('/', createDepartmentHandler);
router.put('/:id', updateDepartmentHandler);
router.delete('/:id', deleteDepartmentHandler);

module.exports = router;
