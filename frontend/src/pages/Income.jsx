import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBudget } from '@/contexts/BudgetContext';
import { Plus, Trash2, TrendingUp, Wallet, Briefcase, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

const SOURCE_ICONS = {
    Salary: <Briefcase className="w-5 h-5" />,
    Freelance: <BarChart3 className="w-5 h-5" />,
    Investments: <TrendingUp className="w-5 h-5" />,
    Other: <Wallet className="w-5 h-5" />,
};

const SOURCE_COLORS = {
    Salary: '#4F6EF7',
    Freelance: '#8b5cf6',
    Investments: '#f59e0b',
    Other: '#22c55e',
};
const FALLBACK_COLORS = ['#f43f5e', '#22c55e', '#06b6d4', '#f59e0b', '#a78bfa'];
const getColor = (source, idx) => SOURCE_COLORS[source] || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];

const IncomePage = () => {
    const { incomes, addIncome, deleteIncome, formatAmount, totalIncome, currency } = useBudget();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [form, setForm] = useState({ amount: '', source: '', date: new Date().toISOString().split('T')[0], note: '' });

    const handleSubmit = () => {
        if (!form.amount || !form.source) { toast.error('Please fill required fields'); return; }
        addIncome({ ...form, amount: parseFloat(form.amount), currency });
        toast.success('Income added');
        setDialogOpen(false);
        setForm({ amount: '', source: '', date: new Date().toISOString().split('T')[0], note: '' });
    };

    return (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter mb-1">Income</h1>
                    <p className="text-sm font-medium text-muted-foreground">Track your income sources</p>
                </div>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-xl gap-2 font-bold shadow-md hover:shadow-primary/20 hover:-translate-y-0.5 transition-all"><Plus className="w-4 h-4" /> Add Income</Button>
                    </DialogTrigger>
                    <DialogContent className="glass rounded-xl shadow-2xl">
                        <DialogHeader><DialogTitle>Add Income</DialogTitle></DialogHeader>
                        <DialogDescription className="sr-only">Fill in the details to add a new income source.</DialogDescription>
                        <div className="space-y-4 pt-4">
                            <Input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="rounded-lg" />
                            <Input placeholder="Source (e.g. Salary, Freelance)" value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} className="rounded-lg" />
                            <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="rounded-lg" />
                            <Input placeholder="Note (optional)" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} className="rounded-lg" />
                            <Button onClick={handleSubmit} className="w-full rounded-lg">Add Income</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Total Card */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                className="stat-card card-hover p-6 flex items-center gap-5">
                <div className="stat-icon bg-income/10 text-income border-income/20 w-14 h-14">
                    <TrendingUp className="w-7 h-7" />
                </div>
                <div>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-bold">Total Income</p>
                    <p className="text-3xl font-black text-foreground mt-0.5">{formatAmount(totalIncome)}</p>
                    <p className="text-xs font-medium text-muted-foreground mt-1">{incomes.length} source{incomes.length !== 1 ? 's' : ''} recorded</p>
                </div>
            </motion.div>

            {/* Income List */}
            <div className="space-y-3">
                <AnimatePresence>
                    {incomes.map((i, idx) => {
                        const color = getColor(i.source, idx);
                        return (
                            <motion.div key={String(i._id || i.id || idx)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -100 }}
                                className="app-card p-4 flex items-center justify-between group"
                                style={{ borderLeftColor: color, borderLeftWidth: '4px' }}>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full border border-border/50 bg-background flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform"
                                        style={{ color }}>
                                        {SOURCE_ICONS[i.source] || SOURCE_ICONS.Other}
                                    </div>
                                    <div>
                                        <p className="font-bold text-foreground text-[15px] mb-0.5">{i.source}</p>
                                        <p className="text-xs font-medium text-muted-foreground">{i.note && `${i.note} `}<span className="mx-1.5 opacity-40">•</span>{i.date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                                        <button onClick={() => { deleteIncome(i._id); toast.success('Deleted'); }} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <span className="font-black text-lg text-income w-24 text-right group-hover:scale-105 transition-transform">+{formatAmount(i.amount)}</span>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
                {incomes.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 text-muted-foreground bg-primary/5 rounded-3xl border border-primary/10 border-dashed">
                        <div className="w-14 h-14 rounded-2xl border border-border/50 bg-background flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <Wallet className="w-7 h-7 text-primary opacity-80" />
                        </div>
                        <p className="text-[15px] font-medium text-foreground">No income recorded yet</p>
                        <p className="text-sm mt-1 max-w-sm mx-auto">Add your first income source to start calculating your monthly savings rate.</p>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
};

export default IncomePage;
