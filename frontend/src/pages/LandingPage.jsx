import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    TrendingUp, Shield, Zap, BarChart3, MessageSquare, Target,
    ArrowRight, Star, CreditCard, PiggyBank, Sparkles
} from 'lucide-react';

const FEATURES = [
    { icon: BarChart3, title: 'Smart Analytics', desc: 'Visualize spending patterns with beautiful charts and detailed breakdowns.', color: '#4F6EF7' },
    { icon: MessageSquare, title: 'AI Financial Chat', desc: 'Ask your AI assistant anything about your finances and get instant insights.', color: '#8b5cf6' },
    { icon: Target, title: 'Budget Goals', desc: 'Set spending limits per category and track your progress in real time.', color: '#22c55e' },
    { icon: Shield, title: 'Private & Secure', desc: 'Your financial data is encrypted and never shared with third parties.', color: '#f59e0b' },
    { icon: Zap, title: 'Instant Insights', desc: 'Get AI-powered recommendations to reduce waste and boost savings.', color: '#f43f5e' },
    { icon: TrendingUp, title: 'Income Tracking', desc: 'Manage multiple income sources and monitor your savings rate over time.', color: '#06b6d4' },
];

const TESTIMONIALS = [
    { name: 'Sarah K.', role: 'Freelance Designer', text: 'BudgetAI changed how I manage money. The AI insights are incredibly accurate!', rating: 5 },
    { name: 'Marcus T.', role: 'Software Engineer', text: 'Finally an app that makes budgeting simple. The analytics are top-notch.', rating: 5 },
    { name: 'Priya M.', role: 'Product Manager', text: 'I saved 20% more this month thanks to the spending breakdowns. Love it!', rating: 5 },
];

const STATS = [
    { value: '50K+', label: 'Active Users', icon: '👥' },
    { value: '$2M+', label: 'Money Saved', icon: '💰' },
    { value: '4.9★', label: 'Average Rating', icon: '⭐' },
    { value: '99.9%', label: 'Uptime', icon: '🔒' },
];

