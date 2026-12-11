const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const {
  createStudentHandler,
  getAllStudentsHandler,
  getStudentByIdHandler,
  updateStudentHandler,
  deleteStudentHandler,
} = require('../controllers/studentController');

const router = express.Router();

// Protect all student routes with Firebase ID Token verification
router.use(authenticate);

router.post('/', createStudentHandler);
router.get('/', getAllStudentsHandler);
router.get('/:id', getStudentByIdHandler);
router.put('/:id', updateStudentHandler);
router.delete('/:id', deleteStudentHandler);

module.exports = router;
