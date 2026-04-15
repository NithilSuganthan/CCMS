import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';
import AiAssistant from './pages/AiAssistant';
import MyCards from './pages/MyCards';
import Transactions from './pages/Transactions';
import Payments from './pages/Payments';
import { LayoutDashboard, CreditCard, ArrowLeftRight, Wallet, Sparkles, LogOut } from 'lucide-react';

const PrivateRoute = ({ children }) => {
    const { user } = React.useContext(AuthContext);
    if (!user) return <Navigate to="/login" />;
    return children;
};

const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/cards', label: 'My Cards', icon: CreditCard },
    { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { path: '/payments', label: 'Payments', icon: Wallet },
    { path: '/ai', label: 'AI Assistant', icon: Sparkles, accent: true },
];

const Layout = ({ children }) => {
    const location = useLocation();
    const { logout, user } = React.useContext(AuthContext);

    return (
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
            <aside className="w-64 bg-card/80 backdrop-blur-xl border-r border-border p-5 flex flex-col">
                <div className="text-2xl font-display font-bold text-gradient mb-10 tracking-wider">CCMS.</div>
                <nav className="flex flex-col gap-1 flex-1">
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path;
                        return (
                            <a 
                                key={item.path}
                                href={item.path} 
                                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                    isActive 
                                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                                        : item.accent 
                                            ? 'text-indigo-400 hover:bg-indigo-500/5'
                                            : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                                }`}
                            >
                                <item.icon className="w-4 h-4" />
                                {item.label}
                            </a>
                        );
                    })}
                </nav>
                <div className="border-t border-white/5 pt-4 mt-4">
                    <div className="flex items-center gap-3 px-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                            {user?.name?.[0] || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button 
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors w-full"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </aside>
            <main className="flex-1 overflow-y-auto bg-gradient-premium p-8">
                {children}
            </main>
        </div>
    );
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginRegister />} />
                    
                    <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
                    <Route path="/cards" element={<PrivateRoute><Layout><MyCards /></Layout></PrivateRoute>} />
                    <Route path="/transactions" element={<PrivateRoute><Layout><Transactions /></Layout></PrivateRoute>} />
                    <Route path="/payments" element={<PrivateRoute><Layout><Payments /></Layout></PrivateRoute>} />
                    <Route path="/ai" element={<PrivateRoute><Layout><AiAssistant /></Layout></PrivateRoute>} />
                    
                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
