import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useBudget } from '@/contexts/BudgetContext';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '@/types/budget';
import { Plus, Target, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

const BudgetGoals = () => {
    const { budgetGoals, addBudgetGoal, updateBudgetGoal, deleteBudgetGoal, categorySpending, formatAmount, currency } = useBudget();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [form, setForm] = useState({ category: '', limit: '' });

    const availableCategories = CATEGORIES.filter(c => !budgetGoals.find(g => g.category === c));

    // Auto-select first available category when dialog opens
    useEffect(() => {
        if (dialogOpen && !form.category && availableCategories.length > 0) {
            setForm(f => ({ ...f, category: availableCategories[0] }));
        }
    }, [dialogOpen, availableCategories]);

    const handleSubmit = () => {
        if (!form.category) { toast.error('Please select a category'); return; }
        if (!form.limit) { toast.error('Set a budget limit'); return; }
        const existing = budgetGoals.find(g => g.category === form.category);
        if (existing) {
            updateBudgetGoal(existing._id, { limit: parseFloat(form.limit) });
            toast.success('Budget updated');
        } else {
            addBudgetGoal({ category: form.category, limit: parseFloat(form.limit), currency });
            toast.success('Budget goal added');
        }
        setDialogOpen(false);
        setForm({ category: availableCategories[0] || '', limit: '' });
    };

    return (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter mb-1">Budget Goals</h1>
                    <p className="text-sm font-medium text-muted-foreground">Set monthly spending limits by category</p>
                </div>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-xl gap-2 font-bold shadow-md hover:shadow-primary/20 hover:-translate-y-0.5 transition-all" disabled={availableCategories.length === 0}>
                            <Plus className="w-4 h-4" /> Add Goal
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="glass rounded-xl shadow-2xl">
                        <DialogHeader><DialogTitle>Set Budget Goal</DialogTitle></DialogHeader>
                        <DialogDescription className="sr-only">Set a monthly spending limit for a category.</DialogDescription>
                        <div className="space-y-4 pt-4">
                            <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                                <SelectTrigger className="rounded-lg"><SelectValue placeholder="Select a category" /></SelectTrigger>
                                <SelectContent>
                                    {availableCategories.map(c => <SelectItem key={c} value={c}>{CATEGORY_ICONS[c]} {c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <Input type="number" placeholder="Monthly limit" value={form.limit} onChange={e => setForm(f => ({ ...f, limit: e.target.value }))} className="rounded-lg" />
                            <Button onClick={handleSubmit} className="w-full rounded-lg">Set Goal</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {budgetGoals.map((goal, i) => {
                    const spent = categorySpending[goal.category] || 0;
                    const pct = Math.min((spent / goal.limit) * 100, 100);
                    const remaining = goal.limit - spent;
                    const isOver = spent > goal.limit;
                    const isNear = pct >= 80 && !isOver;

                    return (
                        <motion.div key={goal._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                            className="app-card p-6 overflow-hidden border-border/50 bg-card/40 backdrop-blur-md relative group hover:border-border hover:shadow-sm transition-all"
                        >
                            <div className="absolute inset-y-0 left-0 w-[4px]" style={{ backgroundColor: CATEGORY_COLORS[goal.category] }} />
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl border border-border/50 bg-background flex items-center justify-center text-xl shrink-0 shadow-sm"
                                        style={{ color: CATEGORY_COLORS[goal.category] }}>
                                        {CATEGORY_ICONS[goal.category]}
                                    </div>
                                    <h3 className="font-bold tracking-tight text-foreground">{goal.category}</h3>
                                </div>
                                {isOver ? <AlertTriangle className="w-5 h-5 text-destructive drop-shadow-sm" /> :
                                    isNear ? <AlertTriangle className="w-5 h-5 text-amber-500 drop-shadow-sm" /> :
                                        <CheckCircle className="w-5 h-5 text-emerald-500 drop-shadow-sm" />}
                            </div>

                            {/* Custom colored progress bar */}
                            <div className="mb-3 h-2.5 rounded-full bg-secondary overflow-hidden border border-border/50 shadow-inner">
                                <div
                                    className="h-full rounded-full transition-all duration-700 relative"
                                    style={{
                                        width: `${pct}%`,
                                        backgroundColor: isOver ? 'hsl(var(--destructive))' : CATEGORY_COLORS[goal.category],
                                    }}
                                >
                                    <div className="absolute inset-0 bg-white/20 w-full" style={{ maskImage: 'linear-gradient(to right, transparent, black)' }} />
                                </div>
                            </div>

                            <div className="flex justify-between text-[13px] font-medium mt-2">
                                <span className="text-muted-foreground">{formatAmount(spent)} <span className="opacity-50 mx-1">/</span> {formatAmount(goal.limit)}</span>
                                <span className="font-bold" style={{ color: isOver ? '#ef4444' : CATEGORY_COLORS[goal.category] }}>
                                    {isOver ? `Over by ${formatAmount(Math.abs(remaining))}` : `${formatAmount(remaining)} left`}
                                </span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {budgetGoals.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 text-muted-foreground bg-primary/5 rounded-3xl border border-primary/10 border-dashed">
                    <div className="w-14 h-14 rounded-2xl border border-border/50 bg-background flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <Target className="w-7 h-7 text-primary opacity-80" />
                    </div>
                    <p className="text-[15px] font-medium text-foreground">No budget goals set</p>
                    <p className="text-sm mt-1 max-w-sm mx-auto">Start by adding a monthly limit for a category to track your spending pacing.</p>
                </motion.div>
            )}
        </motion.div>
    );
};

export default BudgetGoals;
