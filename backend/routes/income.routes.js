const express = require('express');
const router = express.Router();
const { getIncomes, createIncome, deleteIncome } = require('../controllers/income.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/', getIncomes);
router.post('/', createIncome);
router.delete('/:id', deleteIncome);

module.exports = router;
