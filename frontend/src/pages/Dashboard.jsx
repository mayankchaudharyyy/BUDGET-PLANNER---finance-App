import { useState } from 'react';
import { motion } from 'framer-motion';
import { useBudget } from '@/contexts/BudgetContext';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/types/budget';
import { TrendingUp, TrendingDown, Wallet, CreditCard, PiggyBank, Sparkles, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { formatAmount, totalIncome, totalExpenses, balance, categorySpending, expenses } = useBudget();
    const navigate = useNavigate();
    const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : '0';

    const pieData = Object.entries(categorySpending).map(([name, value]) => ({
        name, value, color: CATEGORY_COLORS[name] || '#888',
    }));

    const recentExpenses = expenses.slice(0, 5);

    // Build pool of all possible insights from real data
    const buildInsightPool = () => {
        const pool = [];
        const sorted = Object.entries(categorySpending).sort((a, b) => b[1] - a[1]);
        const [topCat, topAmt] = sorted[0] || [];
        const numExpenses = expenses.length;
        const avgExpense = numExpenses > 0 ? totalExpenses / numExpenses : 0;
        const now = new Date();
        const dayOfMonth = now.getDate();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const projectedSpend = dayOfMonth > 0 ? (totalExpenses / dayOfMonth) * daysInMonth : 0;
        const numCategories = sorted.length;

        if (topCat) pool.push(`Your top spending is **${topCat}** at ${formatAmount(topAmt)} — ${totalExpenses > 0 ? Math.round((topAmt / totalExpenses) * 100) : 0}% of total expenses.`);
        if (balance > 0) pool.push(`You're saving **${savingsRate}%** of your income this month. Keep it up!`);
        if (balance < 0) pool.push(`You're overspending by **${formatAmount(Math.abs(balance))}**. Try cutting back on ${topCat || 'expenses'}.`);
        if (balance === 0 && totalIncome > 0) pool.push(`Income and expenses are perfectly balanced — consider saving some!`);
        if (topCat && topAmt > 0) pool.push(`Cutting **${topCat}** by 10% would save **${formatAmount(topAmt * 0.1)}** this month.`);
        if (sorted.length >= 2) pool.push(`2nd biggest expense is **${sorted[1][0]}** at ${formatAmount(sorted[1][1])}.`);
        if (projectedSpend > 0) pool.push(`At your current pace, you'll spend **${formatAmount(projectedSpend)}** by end of month.`);
        if (numExpenses > 0) pool.push(`You've logged **${numExpenses} expense${numExpenses > 1 ? 's' : ''}** with an average of **${formatAmount(avgExpense)}** each.`);
        if (numCategories >= 3) pool.push(`Spending spans **${numCategories} categories** — great for budget awareness.`);
        if (totalIncome === 0) pool.push(`No income recorded yet. Add income sources to track your savings rate.`);
        if (totalExpenses === 0) pool.push(`No expenses recorded yet — add expenses to see insights.`);

        const generics = [
            `The 50/30/20 rule: 50% needs, 30% wants, 20% savings. Your savings rate is **${savingsRate}%**.`,
            `Building a 3–6 month emergency fund is a key financial milestone.`,
            `Review your subscriptions monthly — recurring charges can add up fast.`,
        ];
        while (pool.length < 3) pool.push(...generics);
        return pool;
    };

    const [insights] = useState(() => {
        const pool = buildInsightPool();
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        return pool.slice(0, 3);
    });

    const parseBold = (text) => {
        const parts = String(text).split(/\*\*(.*?)\*\*/g);
        return parts.map((p, i) =>
            i % 2 === 1 ? <strong key={i} className="font-semibold text-foreground">{p}</strong> : <span key={i}>{p}</span>
        );
    };

    const isFade = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

    return (
        <motion.div {...isFade} transition={{ duration: 0.4 }} className="space-y-6">

            {/* Page header */}
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">Your financial snapshot at a glance</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Net Balance</p>
                    <p className={`text-3xl font-bold tracking-tight ${balance >= 0 ? 'text-income' : 'text-expense'}`}>
                        {formatAmount(balance)}
                    </p>
                </div>
            </div>

            {/* Summary Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <motion.div {...isFade} transition={{ delay: 0.05 }} className="stat-card card-hover">
                    <div className="stat-icon bg-income/10 text-income border-income/20">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-widest">Total Income</p>
                        <p className="text-2xl font-black text-foreground mt-0.5">{formatAmount(totalIncome)}</p>
                    </div>
                </motion.div>

                <motion.div {...isFade} transition={{ delay: 0.1 }} className="stat-card card-hover">
                    <div className="stat-icon bg-expense/10 text-expense border-expense/20">
                        <CreditCard className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-widest">Total Expenses</p>
                        <p className="text-2xl font-black text-foreground mt-0.5">{formatAmount(totalExpenses)}</p>
                    </div>
                </motion.div>

                <motion.div {...isFade} transition={{ delay: 0.15 }} className="stat-card card-hover">
                    <div className="stat-icon bg-primary/10 text-primary border-primary/20">
                        <PiggyBank className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-widest">Savings Rate</p>
                        <p className="text-2xl font-black text-foreground mt-0.5">{savingsRate}%</p>
                    </div>
                </motion.div>
            </div>

            {/* AI Insights + Spending Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <motion.div {...isFade} transition={{ delay: 0.2 }} className="app-card p-6 flex flex-col">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-[9px] bg-secondary border border-border/50 flex items-center justify-center shadow-sm">
                            <Sparkles className="w-4 h-4 text-foreground" />
                        </div>
                        <h2 className="font-bold text-lg">Insights</h2>
                    </div>
                    <div className="space-y-3 flex-1">
                        {insights.map((insight, i) => (
                            <div key={i} className="flex items-start gap-3.5 p-4 rounded-xl bg-secondary/40 border border-border/40 hover:bg-secondary/60 transition-colors">
                                <div className="w-5 h-5 rounded-md border border-border/80 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 bg-background shadow-sm text-muted-foreground">
                                    {i + 1}
                                </div>
                                <p className="text-[13px] text-muted-foreground leading-relaxed">{parseBold(insight)}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>

                <motion.div {...isFade} transition={{ delay: 0.25 }} className="app-card p-6">
                    <h2 className="font-semibold mb-5">Spending Breakdown</h2>
                    {pieData.length > 0 ? (
                        <div className="flex items-center gap-6">
                            <div className="w-36 h-36 shrink-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart style={{ outline: 'none' }}>
                                        <Pie
                                            data={pieData}
                                            cx="50%" cy="50%"
                                            innerRadius={38} outerRadius={62}
                                            paddingAngle={3}
                                            dataKey="value"
                                            style={{ outline: 'none' }}
                                        >
                                            {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
                                            itemStyle={{ color: 'hsl(var(--foreground))' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex-1 space-y-2 min-w-0">
                                {pieData.slice(0, 5).map(d => (
                                    <div key={d.name} className="flex items-center justify-between text-sm gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                                            <span className="text-muted-foreground truncate text-xs">{d.name}</span>
                                        </div>
                                        <span className="font-semibold text-xs shrink-0">{formatAmount(d.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <div className="w-12 h-12 rounded-lg bg-secondary border border-border/50 flex items-center justify-center mb-3">
                                <Wallet className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <p className="text-sm text-muted-foreground">No expenses recorded yet.</p>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Recent Expenses */}
            <motion.div {...isFade} transition={{ delay: 0.3 }} className="app-card p-6">
                <div className="flex items-center justify-between mb-5">
                    <h2 className="font-semibold">Recent Expenses</h2>
                    <button
                        onClick={() => navigate('/expenses')}
                        className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                        View all <ArrowRight className="w-3 h-3" />
                    </button>
                </div>
                <div className="space-y-1">
                    {recentExpenses.length > 0 ? recentExpenses.map((e, idx) => (
                        <div
                            key={String(e._id || e.id || idx)}
                            className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-secondary/50 transition-colors group cursor-default"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-secondary border border-border/50 flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform">
                                    {CATEGORY_ICONS[e.category]}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold leading-tight text-foreground">{e.note}</p>
                                    <p className="text-xs text-muted-foreground mt-1 font-medium">{e.category} · {e.date}</p>
                                </div>
                            </div>
                            <span className="font-bold text-sm text-expense group-hover:scale-105 transition-transform">−{formatAmount(e.amount)}</span>
                        </div>
                    )) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <p className="text-sm">No expenses yet. Add one to get started!</p>
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Dashboard;
