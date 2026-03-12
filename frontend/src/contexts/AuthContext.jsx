import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import { toast } from 'sonner';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('budgetai_user')); } catch { return null; }
    });
    const [loading, setLoading] = useState(true);

    // Hydrate from token on mount
    useEffect(() => {
        const token = localStorage.getItem('budgetai_token');
        if (token) {
            api.get('/auth/me')
                .then(res => setUser(res.data.user))
                .catch(() => { localStorage.removeItem('budgetai_token'); localStorage.removeItem('budgetai_user'); })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = useCallback(async (email, password) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            const { token, user } = res.data;
            localStorage.setItem('budgetai_token', token);
            localStorage.setItem('budgetai_user', JSON.stringify(user));
            setUser(user);
            toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`);
            return user;
        } catch (err) {
            const msg = err.response?.data?.message || 'Login failed. Please try again.';
            toast.error(msg);
            throw err;
        }
    }, []);

    const register = useCallback(async (name, email, password) => {
        try {
            const res = await api.post('/auth/register', { name, email, password });
            const { token, user } = res.data;
            localStorage.setItem('budgetai_token', token);
            localStorage.setItem('budgetai_user', JSON.stringify(user));
            setUser(user);
            toast.success(`Account created! Welcome, ${user.name.split(' ')[0]}! 🎉`);
            return user;
        } catch (err) {
            const msg = err.response?.data?.message || 'Registration failed. Please try again.';
            toast.error(msg);
            throw err;
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('budgetai_token');
        localStorage.removeItem('budgetai_user');
        setUser(null);
    }, []);

    const updateUser = useCallback(async (updates) => {
        try {
            const res = await api.patch('/auth/me', updates);
            const updated = res.data.user;
            localStorage.setItem('budgetai_user', JSON.stringify(updated));
            setUser(updated);
            toast.success('Profile updated successfully ✓');
            return updated;
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to update profile.';
            toast.error(msg);
            throw err;
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
