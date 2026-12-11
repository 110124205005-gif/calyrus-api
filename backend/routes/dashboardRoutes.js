const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const { getDashboardStatsHandler } = require('../controllers/dashboardController');

const router = express.Router();
router.use(authenticate);

router.get('/stats', getDashboardStatsHandler);

module.exports = router;
