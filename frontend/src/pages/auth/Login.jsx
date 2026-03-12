import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, ArrowRight, Wallet, Lock } from 'lucide-react';

const FloatingInput = ({ id, label, type = 'text', value, onChange, icon: Icon, isDark }) => {
    const [focused, setFocused] = useState(false);
    const active = focused || value;
    return (
        <div className="relative">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-200 ${active
                ? 'border-ring shadow-[0_0_0_1px_hsl(var(--ring))]'
                : 'border-input hover:border-border'
                } bg-background`}>
                {Icon && <Icon className={`w-4 h-4 shrink-0 transition-colors duration-200 ${active ? 'text-foreground' : 'text-muted-foreground'}`} />}
                <div className="relative flex-1">
                    <label
                        htmlFor={id}
                        className={`absolute left-0 transition-all duration-200 pointer-events-none select-none ${active
                            ? 'top-0 text-[10px] font-semibold text-foreground translate-y-0'
                            : 'top-1/2 -translate-y-1/2 text-sm text-muted-foreground'
                            }`}
                    >
                        {label}
                    </label>
                    <input
                        id={id}
                        type={type}
                        value={value}
                        onChange={onChange}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        className="w-full bg-transparent text-sm outline-none pt-4 pb-0 text-foreground caret-primary"
                    />
                </div>
            </div>
        </div>
    );
};

const Login = () => {
    const navigate = useNavigate();
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme !== 'light';
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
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
                    <h1 className="text-xl font-bold text-center mb-1">Welcome back</h1>
                    <p className="text-sm text-muted-foreground text-center mb-6">Sign in to your account</p>

                    {error && (
                        <div className="mb-4 px-4 py-3 rounded-lg text-sm font-medium bg-destructive/10 border border-destructive/20 text-destructive">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-3">
                        <FloatingInput id="email" label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} icon={Wallet} isDark={isDark} />
                        <div className="relative">
                            <FloatingInput id="password" label="Password" type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} icon={Lock} isDark={isDark} />
                            <button type="button" onClick={() => setShowPw(v => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors z-10">
                                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>

                        <div className="flex justify-end">
                            <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
                        </div>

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
                                <> Log In <ArrowRight className="w-4 h-4" /> </>
                            )}
                        </motion.button>
                    </form>

                    <p className="text-center mt-5 text-sm text-muted-foreground">
                        No account?{' '}
                        <Link to="/signup" className="font-semibold text-primary hover:underline">Sign up free</Link>
                    </p>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-4">
                    <Link to="/" className="hover:underline">← Back to home</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Login;
