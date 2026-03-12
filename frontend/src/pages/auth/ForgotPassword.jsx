import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mail, Send, CheckCircle2 } from 'lucide-react';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [focused, setFocused] = useState(false);
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const active = focused || email;

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setTimeout(() => { setLoading(false); setSent(true); }, 1500);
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
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" fill="white" fillOpacity="0.9"/>
                            <path d="M7 4L10 5.73V9.27L7 11L4 9.27V5.73L7 4Z" fill="white"/>
                        </svg>
                    </div>
                    <span className="font-bold text-foreground">BudgetAI</span>
                </div>

                <div className="app-card p-8">
                    <AnimatePresence mode="wait">
                        {!sent ? (
                            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <div className="w-12 h-12 rounded-xl icon-savings flex items-center justify-center mb-5">
                                    <Mail className="w-6 h-6" />
                                </div>
                                <h1 className="text-xl font-bold mb-1">Forgot password?</h1>
                                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                                    No worries! Enter your email and we'll send you a reset link.
                                </p>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all duration-200 ${active
                                        ? 'border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.12)]'
                                        : 'border-border'} bg-background`}>
                                        <Mail className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-primary' : 'text-muted-foreground/50'}`} />
                                        <div className="relative flex-1">
                                            <label htmlFor="reset-email"
                                                className={`absolute left-0 transition-all duration-200 pointer-events-none select-none ${active
                                                    ? 'top-0 text-[10px] font-semibold text-primary'
                                                    : 'top-1/2 -translate-y-1/2 text-sm text-muted-foreground/60'}`}>
                                                Email address
                                            </label>
                                            <input
                                                id="reset-email"
                                                type="email"
                                                value={email}
                                                onChange={e => setEmail(e.target.value)}
                                                onFocus={() => setFocused(true)}
                                                onBlur={() => setFocused(false)}
                                                className="w-full bg-transparent text-sm outline-none pt-4 pb-0 text-foreground caret-primary"
                                            />
                                        </div>
                                    </div>

                                    <motion.button
                                        type="submit"
                                        disabled={loading || !email}
                                        whileHover={{ scale: (loading || !email) ? 1 : 1.02 }}
                                        whileTap={{ scale: (loading || !email) ? 1 : 0.98 }}
                                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary/90 shadow-md transition-all disabled:opacity-60"
                                    >
                                        {loading ? (
                                            <motion.div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                                                animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
                                        ) : (
                                            <> Send Reset Link <Send className="w-4 h-4" /> </>
                                        )}
                                    </motion.button>
                                </form>

                                <div className="mt-5 flex justify-center">
                                    <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                                        <ArrowLeft className="w-3.5 h-3.5" /> Back to login
                                    </Link>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                                <motion.div
                                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                                    className="w-14 h-14 rounded-xl icon-income flex items-center justify-center mx-auto mb-5">
                                    <CheckCircle2 className="w-7 h-7" />
                                </motion.div>
                                <h2 className="text-lg font-bold mb-2">Check your inbox!</h2>
                                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                                    We've sent a password reset link to<br />
                                    <span className="font-semibold text-foreground">{email}</span>
                                </p>
                                <button
                                    onClick={() => navigate('/login')}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary/90 transition-all"
                                >
                                    Back to Login
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-4">
                    <Link to="/" className="hover:underline">← Back to home</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
