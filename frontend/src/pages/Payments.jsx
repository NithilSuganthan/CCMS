import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Calendar, Droplets, CheckCircle2 } from 'lucide-react';

const Payments = () => {
    const { user, token } = useContext(AuthContext);
    const [bills, setBills] = useState([]);
    const [rewards, setRewards] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!user?.customerId) return;
        try {
            const cardsRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/cards/customer/${user.customerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            let allBills = [];
            let allRewards = [];

            await Promise.all(cardsRes.data.map(async (card) => {
                // Fetch Bills for card
                const billRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bills/card/${card.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                if(billRes.data && billRes.data.length > 0) {
                    const mappedBills = billRes.data.map(b => ({...b, cardEnding: card.cardNumber.slice(-4)}));
                    allBills = [...allBills, ...mappedBills];
                }

                // Fetch Rewards for card
                try {
                    const rwRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/rewards/card/${card.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                    if(rwRes.data) {
                        allRewards.push({...rwRes.data, cardEnding: card.cardNumber.slice(-4), cardId: card.id});
                    }
                } catch(e) {}
            }));

            // Sort bills by due date
            allBills.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
            setBills(allBills);
            setRewards(allRewards);
        } catch (err) {
            console.error("Failed to fetch payments data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user, token]);

    const payBill = async (billId) => {
        try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bills/pay/${billId}`, {}, { headers: { 'Authorization': `Bearer ${token}` } });
            // Update local state instantly
            setBills(bills.map(b => b.id === billId ? { ...b, status: 'PAID' } : b));
        } catch (e) {
            console.error("Payment failed", e);
            alert("Error processing payment.");
        }
    };

    const redeemPoints = async (cardId, points) => {
        if (points <= 0) return alert("No points available to redeem.");
        try {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/rewards/redeem`, {
                cardId: cardId,
                points: points
            }, { headers: { 'Authorization': `Bearer ${token}` } });
            
            // Re-fetch everything to ensure UI syncs perfectly
            fetchData();
            alert("Rewards successfully redeemed and credited as cashback!");
        } catch (e) {
            console.error("Redemption failed", e);
            alert("Failed to redeem points.");
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-10">
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2 font-display">Payment Hub</h1>
                <p className="text-muted-foreground">Manage your statements and unlock your accumulated rewards.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bills Section */}
                <motion.div initial={{opacity: 0, x: -20}} animate={{opacity: 1, x: 0}} className="space-y-4">
                    <h2 className="text-2xl font-bold font-display text-white border-b border-white/10 pb-2">Pending Statements</h2>
                    
                    {bills.length === 0 ? (
                        <div className="glass-morphism p-8 text-center rounded-xl border border-white/5 text-muted-foreground">
                            No statements generated yet. You are all caught up!
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bills.map((bill) => (
                                <div key={bill.id} className="glass-morphism p-6 rounded-xl border border-white/5 shadow-xl relative overflow-hidden group">
                                    {bill.status === 'PAID' && (
                                        <div className="absolute inset-0 bg-green-500/10 z-0 pointer-events-none flex items-center justify-center">
                                            <CheckCircle2 className="w-48 h-48 text-green-500/20" />
                                        </div>
                                    )}
                                    <div className="relative z-10 flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold text-lg text-white">Card ending •••{bill.cardEnding}</h3>
                                            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-indigo-400" /> Due: {new Date(bill.dueDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-red-300">
                                                ${bill.minimumDue.toFixed(2)}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Statement Bal: ${bill.statementBalance.toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-6 relative z-10">
                                        {bill.status === 'PAID' ? (
                                            <button disabled className="w-full py-3 rounded-lg bg-green-500/20 text-green-400 font-bold border border-green-500/30">
                                                Successfully Paid
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => payBill(bill.id)}
                                                className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wide transition-colors shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)]"
                                            >
                                                Pay Minimum Due Immediately
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>

                {/* Rewards Section */}
                <motion.div initial={{opacity: 0, x: 20}} animate={{opacity: 1, x: 0}} className="space-y-4">
                    <h2 className="text-2xl font-bold font-display text-white border-b border-white/10 pb-2">Reward Redemption</h2>
                    
                    {rewards.length === 0 ? (
                        <div className="glass-morphism p-8 text-center rounded-xl border border-white/5 text-muted-foreground">
                            No rewards active.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {rewards.map((reward) => (
                                <div key={reward.id} className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl border border-indigo-500/20 shadow-[0_0_20px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl -mr-10"></div>
                                    
                                    <div className="relative z-10 flex justify-between items-center mb-6">
                                        <div>
                                            <p className="text-sm text-indigo-300 font-medium tracking-wider uppercase">{reward.tier} TIER</p>
                                            <h3 className="font-semibold text-white mt-1">Card •••{reward.cardEnding}</h3>
                                        </div>
                                        <Droplets className="w-8 h-8 text-yellow-500 opacity-80" />
                                    </div>
                                    
                                    <div className="mb-6 relative z-10">
                                        <div className="text-4xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600 drop-shadow-sm">
                                            {reward.points.toLocaleString()}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">Available Points</p>
                                    </div>
                                    
                                    <button 
                                        onClick={() => redeemPoints(reward.cardId, reward.points)}
                                        disabled={reward.points === 0}
                                        className="w-full py-3 rounded-lg bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-500 hover:to-yellow-600 text-white font-bold tracking-wide transition-all shadow-[0_0_15px_rgba(202,138,4,0.3)] disabled:opacity-50 disabled:grayscale"
                                    >
                                        Convert to Cashback
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default Payments;
