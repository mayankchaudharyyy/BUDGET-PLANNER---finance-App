import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBudget } from '@/contexts/BudgetContext';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '@/types/budget';
import { Plus, Trash2, Edit2, X, Upload, CreditCard, Sparkles, TrendingUp, TrendingDown, AlertTriangle, Lightbulb, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

const Expenses = () => {
    const { expenses, addExpense, updateExpense, deleteExpense, formatAmount, currency, budgetGoals, categorySpending } = useBudget();
    const [filter, setFilter] = useState('All');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState({ amount: '', category: 'Food & Dining', date: new Date().toISOString().split('T')[0], note: '' });
    const [showInsights, setShowInsights] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);

    // Parse **bold** markers to JSX — every item gets a key
    const parseBold = (text) => {
        const parts = String(text).split(/\*\*(.*?)\*\*/g);
        return parts.map((p, i) =>
            i % 2 === 1
                ? <strong key={i} className="font-semibold">{p}</strong>
                : <span key={i}>{p}</span>
        );
    };

    const INSIGHT_PALETTE = [
        { icon: 'text-emerald-500' },
        { icon: 'text-primary' },
        { icon: 'text-amber-500' },
        { icon: 'text-rose-500' },
    ];

    const filtered = filter === 'All' ? expenses : expenses.filter(e => e.category === filter);

    const handleSubmit = () => {
        if (!form.amount || !form.note) { toast.error('Please fill all fields'); return; }
        if (editId) {
            updateExpense(editId, { ...form, amount: parseFloat(form.amount) });
            toast.success('Expense updated');
        } else {
            addExpense({ ...form, amount: parseFloat(form.amount), currency });
            toast.success('Expense added');
        }
        setDialogOpen(false);
        setEditId(null);
        setForm({ amount: '', category: 'Food & Dining', date: new Date().toISOString().split('T')[0], note: '' });
    };

    const openEdit = (e) => {
        setEditId(e._id);
        setForm({ amount: String(e.amount), category: e.category, date: e.date, note: e.note });
        setDialogOpen(true);
    };

    // AI Insights generation
    const insights = useMemo(() => {
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
        const totalMonthly = monthlyExpenses.reduce((s, e) => s + e.amount, 0);

        const catTotals = {};
        monthlyExpenses.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });

        const results = [];

        // Overspending warnings
        budgetGoals.forEach(g => {
            const spent = catTotals[g.category] || 0;
            const pct = g.limit > 0 ? (spent / g.limit) * 100 : 0;
            if (pct >= 100) {
                results.push({ type: 'warning', icon: <AlertTriangle className="w-5 h-5" />, title: `${CATEGORY_ICONS[g.category]} ${g.category} Over Budget!`, description: `You've spent ${formatAmount(spent)} of your ${formatAmount(g.limit)} budget (${Math.round(pct)}%). Consider cutting back.`, color: 'text-destructive' });
            } else if (pct >= 80) {
                results.push({ type: 'warning', icon: <TrendingUp className="w-5 h-5" />, title: `${CATEGORY_ICONS[g.category]} ${g.category} Nearing Limit`, description: `You've used ${Math.round(pct)}% of your ${g.category} budget (${formatAmount(spent)} / ${formatAmount(g.limit)}). Be cautious!`, color: 'text-amber-500' });
            }
        });

        // Top spending category
        const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
        if (sorted.length > 0) {
            const [topCat, topAmt] = sorted[0];
            const pctOfTotal = totalMonthly > 0 ? Math.round((topAmt / totalMonthly) * 100) : 0;
            results.push({ type: 'pattern', icon: <BarChart3 className="w-5 h-5" />, title: `Top Spending: ${topCat}`, description: `${topCat} accounts for ${pctOfTotal}% of your monthly spending (${formatAmount(topAmt)}).`, color: 'text-primary' });
        }

        // Unusual single expense
        const avgExpense = monthlyExpenses.length > 0 ? totalMonthly / monthlyExpenses.length : 0;
        const outliers = monthlyExpenses.filter(e => e.amount > avgExpense * 2.5);
        outliers.forEach(o => {
            results.push({ type: 'pattern', icon: <TrendingDown className="w-5 h-5" />, title: `Unusual Expense Detected`, description: `"${o.note}" (${formatAmount(o.amount)}) is significantly higher than your average expense of ${formatAmount(avgExpense)}.`, color: 'text-orange-500' });
        });

        // Saving suggestions
        if (sorted.length >= 2) {
            results.push({ type: 'tip', icon: <Lightbulb className="w-5 h-5" />, title: 'Saving Suggestion', description: `Try reducing ${sorted[0][0]} spending by 15% — that could save you ${formatAmount(sorted[0][1] * 0.15)} this month.`, color: 'text-emerald-500' });
        }

        if (totalMonthly > 0) {
            const dailyAvg = totalMonthly / now.getDate();
            const projected = dailyAvg * new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            results.push({ type: 'tip', icon: <TrendingUp className="w-5 h-5" />, title: 'Projected Monthly Spend', description: `At your current pace, you'll spend ~${formatAmount(projected)} this month. ${projected > totalMonthly * 1.2 ? 'Consider slowing down!' : 'Looking good!'}`, color: 'text-primary' });
        }

        // Always pad to exactly 4 insights
        const FILLERS = [
            { icon: <Lightbulb className="w-5 h-5" />, title: 'Track Daily', description: 'Logging expenses daily builds awareness and helps you stay on budget throughout the month.', color: 'text-primary' },
            { icon: <BarChart3 className="w-5 h-5" />, title: 'Set Budget Goals', description: 'Create category budgets to get real-time alerts before you overspend.', color: 'text-primary' },
            { icon: <TrendingUp className="w-5 h-5" />, title: '50/30/20 Rule', description: 'Allocate 50% to needs, 30% to wants, and 20% to savings for a balanced financial life.', color: 'text-primary' },
            { icon: <TrendingDown className="w-5 h-5" />, title: 'Review Subscriptions', description: 'Many people overspend on recurring subscriptions. Review yours monthly to eliminate waste.', color: 'text-primary' },
        ];
        while (results.length < 4) results.push(FILLERS[results.length % FILLERS.length]);
        return results.slice(0, 4);
    }, [expenses, budgetGoals, formatAmount]);

    const handleAnalyze = () => {
        setAnalyzing(true);
        setTimeout(() => {
            setAnalyzing(false);
            setShowInsights(true);
            toast.success('AI analysis complete!');
        }, 1200);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter mb-1">Expenses</h1>
                    <p className="text-sm font-medium text-muted-foreground">Track and manage your spending</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button onClick={handleAnalyze} variant="outline" className="rounded-xl gap-2 font-bold shadow-sm border-border/80 hover:bg-secondary/60 hover:text-primary transition-all" disabled={analyzing}>
                        <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin text-muted-foreground' : 'text-primary'}`} />
                        {analyzing ? 'Analyzing...' : 'AI Analyze'}
                    </Button>
                    <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditId(null); }}>
                        <DialogTrigger asChild>
                            <Button className="rounded-xl gap-2 font-bold shadow-md hover:shadow-primary/20 hover:-translate-y-0.5 transition-all"><Plus className="w-4 h-4" /> Add Expense</Button>
                        </DialogTrigger>
                        <DialogContent className="glass rounded-xl shadow-2xl">
                            <DialogHeader>
                                <DialogTitle>{editId ? 'Edit' : 'Add'} Expense</DialogTitle>
                            </DialogHeader>
                            <DialogDescription className="sr-only">Fill in the details to add or edit an expense.</DialogDescription>
                            <div className="space-y-4 pt-4">
                                <Input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="rounded-lg" />
                                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                                    <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{CATEGORY_ICONS[c]} {c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="rounded-lg" />
                                <Input placeholder="Note" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} className="rounded-lg" />
                                <Button onClick={handleSubmit} className="w-full rounded-lg">{editId ? 'Update' : 'Add'} Expense</Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* AI Insights Panel */}
            <AnimatePresence>
                {showInsights && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                    >
                        <div className="app-card p-6 space-y-5 relative overflow-hidden bg-primary/5 border-primary/20 backdrop-blur-xl">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none rounded-xl" />
                            <div className="flex items-center justify-between relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-background border border-primary/20 flex items-center justify-center shadow-sm">
                                        <Sparkles className="w-5 h-5 text-primary" />
                                    </div>
                                    <h2 className="text-xl font-bold tracking-tight text-foreground">AI Spending Insights</h2>
                                </div>
                                <button onClick={() => setShowInsights(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-background/80 transition-colors text-muted-foreground hover:text-foreground">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 relative z-10">
                                {insights.map((insight, i) => {
                                    const pal = INSIGHT_PALETTE[i % INSIGHT_PALETTE.length];
                                    return (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.08 }}
                                            className="flex gap-4 p-4 rounded-xl border border-border/60 bg-background/80 hover:bg-background shadow-sm transition-colors"
                                        >
                                            <div className={`mt-0.5 ${pal.icon} shrink-0`}>{insight.icon}</div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-sm text-foreground">{parseBold(insight.title)}</p>
                                                <p className="text-[13px] text-muted-foreground mt-1 leading-relaxed font-medium">{parseBold(insight.description)}</p>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-3 pt-1 scrollbar-hide snap-x">
                <button onClick={() => setFilter('All')} className={`snap-start px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-all border ${filter === 'All' ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-secondary/50 text-muted-foreground border-border/50 hover:bg-secondary hover:text-foreground'}`}>
                    All
                </button>
                {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setFilter(c)} className={`snap-start flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-all border ${filter === c ? 'bg-foreground text-background border-foreground shadow-md' : 'bg-secondary/50 text-muted-foreground border-border/50 hover:bg-secondary hover:text-foreground'}`}>
                        <span className="text-sm">{CATEGORY_ICONS[c]}</span> {c}
                    </button>
                ))}
            </div>

            {/* Expense List */}
            <div className="space-y-3">
                <AnimatePresence>
                    {filtered.map((e, idx) => (
                        <motion.div key={String(e._id || e.id || idx)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                            className="app-card p-4 sm:p-5 flex items-center justify-between group cursor-default hover:border-border transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-secondary border border-border/50 flex items-center justify-center text-xl shadow-sm group-hover:scale-105 transition-transform">
                                    {CATEGORY_ICONS[e.category]}
                                </div>
                                <div>
                                    <p className="font-bold text-foreground text-[15px] mb-0.5">{e.note}</p>
                                    <p className="text-xs font-medium text-muted-foreground">{e.category} <span className="mx-1.5 opacity-40">•</span> {e.date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                                    <button onClick={() => openEdit(e)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"><Edit2 className="w-4 h-4" /></button>
                                    <button onClick={() => { deleteExpense(e._id); toast.success('Deleted'); }} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                                </div>
                                <span className="font-black text-lg text-expense w-24 text-right group-hover:scale-105 transition-transform">-{formatAmount(e.amount)}</span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {filtered.length === 0 && (
                    <div className="text-center py-16 text-muted-foreground">
                        <div className="w-12 h-12 rounded-lg border border-border/50 bg-secondary flex items-center justify-center mx-auto mb-3">
                            <CreditCard className="w-6 h-6 text-muted-foreground opacity-60" />
                        </div>
                        <p className="text-sm">No expenses found. Add your first expense!</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Expenses;
