const Expense = require('../models/Expense.model');

// GET /api/expenses?month=YYYY-MM
const getExpenses = async (req, res, next) => {
    try {
        const { month } = req.query;
        const filter = { userId: req.user._id };
        if (month) filter.date = { $regex: `^${month}` };
        const expenses = await Expense.find(filter).sort({ date: -1 });
        res.json({ expenses });
    } catch (err) { next(err); }
};

// POST /api/expenses
const createExpense = async (req, res, next) => {
    try {
        const { amount, category, date, note, currency } = req.body;
        if (!amount || !category || !date)
            return res.status(400).json({ message: 'Amount, category and date are required' });
        const expense = await Expense.create({ userId: req.user._id, amount, category, date, note, currency });
        res.status(201).json({ expense });
    } catch (err) { next(err); }
};

// PATCH /api/expenses/:id
const updateExpense = async (req, res, next) => {
    try {
        const expense = await Expense.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );
        if (!expense) return res.status(404).json({ message: 'Expense not found' });
        res.json({ expense });
    } catch (err) { next(err); }
};

// DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
    try {
        const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!expense) return res.status(404).json({ message: 'Expense not found' });
        res.json({ message: 'Expense deleted' });
    } catch (err) { next(err); }
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense };
