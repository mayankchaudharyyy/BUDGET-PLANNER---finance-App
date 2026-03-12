const Expense = require('../models/Expense.model');
const Income = require('../models/Income.model');

// GET /api/analytics/summary?month=YYYY-MM
const getSummary = async (req, res, next) => {
    try {
        const month = req.query.month || new Date().toISOString().slice(0, 7);
        const userId = req.user._id;

        const [expenses, incomes] = await Promise.all([
            Expense.find({ userId, date: { $regex: `^${month}` } }),
            Income.find({ userId, date: { $regex: `^${month}` } }),
        ]);

        const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
        const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
        const balance = totalIncome - totalExpenses;
        const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : '0.0';

        res.json({ totalIncome, totalExpenses, balance, savingsRate: parseFloat(savingsRate), month });
    } catch (err) { next(err); }
};

// GET /api/analytics/category-breakdown?month=YYYY-MM
const getCategoryBreakdown = async (req, res, next) => {
    try {
        const month = req.query.month || new Date().toISOString().slice(0, 7);
        const expenses = await Expense.find({ userId: req.user._id, date: { $regex: `^${month}` } });

        const breakdown = {};
        expenses.forEach(e => {
            breakdown[e.category] = (breakdown[e.category] || 0) + e.amount;
        });

        const result = Object.entries(breakdown)
            .map(([category, amount]) => ({ category, amount }))
            .sort((a, b) => b.amount - a.amount);

        res.json({ breakdown: result, month });
    } catch (err) { next(err); }
};

// GET /api/analytics/trends  — last 6 months
const getTrends = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const months = [];
        const now = new Date();

        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });
            months.push({ key, label });
        }

        const trends = await Promise.all(
            months.map(async ({ key, label }) => {
                const [expenses, incomes] = await Promise.all([
                    Expense.find({ userId, date: { $regex: `^${key}` } }),
                    Income.find({ userId, date: { $regex: `^${key}` } }),
                ]);
                const expense = expenses.reduce((s, e) => s + e.amount, 0);
                const income = incomes.reduce((s, i) => s + i.amount, 0);
                return { month: label, key, income, expense, savings: income - expense };
            })
        );

        res.json({ trends });
    } catch (err) { next(err); }
};

module.exports = { getSummary, getCategoryBreakdown, getTrends };