const isFade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">

            {/* ── Minimal Landing Navbar ── */}
            <nav className="fixed top-0 inset-x-0 z-50 navbar-glass">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-[10px] bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" fill="currentColor" fillOpacity="0.9"/>
                                <path d="M7 4L10 5.73V9.27L7 11L4 9.27V5.73L7 4Z" fill="currentColor"/>
                            </svg>
                        </div>
                        <span className="font-extrabold text-[15px] tracking-tight">BudgetAI</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate('/login')} className="px-4 py-2 text-[13px] font-semibold text-muted-foreground hover:text-foreground transition-all rounded-lg hover:bg-secondary/60">
                            Log in
                        </button>
                        <button onClick={() => navigate('/signup')} className="px-5 py-2 text-[13px] font-bold text-primary-foreground bg-primary rounded-lg shadow-[0_2px_10px_-3px_rgba(0,0,0,0.2)] hover:shadow-lg hover:-translate-y-0.5 transition-all">
                            Get started free
                        </button>
                    </div>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto px-6 pt-16 relative">

                {/* ── Premium Background Glow ── */}
                <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10 rounded-full blur-3xl opacity-70" />

                {/* ── Hero ── */}
                <section className="py-28 text-center relative z-10">
                    {/* Subtle glow behind hero */}
                    <div className="absolute inset-x-0 top-0 h-64 pointer-events-none overflow-hidden">
                    </div>

                    <motion.div {...isFade} transition={{ duration: 0.6 }} className="relative max-w-4xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-widest backdrop-blur-sm">
                            <Sparkles className="w-3.5 h-3.5" />
                            AI-Powered Personal Finance
                        </div>

                        <h1 className="text-5xl sm:text-7xl font-black tracking-tighter text-foreground mb-8 leading-[1.05]">
                            Your finances, <br className="hidden sm:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-br from-primary to-primary/60">finally clear</span>
                        </h1>

                        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
                            BudgetAI gives you a complete picture of your money — track expenses, set goals,
                            and get AI-powered insights to spend smarter and save more.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <motion.button
                                onClick={() => navigate('/signup')}
                                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-primary-foreground bg-primary shadow-xl hover:shadow-primary/20 hover:-translate-y-0.5 transition-all w-full sm:w-auto"
                            >
                                Start for free <ArrowRight className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                                onClick={() => navigate('/login')}
                                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-foreground bg-secondary/80 border border-border/80 hover:bg-secondary transition-all w-full sm:w-auto backdrop-blur-sm"
                            >
                                Sign in
                            </motion.button>
                        </div>

                        {/* Subtle social proof */}
                        <div className="flex items-center justify-center gap-3 mt-12 text-[13px] font-semibold text-muted-foreground">
                            <div className="flex -space-x-2">
                                {['#4F6EF7', '#22c55e', '#f59e0b', '#f43f5e', '#a855f7'].map((c, i) => (
                                    <div key={i} className="w-8 h-8 rounded-full border-2 border-background flex items-center justify-center text-[10px] text-white font-bold bg-primary outline outline-1 outline-black/5 shadow-sm" style={{ backgroundColor: c }}>
                                        {Array.from('SMJDL')[i]}
                                    </div>
                                ))}
                            </div>
                            <span>Joined by 50,000+ members</span>
                        </div>
                    </motion.div>
                </section>

                {/* ── Stats ── */}
                <motion.section {...isFade} transition={{ duration: 0.5, delay: 0.1 }} className="py-12 border-y border-border">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        {STATS.map(stat => (
                            <div key={stat.label} className="space-y-1">
                                <div className="text-2xl">{stat.icon}</div>
                                <div className="text-3xl font-black text-foreground">{stat.value}</div>
                                <div className="text-xs text-muted-foreground">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </motion.section>

                {/* ── Features ── */}
                <section className="py-20">
                    <motion.div {...isFade} className="text-center mb-14">
                        <h2 className="text-4xl font-black tracking-tight mb-3">Everything you need</h2>
                        <p className="text-muted-foreground max-w-xl mx-auto">
                            A complete toolkit for tracking, understanding, and improving your personal finances.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {FEATURES.map((f, i) => {
                            const Icon = f.icon;
                            return (
                                <motion.div
                                    key={f.title}
                                    {...isFade}
                                    transition={{ duration: 0.4, delay: i * 0.05 }}
                                    className="app-card relative p-8 group overflow-hidden border-border/60 hover:border-primary/50 cursor-default bg-card/60 backdrop-blur-md"
                                >
                                    {/* Hover gradient flare */}
                                    <div className="absolute -inset-px bg-gradient-to-b from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl" />
                                    <div className="relative z-10">
                                        <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 group-hover:shadow-lg bg-background border border-border shadow-sm text-primary"
                                            style={{ color: f.color }}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-lg font-bold mb-2 text-foreground tracking-tight">{f.title}</h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed font-medium">{f.desc}</p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>

                {/* ── How It Works ── */}
                <section className="py-20 border-t border-border">
                    <motion.div {...isFade} className="text-center mb-14">
                        <h2 className="text-4xl font-black tracking-tight mb-3">Get set up in minutes</h2>
                        <p className="text-muted-foreground">No complicated setup — just sign up and start.</p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                        {[
                            { step: '01', icon: CreditCard, title: 'Create account', desc: 'Sign up free in under 30 seconds.' },
                            { step: '02', icon: TrendingUp, title: 'Add transactions', desc: 'Log your income and expenses easily.' },
                            { step: '03', icon: PiggyBank, title: 'Get insights', desc: 'Let AI analyze and guide your finances.' },
                        ].map((s, i) => (
                            <motion.div key={s.step} {...isFade} transition={{ delay: i * 0.1 }} className="text-center">
                                <div className="w-12 h-12 rounded-lg border border-border flex items-center justify-center mx-auto mb-4">
                                    <s.icon className="w-6 h-6 text-foreground" />
                                </div>
                                <div className="text-xs font-bold text-primary mb-2">STEP {s.step}</div>
                                <h3 className="font-bold mb-1">{s.title}</h3>
                                <p className="text-sm text-muted-foreground">{s.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── Testimonials ── */}
                <section className="py-20 border-t border-border">
                    <motion.div {...isFade} className="text-center mb-14">
                        <h2 className="text-4xl font-black tracking-tight mb-3">People love BudgetAI</h2>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {TESTIMONIALS.map((t, i) => (
                            <motion.div key={t.name} {...isFade} transition={{ delay: i * 0.1 }} className="app-card p-8 bg-card/40 backdrop-blur-md border-border/50">
                                <div className="flex gap-1 mb-5">
                                    {Array.from({ length: t.rating }).map((_, j) => (
                                        <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                                    ))}
                                </div>
                                <p className="text-sm text-foreground leading-relaxed mb-6 font-medium italic">"{t.text}"</p>
                                <div>
                                    <p className="text-sm font-bold text-foreground">{t.name}</p>
                                    <p className="text-[13px] text-muted-foreground font-medium">{t.role}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── CTA ── */}
                <motion.section {...isFade} className="py-20 text-center border-t border-border">
                    <div className="max-w-xl mx-auto">
                        <h2 className="text-4xl font-black tracking-tight mb-4">Ready to take control?</h2>
                        <p className="text-muted-foreground mb-8">Join thousands of users who transformed their finances with BudgetAI.</p>
                        <motion.button
                            onClick={() => navigate('/signup')}
                            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            className="flex items-center gap-2 px-8 py-3.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary shadow-sm hover:opacity-90 transition-all mx-auto"
                        >
                            Get started for free <ArrowRight className="w-4 h-4" />
                        </motion.button>
                    </div>
                </motion.section>

                {/* ── Footer ── */}
                <footer className="py-8 border-t border-border text-center">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center text-primary-foreground">
                            <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
                                <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" fill="currentColor" fillOpacity="0.9"/>
                            </svg>
                        </div>
                        <span className="font-bold text-sm">BudgetAI</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        © {new Date().getFullYear()} BudgetAI. All rights reserved. Built with ❤️ for financial clarity.
                    </p>
                </footer>
            </div>
        </div>
    );
};

export default LandingPage;
