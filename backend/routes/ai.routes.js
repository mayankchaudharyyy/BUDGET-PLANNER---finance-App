const express = require('express');
const router = express.Router();
const { getInsights, chat, parseReceipt, forecast } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.post('/insights', getInsights);
router.post('/chat', chat);
router.post('/receipt', parseReceipt);
router.post('/forecast', forecast);

module.exports = router;
