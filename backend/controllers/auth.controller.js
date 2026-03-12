const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Expense = require('../models/Expense.model');
const Income = require('../models/Income.model');
const BudgetGoal = require('../models/BudgetGoal.model');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const signToken = (id) =>
    jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

// POST /api/auth/register
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password)
            return res.status(400).json({ message: 'Name, email and password are required' });

        const existing = await User.findOne({ email });
        if (existing) return res.status(409).json({ message: 'Email already in use' });

        const user = await User.create({ name, email, password });
        const token = signToken(user._id);
        res.status(201).json({ token, user });
    } catch (err) { next(err); }
};

// POST /api/auth/login
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ message: 'Email and password are required' });

        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password)))
            return res.status(401).json({ message: 'Invalid email or password' });

        const token = signToken(user._id);
        res.json({ token, user });
    } catch (err) { next(err); }
};

// GET /api/auth/me
const getMe = async (req, res) => {
    res.json({ user: req.user });
};

// PATCH /api/auth/me
const updateMe = async (req, res, next) => {
    try {
        const allowed = ['name', 'phone', 'location', 'occupation', 'currency', 'theme'];
        const updates = {};
        allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

        const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
        res.json({ user });
    } catch (err) { next(err); }
};

// PATCH /api/auth/me/password
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);
        if (!(await user.comparePassword(currentPassword)))
            return res.status(400).json({ message: 'Current password is incorrect' });
        user.password = newPassword;
        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (err) { next(err); }
};

// DELETE /api/auth/me
const deleteMe = async (req, res, next) => {
    try {
        const userId = req.user._id;
        // Delete user and all associated data in parallel
        await Promise.all([
            User.findByIdAndDelete(userId),
            Expense.deleteMany({ userId }),
            Income.deleteMany({ userId }),
            BudgetGoal.deleteMany({ userId }),
        ]);
        res.json({ message: 'Account deleted successfully' });
    } catch (err) { next(err); }
};

module.exports = { register, login, getMe, updateMe, changePassword, deleteMe };
