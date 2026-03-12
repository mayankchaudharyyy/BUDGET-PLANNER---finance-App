import { useLocation, NavLink } from 'react-router-dom';
import { LayoutDashboard, CreditCard, TrendingUp, Target, BarChart3, MessageSquare, Settings, Sun, Moon, ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from 'next-themes';
import { useBudget } from '@/contexts/BudgetContext';
import { CURRENCIES } from '@/types/budget';
import { useState } from 'react';

const CURRENCY_KEYS = Object.keys(CURRENCIES);

const BASE_NAV = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/expenses', icon: CreditCard, label: 'Expenses' },
    { to: '/income', icon: TrendingUp, label: 'Income' },
    { to: '/budget', icon: Target, label: 'Budget' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/ai-chat', icon: MessageSquare, label: 'AI Chat' },
];

const FloatingNav = () => {
    const location = useLocation();
    const { user } = useAuth();
    const { resolvedTheme, setTheme } = useTheme();
    const { currency, setCurrency } = useBudget();
    const [currOpen, setCurrOpen] = useState(false);

    const isDark = resolvedTheme !== 'light';
    const firstName = user?.name?.split(' ')[0] || 'Account';
    const initial = firstName[0]?.toUpperCase() || 'A';

    const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');

    return (
        <motion.header
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="fixed top-0 inset-x-0 z-50 navbar-glass"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">

                {/* Logo */}
                <div className="flex items-center gap-2.5 shrink-0 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                    <div className="w-7 h-7 rounded-[9px] bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" fill="currentColor" fillOpacity="0.9"/>
                            <path d="M7 4L10 5.73V9.27L7 11L4 9.27V5.73L7 4Z" fill="currentColor"/>
                        </svg>
                    </div>
                    <span className="font-extrabold text-[15px] text-foreground tracking-tight">BudgetAI</span>
                </div>

                {/* Center nav links */}
                <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
                    {BASE_NAV.map(item => {
                        const isActive = location.pathname === item.to;
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 whitespace-nowrap z-10
                                    ${isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'}`}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="desktop-nav-pill"
                                        className="absolute inset-0 bg-primary rounded-md -z-10 shadow-sm"
                                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                    />
                                )}
                                <Icon className="w-4 h-4 shrink-0" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Right: currency + theme + avatar */}
                <div className="flex items-center gap-1.5 shrink-0">
                    {/* Currency selector */}
                    <div className="relative">
                        <button
                            onClick={() => setCurrOpen(v => !v)}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all"
                            title="Change currency"
                        >
                            <span className="text-primary">{CURRENCIES[currency].symbol}</span>
                            <span>{currency}</span>
                            <motion.div animate={{ rotate: currOpen ? 180 : 0 }} transition={{ duration: 0.18 }}>
                                <ChevronDown className="w-3.5 h-3.5" />
                            </motion.div>
                        </button>

                        <AnimatePresence>
                            {currOpen && (
                                <motion.div
                                    key="curr-drop"
                                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-border/80 bg-popover/95 backdrop-blur-xl shadow-xl overflow-hidden z-50 p-1"
                                >
                                    {CURRENCY_KEYS.map(code => {
                                        const { symbol, name } = CURRENCIES[code];
                                        const selected = code === currency;
                                        return (
                                            <button
                                                key={code}
                                                onClick={() => { setCurrency(code); setCurrOpen(false); }}
                                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors text-left
                                                    ${selected ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary/80'}`}
                                            >
                                                <span className="w-4 text-center font-bold text-primary">{symbol}</span>
                                                <span className="flex-1">{code}</span>
                                                {selected && <Check className="w-3.5 h-3.5" />}
                                            </button>
                                        );
                                    })}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Divider */}
                    <div className="w-px h-4 bg-border mx-0.5" />

                    {/* Theme toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all relative overflow-hidden"
                        title={isDark ? 'Light mode' : 'Dark mode'}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            {isDark ? (
                                <motion.div key="sun" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
                                    <Sun className="w-4 h-4" />
                                </motion.div>
                            ) : (
                                <motion.div key="moon" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
                                    <Moon className="w-4 h-4" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </button>

                    {/* Divider */}
                    <div className="w-px h-4 bg-border mx-0.5" />

                    {/* User avatar / settings */}
                    <NavLink
                        to="/settings"
                        className={`flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-transparent transition-all
                            ${location.pathname === '/settings' ? 'bg-secondary text-foreground border-border/50' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'}`}
                    >
                        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0 shadow-sm">
                            {initial}
                        </div>
                        <span className="hidden sm:inline text-xs font-medium">{firstName}</span>
                    </NavLink>
                </div>
            </div>

            {/* Mobile nav (below header row) */}
            <div className="md:hidden flex gap-1 px-4 py-2 overflow-x-auto scrollbar-hide border-t border-border/40">
                {BASE_NAV.map(item => {
                    const isActive = location.pathname === item.to;
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors z-10
                                ${isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'}`}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="mobile-nav-pill"
                                    className="absolute inset-0 bg-primary rounded-md -z-10 shadow-sm"
                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                />
                            )}
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            {item.label}
                        </NavLink>
                    );
                })}
                <NavLink
                    to="/settings"
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors z-10
                        ${location.pathname === '/settings' ? 'text-primary-foreground' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'}`}
                >
                    {location.pathname === '/settings' && (
                        <motion.div
                            layoutId="mobile-nav-pill"
                            className="absolute inset-0 bg-primary rounded-md -z-10 shadow-sm"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                    )}
                    <Settings className="w-3.5 h-3.5 shrink-0" />
                    Settings
                </NavLink>
            </div>
        </motion.header>
    );
};

export default FloatingNav;
