const mongoose = require('mongoose');

const budgetGoalSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
        type: String,
        required: true,
        enum: ['Food & Dining', 'Transportation', 'Entertainment', 'Shopping', 'Health', 'Bills & Utilities', 'Education', 'Travel', 'Other'],
    },
    limit: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
}, { timestamps: true });

module.exports = mongoose.model('BudgetGoal', budgetGoalSchema);
