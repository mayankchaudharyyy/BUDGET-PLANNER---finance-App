const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    source: { type: String, required: true, trim: true },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    note: { type: String, default: '' },
    currency: { type: String, default: 'USD' },
}, { timestamps: true });

module.exports = mongoose.model('Income', incomeSchema);
