import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { CURRENCIES } from '@/types/budget';
import api from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const BudgetContext = createContext(null);

export const BudgetProvider = ({ children }) => {
    const { user } = useAuth();
    const [expenses, setExpenses] = useState([]);
    const [incomes, setIncomes] = useState([]);
    const [budgetGoals, setBudgetGoals] = useState([]);
    const [currency, setCurrencyState] = useState('USD');
    const [loading, setLoading] = useState(false);

    const currentMonth = useMemo(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }, []);

    // Sync currency from user profile
    useEffect(() => {
        if (user?.currency) setCurrencyState(user.currency);
    }, [user]);

    // Fetch all data when user is authenticated
    const refreshAll = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const [expRes, incRes, goalRes] = await Promise.all([
                api.get('/expenses'),
                api.get('/income'),
                api.get('/goals'),
            ]);
            setExpenses(expRes.data.expenses);
            setIncomes(incRes.data.incomes);
            setBudgetGoals(goalRes.data.goals);
        } catch (err) {
            console.error('Error loading budget data:', err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => { refreshAll(); }, [refreshAll]);

    const setCurrency = useCallback(async (code) => {
        setCurrencyState(code);
        if (user) {
            try { await api.patch('/auth/me', { currency: code }); } catch { }
        }
    }, [user]);

    const formatAmount = useCallback((amount) => {
        const { symbol } = CURRENCIES[currency] || CURRENCIES.USD;
        return `${symbol}${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }, [currency]);

    // ── Expenses ──────────────────────────────────────────────────────────────
    const addExpense = useCallback(async (e) => {
        try {
            const res = await api.post('/expenses', { ...e, currency });
            setExpenses(prev => [res.data.expense, ...prev]);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add expense');
            throw err;
        }
    }, [currency]);

    const updateExpense = useCallback(async (id, updates) => {
        try {
            const res = await api.patch(`/expenses/${id}`, updates);
            setExpenses(prev => prev.map(e => e._id === id ? res.data.expense : e));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update expense');
            throw err;
        }
    }, []);

    const deleteExpense = useCallback(async (id) => {
        try {
            await api.delete(`/expenses/${id}`);
            setExpenses(prev => prev.filter(e => e._id !== id));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete expense');
            throw err;
        }
    }, []);

    // ── Income ────────────────────────────────────────────────────────────────
    const addIncome = useCallback(async (i) => {
        try {
            const res = await api.post('/income', { ...i, currency });
            setIncomes(prev => [res.data.income, ...prev]);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add income');
            throw err;
        }
    }, [currency]);

    const deleteIncome = useCallback(async (id) => {
        try {
            await api.delete(`/income/${id}`);
            setIncomes(prev => prev.filter(i => i._id !== id));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete income');
            throw err;
        }
    }, []);

    // ── Budget Goals ──────────────────────────────────────────────────────────
    const addBudgetGoal = useCallback(async (g) => {
        try {
            const res = await api.post('/goals', { ...g, currency });
            setBudgetGoals(prev => [...prev, res.data.goal]);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add budget goal');
            throw err;
        }
    }, [currency]);

    const updateBudgetGoal = useCallback(async (id, updates) => {
        try {
            const res = await api.patch(`/goals/${id}`, updates);
            setBudgetGoals(prev => prev.map(g => g._id === id ? res.data.goal : g));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update budget goal');
            throw err;
        }
    }, []);

    const deleteBudgetGoal = useCallback(async (id) => {
        try {
            await api.delete(`/goals/${id}`);
            setBudgetGoals(prev => prev.filter(g => g._id !== id));
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete budget goal');
            throw err;
        }
    }, []);


    // ── Derived stats ─────────────────────────────────────────────────────────
    const monthlyExpenses = useMemo(
        () => expenses.filter(e => e.date?.startsWith(currentMonth)),
        [expenses, currentMonth]
    );
    const monthlyIncomes = useMemo(
        () => incomes.filter(i => i.date?.startsWith(currentMonth)),
        [incomes, currentMonth]
    );
    const totalExpenses = useMemo(() => monthlyExpenses.reduce((s, e) => s + e.amount, 0), [monthlyExpenses]);
    const totalIncome = useMemo(() => monthlyIncomes.reduce((s, i) => s + i.amount, 0), [monthlyIncomes]);
    const balance = totalIncome - totalExpenses;

    const categorySpending = useMemo(() => {
        const map = {};
        monthlyExpenses.forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount; });
        return map;
    }, [monthlyExpenses]);

    return (
        <BudgetContext.Provider value={{
            expenses, incomes, budgetGoals, currency, setCurrency,
            addExpense, updateExpense, deleteExpense,
            addIncome, deleteIncome,
            addBudgetGoal, updateBudgetGoal, deleteBudgetGoal,
            formatAmount, totalIncome, totalExpenses, balance, categorySpending,
            loading, refreshAll,
        }}>
            {children}
        </BudgetContext.Provider>
    );
};

export const useBudget = () => {
    const ctx = useContext(BudgetContext);
    if (!ctx) throw new Error('useBudget must be used within BudgetProvider');
    return ctx;
};
