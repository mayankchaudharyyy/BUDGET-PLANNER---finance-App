const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    category: {
        type: String,
        required: true,
        enum: ['Food & Dining', 'Transportation', 'Entertainment', 'Shopping', 'Health', 'Bills & Utilities', 'Education', 'Travel', 'Other'],
    },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    note: { type: String, default: '' },
    currency: { type: String, default: 'USD' },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
