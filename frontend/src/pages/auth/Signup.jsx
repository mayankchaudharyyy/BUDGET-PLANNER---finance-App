import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, ArrowRight, User, Mail, Lock } from 'lucide-react';

const FloatingInput = ({ id, label, type = 'text', value, onChange, icon: Icon, isDark }) => {
    const [focused, setFocused] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const isPassword = type === 'password';
    const active = focused || value;

    return (
        <div className="relative">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-200 ${active
                ? 'border-ring shadow-[0_0_0_1px_hsl(var(--ring))]'
                : 'border-input hover:border-border'
                } bg-background`}>
                {Icon && <Icon className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-foreground' : 'text-muted-foreground'}`} />}
                <div className="relative flex-1">
                    <label htmlFor={id} className={`absolute left-0 transition-all duration-200 pointer-events-none select-none ${active
                        ? 'top-0 text-[10px] font-semibold text-foreground'
                        : 'top-1/2 -translate-y-1/2 text-sm text-muted-foreground'
                        }`}>
                        {label}
                    </label>
                    <input
                        id={id}
                        type={isPassword ? (showPw ? 'text' : 'password') : type}
                        value={value}
                        onChange={onChange}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        className="w-full bg-transparent text-sm outline-none pt-4 pb-0 text-foreground caret-primary"
                    />
                </div>
                {isPassword && (
                    <button type="button" onClick={() => setShowPw(v => !v)}
                        className="text-muted-foreground hover:text-foreground transition-colors">
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                )}
            </div>
        </div>
    );
};

const Signup = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme !== 'light';
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
        setLoading(true);
        try {
            await register(form.name, form.email, form.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Sign up failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-sm"
            >
                {/* Logo */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" fill="currentColor" fillOpacity="0.9"/>
                            <path d="M7 4L10 5.73V9.27L7 11L4 9.27V5.73L7 4Z" fill="currentColor"/>
                        </svg>
                    </div>
                    <span className="font-bold text-foreground">BudgetAI</span>
                </div>

                {/* Card */}
                <div className="app-card p-8">
                    <h1 className="text-xl font-bold text-center mb-1">Create your account</h1>
                    <p className="text-sm text-muted-foreground text-center mb-6">Start tracking smarter, saving better.</p>

                    {error && (
                        <div className="mb-4 px-4 py-3 rounded-lg text-sm font-medium bg-destructive/10 border border-destructive/20 text-destructive">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSignup} className="space-y-3">
                        <FloatingInput id="name" label="Full name" type="text" value={form.name} onChange={set('name')} icon={User} isDark={isDark} />
                        <FloatingInput id="email" label="Email address" type="email" value={form.email} onChange={set('email')} icon={Mail} isDark={isDark} />
                        <FloatingInput id="password" label="Password" type="password" value={form.password} onChange={set('password')} icon={Lock} isDark={isDark} />
                        <FloatingInput id="confirm" label="Confirm password" type="password" value={form.confirm} onChange={set('confirm')} icon={Lock} isDark={isDark} />

                        <p className="text-xs text-muted-foreground/60 px-1">
                            By signing up you agree to our{' '}
                            <a href="#" className="text-primary hover:underline">Terms</a> and{' '}
                            <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                        </p>

                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileHover={{ scale: loading ? 1 : 1.01 }}
                            whileTap={{ scale: loading ? 1 : 0.99 }}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 shadow-sm transition-all disabled:opacity-60 mt-2"
                        >
                            {loading ? (
                                <motion.div className="w-4 h-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                                    animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
                            ) : (
                                <> Create Account <ArrowRight className="w-4 h-4" /> </>
                            )}
                        </motion.button>
                    </form>

                    <p className="text-center mt-5 text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link>
                    </p>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-4">
                    <Link to="/" className="hover:underline">← Back to home</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Signup;
