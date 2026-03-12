const BudgetGoal = require('../models/BudgetGoal.model');

// GET /api/goals
const getGoals = async (req, res, next) => {
    try {
        const goals = await BudgetGoal.find({ userId: req.user._id });
        res.json({ goals });
    } catch (err) { next(err); }
};

// POST /api/goals
const createGoal = async (req, res, next) => {
    try {
        const { category, limit, currency } = req.body;
        if (!category || limit === undefined)
            return res.status(400).json({ message: 'Category and limit are required' });
        // Prevent duplicate category per user
        const existing = await BudgetGoal.findOne({ userId: req.user._id, category });
        if (existing) return res.status(409).json({ message: 'Goal for this category already exists' });
        const goal = await BudgetGoal.create({ userId: req.user._id, category, limit, currency });
        res.status(201).json({ goal });
    } catch (err) { next(err); }
};

// PATCH /api/goals/:id
const updateGoal = async (req, res, next) => {
    try {
        const goal = await BudgetGoal.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );
        if (!goal) return res.status(404).json({ message: 'Goal not found' });
        res.json({ goal });
    } catch (err) { next(err); }
};

// DELETE /api/goals/:id
const deleteGoal = async (req, res, next) => {
    try {
        const goal = await BudgetGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!goal) return res.status(404).json({ message: 'Goal not found' });
        res.json({ message: 'Goal deleted' });
    } catch (err) { next(err); }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal };
