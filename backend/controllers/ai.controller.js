const groq = require('../config/groq');
const Expense = require('../models/Expense.model');
const Income = require('../models/Income.model');

const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

// Build context string from user's current month data
const buildFinanceContext = async (userId, symbol = '$') => {
    const month = new Date().toISOString().slice(0, 7);
    const [expenses, incomes] = await Promise.all([
        Expense.find({ userId, date: { $regex: `^${month}` } }),
        Income.find({ userId, date: { $regex: `^${month}` } }),
    ]);
    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const categoryMap = {};
    expenses.forEach(e => { categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount; });
    const categoryStr = Object.entries(categoryMap)
        .map(([c, a]) => `${c}: ${symbol}${a.toFixed(2)}`).join(', ');
    return `Current month: ${month}. Total income: ${symbol}${totalIncome.toFixed(2)}. Total expenses: ${symbol}${totalExpenses.toFixed(2)}. Balance: ${symbol}${(totalIncome - totalExpenses).toFixed(2)}. Spending by category: ${categoryStr || 'none yet'}.`;
};

// POST /api/ai/insights
const getInsights = async (req, res, next) => {
    try {
        const { currency = 'USD', symbol = '$' } = req.body;
        const context = await buildFinanceContext(req.user._id, symbol);
        const completion = await groq.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `You are a personal finance advisor AI. The user's currency is ${currency} (symbol: ${symbol}). Always use ${symbol} when showing amounts. Analyze the user's spending data and return 3-5 concise, actionable bullet-point insights. Focus on savings opportunities and spending patterns. Be specific with numbers.`,
                },
                { role: 'user', content: `Here is my financial data for this month: ${context}. Give me your top insights.` },
            ],
            temperature: 0.7,
            max_tokens: 500,
        });
        const insights = completion.choices[0].message.content;
        res.json({ insights });
    } catch (err) { next(err); }
};

// POST /api/ai/chat
const chat = async (req, res, next) => {
    try {
        const { messages, currency = 'USD', symbol = '$' } = req.body;
        if (!messages || !Array.isArray(messages))
            return res.status(400).json({ message: 'messages array is required' });

        const context = await buildFinanceContext(req.user._id, symbol);

        const completion = await groq.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `You are BudgetAI, a helpful and friendly personal finance assistant. The user's currency is ${currency} (symbol: ${symbol}). ALWAYS use ${symbol} when showing amounts - never use $ unless ${symbol} is $. You have access to the user's financial data: ${context}. Help them with budgeting, savings goals, expense tracking, and financial planning. Keep answers concise and practical.`,
                },
                ...messages,
            ],
            temperature: 0.7,
            max_tokens: 800,
        });
        const reply = completion.choices[0].message.content;
        res.json({ reply });
    } catch (err) { next(err); }
};

// POST /api/ai/receipt  — parse raw receipt text → structured expense
const parseReceipt = async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ message: 'Receipt text is required' });

        const completion = await groq.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: 'You are a receipt parser. Extract the total amount, merchant name, and best matching expense category from the given receipt text. Categories: Food & Dining, Transportation, Entertainment, Shopping, Health, Bills & Utilities, Education, Travel, Other. Return ONLY valid JSON with keys: amount (number), merchant (string), category (string), date (YYYY-MM-DD or empty string if not found).',
                },
                { role: 'user', content: `Parse this receipt:\n${text}` },
            ],
            temperature: 0.2,
            max_tokens: 200,
        });

        const raw = completion.choices[0].message.content;
        // Extract JSON from the response
        const match = raw.match(/\{[\s\S]*\}/);
        if (!match) return res.status(422).json({ message: 'Could not parse receipt', raw });
        const parsed = JSON.parse(match[0]);
        res.json({ parsed });
    } catch (err) { next(err); }
};

// POST /api/ai/forecast  — predict next month spending
const forecast = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const now = new Date();
        const months = [];
        for (let i = 3; i >= 1; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
        }

        const historicalData = await Promise.all(months.map(async (m) => {
            const expenses = await Expense.find({ userId, date: { $regex: `^${m}` } });
            const byCategory = {};
            expenses.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });
            return { month: m, total: expenses.reduce((s, e) => s + e.amount, 0), byCategory };
        }));

        const completion = await groq.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: 'You are a financial forecasting AI. Based on the last 3 months of spending data, predict next month\'s spending by category. Return ONLY a valid JSON object where keys are category names and values are predicted amounts (numbers).',
                },
                {
                    role: 'user',
                    content: `Historical data: ${JSON.stringify(historicalData)}. Predict next month spending.`,
                },
            ],
            temperature: 0.4,
            max_tokens: 400,
        });

        const raw = completion.choices[0].message.content;
        const match = raw.match(/\{[\s\S]*\}/);
        if (!match) return res.status(422).json({ message: 'Could not generate forecast', raw });
        const forecast = JSON.parse(match[0]);
        res.json({ forecast });
    } catch (err) { next(err); }
};

module.exports = { getInsights, chat, parseReceipt, forecast };
