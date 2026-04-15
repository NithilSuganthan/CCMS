import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';

const Transactions = () => {
    const { user, token } = useContext(AuthContext);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllTransactions = async () => {
            if (!user?.customerId) return;
            try {
                // Fetch all cards first
                const cardsRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/cards/customer/${user.customerId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                let allTx = [];
                // Then fetch all transactions for all cards
                await Promise.all(cardsRes.data.map(async (card) => {
                    const txRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/transactions/card/${card.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                    if(txRes.data) {
                        const mapped = txRes.data.map(t => ({...t, cardEnding: card.cardNumber.slice(-4)}));
                        allTx = [...allTx, ...mapped];
                    }
                }));

                // Sort by date descending
                allTx.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
                setTransactions(allTx);
            } catch (err) {
                console.error("Failed to fetch transactions", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllTransactions();
    }, [user, token]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent flex rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight mb-8">Transactions History</h1>
            
            <div className="glass-morphism p-6 rounded-xl border border-white/5 shadow-xl">
                {transactions.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">
                        No transactions found. Apply for a card and start spending!
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/10">
                                <tr>
                                    <th className="px-6 py-4 font-semibold rounded-tl-lg">Date</th>
                                    <th className="px-6 py-4 font-semibold">Merchant</th>
                                    <th className="px-6 py-4 font-semibold">Card</th>
                                    <th className="px-6 py-4 font-semibold text-right rounded-tr-lg">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx, idx) => (
                                    <motion.tr 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={tx.id} 
                                        className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                                            {new Date(tx.transactionDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-200">
                                            {tx.merchant}
                                            <div className="text-[10px] uppercase text-indigo-400 font-bold mt-0.5">{tx.transactionType}</div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400 font-mono">
                                            ••• {tx.cardEnding}
                                        </td>
                                        <td className={`px-6 py-4 text-right font-semibold whitespace-nowrap ${tx.transactionType === 'CREDIT' ? 'text-green-400' : 'text-foreground'}`}>
                                            {tx.transactionType === 'CREDIT' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Transactions;
