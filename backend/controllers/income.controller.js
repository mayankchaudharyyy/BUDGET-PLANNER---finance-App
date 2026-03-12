const Income = require('../models/Income.model');

// GET /api/income?month=YYYY-MM
const getIncomes = async (req, res, next) => {
    try {
        const { month } = req.query;
        const filter = { userId: req.user._id };
        if (month) filter.date = { $regex: `^${month}` };
        const incomes = await Income.find(filter).sort({ date: -1 });
        res.json({ incomes });
    } catch (err) { next(err); }
};

// POST /api/income
const createIncome = async (req, res, next) => {
    try {
        const { amount, source, date, note, currency } = req.body;
        if (!amount || !source || !date)
            return res.status(400).json({ message: 'Amount, source and date are required' });
        const income = await Income.create({ userId: req.user._id, amount, source, date, note, currency });
        res.status(201).json({ income });
    } catch (err) { next(err); }
};

// DELETE /api/income/:id
const deleteIncome = async (req, res, next) => {
    try {
        const income = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!income) return res.status(404).json({ message: 'Income not found' });
        res.json({ message: 'Income deleted' });
    } catch (err) { next(err); }
};

module.exports = { getIncomes, createIncome, deleteIncome };
