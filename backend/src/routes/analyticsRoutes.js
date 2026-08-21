const express = require('express');
const router = express.Router();
const { getSummary, getDailyCompletions } = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/summary', getSummary);
router.get('/daily', getDailyCompletions);

module.exports = router;
