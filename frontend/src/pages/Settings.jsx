import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { useBudget } from '@/contexts/BudgetContext';
import { useAuth } from '@/contexts/AuthContext';
import { CURRENCIES } from '@/types/budget';
import {
    User, Mail, Phone, Globe, Camera, Edit3, Save,
    LogOut, Sun, Moon, Check, Sparkles, Shield, Bell, Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/services/api';

// Dummy user data – exported so FloatingNav can read the display name
export const DUMMY_USER = {
    name: 'Alex Johnson',
    email: 'alex.johnson@email.com',
    phone: '+1 (555) 234-7890',
    location: 'San Francisco, CA',
    occupation: 'Product Designer',
    joined: 'January 2024',
    avatar: null, // no real image; rendered as initials
};

// ── Avatar ─────────────────────────────────────────────────────────────────────
const Avatar = ({ name, avatarSrc, editing, onUpload }) => {
    const initials = name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const fileRef = useRef(null);

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => onUpload(ev.target.result);
        reader.readAsDataURL(file);
    };

    return (
        <div className="relative group w-28 h-28 mx-auto">
            {avatarSrc ? (
                <img src={avatarSrc} alt="avatar" className="w-28 h-28 rounded-full object-cover shadow-xl ring-4 ring-primary/25" />
            ) : (
                <div className="w-28 h-28 rounded-full flex items-center justify-center text-3xl font-black text-primary-foreground shadow-sm ring-4 ring-border bg-primary">
                    {initials}
                </div>
            )}
            {editing && (
                <>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 rounded-full flex items-center justify-center cursor-pointer"
                        style={{ background: 'rgba(0,0,0,0.45)' }}
                        onClick={() => fileRef.current?.click()}
                    >
                        <Camera className="w-6 h-6 text-white" />
                    </motion.div>
                </>
            )}
            {/* Online indicator */}
            <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 border-white bg-green-400" />
        </div>
    );
};

// ── Field Row ──────────────────────────────────────────────────────────────────
const Field = ({ icon: Icon, label, value, onChange, editing, type = 'text', children }) => (
    <div className="flex items-start gap-4 py-4 border-b last:border-0" style={{ borderColor: 'rgba(128,128,128,0.12)' }}>
        <div className="w-9 h-9 rounded-md border border-border/50 bg-secondary flex items-center justify-center shrink-0 mt-0.5">
            <Icon className="w-4 h-4 text-foreground" />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider mb-1 text-muted-foreground">{label}</p>
            {children ?? (
                editing ? (
                    <input
                        type={type}
                        value={value}
                        onChange={e => onChange(e.target.value)}
                        className="w-full bg-transparent text-sm font-medium outline-none border-b-2 border-primary pb-0.5 text-foreground"
                    />
                ) : (
                    <p className="text-sm font-medium text-foreground truncate">{value}</p>
                )
            )}
        </div>
    </div>
);

