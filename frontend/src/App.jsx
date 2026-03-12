import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { BudgetProvider } from "@/contexts/BudgetContext";
import FloatingNav from "@/components/FloatingNav";
import FloatingControls from "@/components/FloatingControls";

// App pages
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Income from "./pages/Income";
import BudgetGoals from "./pages/BudgetGoals";
import Analytics from "./pages/Analytics";
import AIChat from "./pages/AIChat";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

// Landing + Auth pages
import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";

const queryClient = new QueryClient();

// Routes where we want full-screen (no nav, no container padding)
const FULL_SCREEN_ROUTES = ["/", "/login", "/signup", "/forgot-password"];

// Protected route: redirects to /login if no auth token
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-4 border-[#1a9e8a] border-t-transparent animate-spin" />
        </div>
    );
    return user ? children : <Navigate to="/login" replace />;
};

const AppLayout = () => {
    const location = useLocation();
    const isFullScreen = FULL_SCREEN_ROUTES.includes(location.pathname);

    return (
        <div className={isFullScreen ? "" : "min-h-screen bg-background font-sans pt-16 md:pt-14"}>
            {/* FloatingControls is now a no-op; currency + theme are in FloatingNav */}
            <FloatingControls />
            {!isFullScreen && <FloatingNav />}
            {isFullScreen ? (
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                </Routes>
            ) : (
                <main className="container max-w-7xl mx-auto px-6 py-8">
                    <Routes>
                        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
                        <Route path="/income" element={<ProtectedRoute><Income /></ProtectedRoute>} />
                        <Route path="/budget" element={<ProtectedRoute><BudgetGoals /></ProtectedRoute>} />
                        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                        <Route path="/ai-chat" element={<ProtectedRoute><AIChat /></ProtectedRoute>} />
                        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </main>
            )}
        </div>
    );
};

const App = () => (
    <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <AuthProvider>
                <BudgetProvider>
                    <TooltipProvider>
                        <Toaster />
                        <Sonner />
                        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                            <AppLayout />
                        </BrowserRouter>
                    </TooltipProvider>
                </BudgetProvider>
            </AuthProvider>
        </ThemeProvider>
    </QueryClientProvider>
);

export default App;
