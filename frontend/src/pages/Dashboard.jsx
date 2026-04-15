import React, { useEffect, useState, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { CreditCard as CardIcon, DollarSign, Calendar, TrendingUp, Sparkles, Zap, X, FileText } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: 'spring', stiffness: 100 }
    }
};

const Dashboard = () => {
    const { user, token } = useContext(AuthContext);
    const [summary, setSummary] = useState({ totalBalance: 0, availableCredit: 0, upcomingDue: 0, dueDate: '-', rewardsPoints: 0 });
    const [transactions, setTransactions] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [aiInsight, setAiInsight] = useState('');
    const [loading, setLoading] = useState(true);
    const [cards, setCards] = useState([]);

    // Simulate Swipe Modal State
    const [showSwipeModal, setShowSwipeModal] = useState(false);
    const [swipeCard, setSwipeCard] = useState('');
    const [swipeMerchant, setSwipeMerchant] = useState('');
    const [swipeAmount, setSwipeAmount] = useState('');
    const [swipeLoading, setSwipeLoading] = useState(false);

    const fetchDashboardData = useCallback(async () => {
        if (!user?.customerId) return;
        try {
            const cardsRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/cards/customer/${user.customerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const cardsData = cardsRes.data;
            setCards(cardsData);

            if (cardsData.length === 0) {
                setSummary({ totalBalance: 0, availableCredit: 0, upcomingDue: 0, dueDate: '-', rewardsPoints: 0 });
                setLoading(false);
                return;
            }

            let totalBal = 0;
            let availCred = 0;
            cardsData.forEach(c => {
                totalBal += c.currentBalance;
                availCred += (c.creditLimit - c.currentBalance);
            });

            let allTx = [];
            let totalDue = 0;
            let nextDate = '-';
            let totalPoints = 0;

            await Promise.all(cardsData.map(async (card) => {
                const txRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/transactions/card/${card.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                if(txRes.data) allTx = [...allTx, ...txRes.data];

                const billRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bills/card/${card.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                const unpaid = billRes.data?.filter(b => b.status === 'UNPAID');
                if (unpaid && unpaid.length > 0) {
                    unpaid.forEach(b => totalDue += b.minimumDue);
                    if (nextDate === '-' || new Date(unpaid[0].dueDate) < new Date(nextDate)) {
                        nextDate = new Date(unpaid[0].dueDate).toLocaleDateString();
                    }
                }

                try {
                    const rwRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/rewards/card/${card.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                    if(rwRes.data?.points) totalPoints += rwRes.data.points;
                } catch(e) { }
            }));

            allTx.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
            setTransactions(allTx.slice(0, 5));
            
            const grouped = {};
            for (let i = 6; i >= 0; i--) {
                let d = new Date();
                d.setDate(d.getDate() - i);
                grouped[d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'})] = 0;
            }
            
            allTx.forEach(tx => {
                const dStr = new Date(tx.transactionDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
                if (grouped[dStr] !== undefined && tx.transactionType === 'DEBIT') {
                    grouped[dStr] += tx.amount;
                }
            });
            
            const cData = Object.keys(grouped).map(key => ({ name: key, spent: grouped[key] }));
            setChartData(cData);

            setSummary({
                totalBalance: totalBal,
                availableCredit: availCred,
                upcomingDue: totalDue,
                dueDate: nextDate,
                rewardsPoints: totalPoints
            });

            setTimeout(fetchAiInsight, 500);

        } catch (err) {
            console.error("Dashboard data fetch failed", err);
        } finally {
            setLoading(false);
        }
    }, [user, token]);

    const fetchAiInsight = async () => {
         try {
            const aiRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/ai/insights/${user.customerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setAiInsight(aiRes.data.response);
         } catch(e) {
            setAiInsight("Keep transactions consistent to maintain healthy credit utilization metrics.");
         }
    }

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handleSimulateSwipe = async () => {
        if (!swipeCard || !swipeMerchant || !swipeAmount || parseFloat(swipeAmount) <= 0) {
            alert("Please fill in all fields.");
            return;
        }
        setSwipeLoading(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/transactions/new`, {
                cardId: swipeCard,
                merchant: swipeMerchant,
                amount: parseFloat(swipeAmount),
                transactionType: 'DEBIT',
                transactionDate: new Date().toISOString()
            }, { headers: { 'Authorization': `Bearer ${token}` } });

            setShowSwipeModal(false);
            setSwipeMerchant('');
            setSwipeAmount('');
            // Refresh all dashboard data to show the new transaction
            await fetchDashboardData();
        } catch (e) {
            console.error("Swipe failed", e);
            alert("Transaction failed. Check card balance.");
        } finally {
            setSwipeLoading(false);
        }
    };

    const downloadStatement = () => {
        let csv = "Date,Merchant,Type,Amount\n";
        transactions.forEach(tx => {
            csv += `${new Date(tx.transactionDate).toLocaleDateString()},${tx.merchant},${tx.transactionType},${tx.amount}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `CCMS_Statement_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-muted-foreground animate-pulse">Syncing secure data...</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6 max-w-6xl mx-auto pb-10 relative"
        >
            <div className="flex justify-between items-end mb-8">
                <div>
                    <motion.h1 variants={itemVariants} className="text-4xl font-display font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Welcome back, {user?.name.split(' ')[0]}
                    </motion.h1>
                    <motion.p variants={itemVariants} className="text-muted-foreground mt-2">Here is your financial pulse for today.</motion.p>
                </div>
                <motion.button 
                    variants={itemVariants}
                    onClick={downloadStatement}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-gray-300"
                >
                    <FileText className="w-4 h-4" /> E-Statement
                </motion.button>
            </div>

            {aiInsight && (
                <motion.div variants={itemVariants} className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-4 rounded-xl flex items-start gap-4">
                    <div className="p-2 bg-indigo-500/20 rounded-lg shrink-0">
                        <Sparkles className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-indigo-300 mb-1">AI Financial Insight</h4>
                        <p className="text-sm text-gray-300 leading-relaxed">{aiInsight}</p>
                    </div>
                </motion.div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div variants={itemVariants} className="bg-card glass-morphism p-6 rounded-xl border border-white/5 shadow-xl hover:bg-white/[0.03] transition-colors relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-10 transition-transform group-hover:scale-110"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <p className="text-sm font-medium text-muted-foreground">Total Balance</p>
                        <DollarSign className="w-5 h-5 text-blue-400" />
                    </div>
                    <h2 className="text-3xl font-bold font-display relative z-10">${summary.totalBalance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits:2})}</h2>
                    <p className="text-xs text-muted-foreground mt-2 relative z-10">Across {cards.length} card(s)</p>
                </motion.div>
                
                <motion.div variants={itemVariants} className="bg-card glass-morphism p-6 rounded-xl border border-white/5 shadow-xl hover:bg-white/[0.03] transition-colors relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -mr-10 transition-transform group-hover:scale-110"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <p className="text-sm font-medium text-muted-foreground">Available Credit</p>
                        <CardIcon className="w-5 h-5 text-green-400" />
                    </div>
                    <h2 className="text-3xl font-bold font-display relative z-10">${summary.availableCredit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits:2})}</h2>
                </motion.div>

                <motion.div variants={itemVariants} className="bg-card glass-morphism p-6 rounded-xl border border-white/5 shadow-xl hover:bg-white/[0.03] transition-colors relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 transition-transform group-hover:scale-110"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <p className="text-sm font-medium text-muted-foreground">Upcoming Payment</p>
                        <Calendar className="w-5 h-5 text-red-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-red-100 font-display relative z-10">${summary.upcomingDue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits:2})}</h2>
                    <p className="text-xs text-red-400/70 mt-2 relative z-10">Due by {summary.dueDate}</p>
                </motion.div>

                <motion.div variants={itemVariants} className="bg-card glass-morphism p-6 rounded-xl border border-white/5 shadow-xl hover:bg-white/[0.03] transition-colors relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl -mr-10 transition-transform group-hover:scale-110"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <p className="text-sm font-medium text-muted-foreground">Rewards Points</p>
                        <TrendingUp className="w-5 h-5 text-yellow-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-yellow-400 font-display relative z-10">{summary.rewardsPoints.toLocaleString()}</h2>
                    <p className="text-xs text-yellow-500/70 mt-2 relative z-10">Available to Claim</p>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                {/* Chart Section */}
                <motion.div variants={itemVariants} className="lg:col-span-2 glass-morphism p-6 rounded-xl border border-white/5 shadow-xl">
                    <h3 className="text-xl font-bold font-display mb-6">Spending Overview</h3>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontFamily: 'Inter' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="spent" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorSpent)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Transactions List */}
                <motion.div variants={itemVariants} className="glass-morphism p-6 rounded-xl border border-white/5 shadow-xl flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold font-display">Recent Activity</h3>
                        <a href="/transactions" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">View All</a>
                    </div>
                    
                    {transactions.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                            No recent transactions found.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {transactions.map(tx => (
                                <div key={tx.id} className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 -mx-2 rounded transition-colors group">
                                    <div>
                                        <p className="font-medium text-sm group-hover:text-white transition-colors">{tx.merchant}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">{new Date(tx.transactionDate).toLocaleDateString()} • {tx.transactionType}</p>
                                    </div>
                                    <div className={`font-semibold text-sm ${tx.transactionType === 'CREDIT' ? 'text-green-400' : 'text-foreground'}`}>
                                        {tx.transactionType === 'CREDIT' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Floating Action Button - Simulate Swipe */}
            <motion.button
                onClick={() => setShowSwipeModal(true)}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
                className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-[0_0_30px_rgba(99,102,241,0.5)] flex items-center justify-center hover:shadow-[0_0_50px_rgba(99,102,241,0.7)] hover:scale-110 transition-all z-50"
                title="Simulate a Card Swipe"
            >
                <Zap className="w-7 h-7 text-white" />
            </motion.button>

            {/* Simulate Swipe Modal */}
            <AnimatePresence>
                {showSwipeModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
                        onClick={() => setShowSwipeModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0, y: 40 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0, y: 40 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-[0_0_60px_rgba(99,102,241,0.2)] relative"
                        >
                            <button onClick={() => setShowSwipeModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <Zap className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold font-display text-white">Simulate Swipe</h3>
                                    <p className="text-xs text-muted-foreground">Create a test transaction</p>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-2">Select Card</label>
                                    <select 
                                        value={swipeCard} 
                                        onChange={e => setSwipeCard(e.target.value)}
                                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        <option value="">Choose a card...</option>
                                        {cards.filter(c => c.status === 'ACTIVE').map(c => (
                                            <option key={c.id} value={c.id}>
                                                {c.cardType || 'VISA'} •••{c.cardNumber.slice(-4)} (Limit: ${c.creditLimit})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-2">Merchant</label>
                                    <input 
                                        type="text"
                                        value={swipeMerchant}
                                        onChange={e => setSwipeMerchant(e.target.value)}
                                        placeholder="e.g. Amazon, Starbucks, Apple Store"
                                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-2">Amount ($)</label>
                                    <input 
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={swipeAmount}
                                        onChange={e => setSwipeAmount(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                </div>

                                <button 
                                    onClick={handleSimulateSwipe}
                                    disabled={swipeLoading}
                                    className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold tracking-wide hover:from-indigo-400 hover:to-purple-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {swipeLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Processing...
                                        </span>
                                    ) : (
                                        "Swipe Card Now"
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Dashboard;