// ── Main Component ─────────────────────────────────────────────────────────────
const Settings = () => {
    const navigate = useNavigate();
    const { currency, setCurrency } = useBudget();
    const { theme, setTheme, resolvedTheme } = useTheme();
    const { user, logout, updateUser } = useAuth();
    const isDark = resolvedTheme !== 'light';

    const [editing, setEditing] = useState(false);
    const [saved, setSaved] = useState(false);
    const [form, setForm] = useState({
        name: user?.name || DUMMY_USER.name,
        email: user?.email || DUMMY_USER.email,
        phone: user?.phone || DUMMY_USER.phone,
        location: user?.location || DUMMY_USER.location,
        occupation: user?.occupation || DUMMY_USER.occupation,
    });
    const [avatar, setAvatar] = useState(() => {
        return user?.avatar || localStorage.getItem('budgetai_avatar') || null;
    });

    // Sync form when user loads
    useEffect(() => {
        if (user) setForm({
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            location: user.location || '',
            occupation: user.occupation || '',
        });
    }, [user]);

    const set = (k) => (v) => setForm(prev => ({ ...prev, [k]: v }));

    const handleSave = async () => {
        try {
            await updateUser({ ...form, avatar });
            if (avatar) localStorage.setItem('budgetai_avatar', avatar);
            setSaved(true);
            setEditing(false);
            setTimeout(() => setSaved(false), 2500);
        } catch {
            // toast.error is already shown by AuthContext.updateUser
            setEditing(false);
        }
    };

    const handleAvatarUpload = (dataUrl) => {
        setAvatar(dataUrl);
        localStorage.setItem('budgetai_avatar', dataUrl);
    };

    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDeleteAccount = async () => {
        setDeleting(true);
        try {
            await api.delete('/auth/me');
            // Clear local storage
            localStorage.removeItem('budgetai_avatar');
            localStorage.removeItem('budgetai_chat_sessions');
            logout();
            navigate('/');
        } catch (err) {
            toast.error('Failed to delete account. Please try again.');
            setDeleting(false);
            setDeleteConfirm(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
    const stagger = { show: { transition: { staggerChildren: 0.08 } } };

    return (
        <motion.div
            variants={stagger} initial="hidden" animate="show"
            className="space-y-6 max-w-2xl mx-auto pb-12"
        >
            {/* ── Header Card ── */}
            <motion.div variants={fadeUp} className="app-card p-8 text-center relative overflow-hidden">

                <div className="relative z-10">
                    <Avatar name={form.name} avatarSrc={avatar} editing={editing} onUpload={handleAvatarUpload} />

                    <div className="mt-4">
                        <h1 className="text-2xl font-black text-foreground">{form.name}</h1>
                        <p className="text-muted-foreground text-sm mt-0.5">{form.occupation} · {form.location}</p>
                        <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-semibold badge bg-primary/10 text-primary">
                            <Shield className="w-3 h-3" />
                            Member since {form.joined}
                        </div>
                    </div>

                    {/* Edit / Save buttons */}
                    <div className="flex items-center justify-center gap-3 mt-6">
                        <AnimatePresence mode="wait">
                            {!editing ? (
                                <motion.button
                                    key="edit"
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                    onClick={() => setEditing(true)}
                                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground shadow-sm hover:opacity-90 transition-all"
                                >
                                    <Edit3 className="w-4 h-4" /> Edit Profile
                                </motion.button>
                            ) : (
                                <motion.button
                                    key="save"
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                    onClick={handleSave}
                                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold bg-primary text-white shadow-md hover:bg-primary/90 transition-all"
                                >
                                    <Save className="w-4 h-4" /> Save Changes
                                </motion.button>
                            )}
                        </AnimatePresence>

                        <motion.button
                            onClick={handleLogout}
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold shadow-sm border border-destructive/30 bg-destructive text-destructive-foreground hover:opacity-90 transition-all"
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </motion.button>
                    </div>

                    {/* Success toast */}
                    <AnimatePresence>
                        {saved && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-secondary shadow-sm text-sm font-semibold text-foreground"
                            >
                                <Check className="w-4 h-4" /> Profile saved successfully!
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* ── Personal Info ── */}
            <motion.div variants={fadeUp} className="app-card p-6">
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-md border border-border/50 bg-secondary flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-foreground" />
                    </div>
                    <h2 className="font-bold text-foreground">Personal Information</h2>
                </div>
                <p className="text-xs text-muted-foreground mb-4">Your personal details and contact info.</p>

                <Field icon={User} label="Full Name" value={form.name} onChange={set('name')} editing={editing} />
                <Field icon={Mail} label="Email Address" value={form.email} onChange={set('email')} editing={editing} type="email" />
                <Field icon={Phone} label="Phone Number" value={form.phone} onChange={set('phone')} editing={editing} type="tel" />
                <Field icon={Globe} label="Location" value={form.location} onChange={set('location')} editing={editing} />
                <Field icon={Sparkles} label="Occupation" value={form.occupation} onChange={set('occupation')} editing={editing} />
            </motion.div>

            {/* ── Preferences ── */}
            <motion.div variants={fadeUp} className="app-card p-6">
                <div className="flex items-center gap-2 mb-5">
                    <div className="w-7 h-7 rounded-md border border-border/50 bg-secondary flex items-center justify-center shrink-0">
                        <Bell className="w-4 h-4 text-foreground" />
                    </div>
                    <h2 className="font-bold text-foreground">Preferences</h2>
                </div>

                {/* Currency */}
                <div className="flex items-start gap-4 py-4 border-b" style={{ borderColor: 'rgba(128,128,128,0.12)' }}>
                    <div className="w-9 h-9 rounded-md border border-border/50 bg-secondary flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4 text-foreground" />
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">Currency</p>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(CURRENCIES).map(([code, info]) => (
                                <motion.button
                                    key={code}
                                    onClick={() => setCurrency(code)}
                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all"
                                    style={{
                                        background: currency === code ? 'hsl(var(--primary))' : 'transparent',
                                        color: currency === code ? '#fff' : 'hsl(var(--muted-foreground))',
                                        borderColor: currency === code ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                                    }}
                                >
                                    <span>{info.symbol}</span> {code}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Theme */}
                <div className="flex items-start gap-4 py-4">
                    <div className="w-9 h-9 rounded-md border border-border/50 bg-secondary flex items-center justify-center shrink-0">
                        {isDark
                            ? <Moon className="w-4 h-4 text-foreground" />
                            : <Sun className="w-4 h-4 text-foreground" />}
                    </div>
                    <div className="flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">Appearance</p>
                        <div className="flex gap-3">
                            <motion.button
                                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                onClick={() => setTheme('light')}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-all"
                                style={{
                                    background: theme === 'light' ? 'hsl(var(--primary))' : 'transparent',
                                    color: theme === 'light' ? '#fff' : 'hsl(var(--muted-foreground))',
                                    borderColor: theme === 'light' ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                                }}
                            >
                                <Sun className="w-4 h-4" /> Light
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                onClick={() => setTheme('dark')}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-all"
                                style={{
                                    background: theme === 'dark' ? 'hsl(var(--primary))' : 'transparent',
                                    color: theme === 'dark' ? '#fff' : 'hsl(var(--muted-foreground))',
                                    borderColor: theme === 'dark' ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                                }}
                            >
                                <Moon className="w-4 h-4" /> Dark
                            </motion.button>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ── Danger Zone ── */}
            <motion.div variants={fadeUp} className="app-card p-6 border border-destructive/20">
                <h2 className="text-lg font-bold text-red-500 mb-1">Danger Zone</h2>
                <p className="text-xs text-muted-foreground mb-5">These actions are permanent and cannot be undone.</p>
                <div className="flex flex-wrap gap-3">
                    <motion.button
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={handleLogout}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm border border-destructive/30 bg-destructive text-destructive-foreground hover:opacity-90 transition-all"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => setDeleteConfirm(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border border-destructive text-destructive hover:bg-destructive/10 transition-all shadow-sm"
                    >
                        <Trash2 className="w-4 h-4" /> Delete Account
                    </motion.button>
                </div>
            </motion.div>

            {/* ── Delete Confirmation Dialog ── */}
            {deleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card p-6 max-w-sm w-full mx-4 border border-red-500/30"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                                <Trash2 className="w-5 h-5 text-red-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-foreground">Delete Account?</h3>
                                <p className="text-xs text-muted-foreground">This cannot be undone</p>
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                            All your expenses, income, budget goals, and account data will be <strong className="text-red-500">permanently deleted</strong>. This action cannot be reversed.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirm(false)}
                                disabled={deleting}
                                className="flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-secondary/60 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                disabled={deleting}
                                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                                style={{ background: '#ef4444' }}
                            >
                                {deleting ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default Settings;
