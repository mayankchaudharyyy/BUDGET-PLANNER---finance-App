const express = require('express');
const router = express.Router();
const { getSummary, getCategoryBreakdown, getTrends } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/summary', getSummary);
router.get('/category-breakdown', getCategoryBreakdown);
router.get('/trends', getTrends);

module.exports = router;
