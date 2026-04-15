import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Lock, Unlock, Shield, Globe, Wifi, CreditCard as CreditCardIcon, ShoppingCart, Timer, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyCards = () => {
    const { user, token } = useContext(AuthContext);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [flippedCards, setFlippedCards] = useState({});
    const [selectedCardId, setSelectedCardId] = useState(null);

    // Virtual Card state
    const [virtualCard, setVirtualCard] = useState(null);
    const [virtualTimer, setVirtualTimer] = useState(0);
    const [copiedField, setCopiedField] = useState(null);

    // Usage toggles (client-side only for demo — persisted in localStorage)
    const [toggles, setToggles] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('ccms_toggles') || '{}');
        } catch { return {}; }
    });

    useEffect(() => {
        const fetchCards = async () => {
            if (!user?.customerId) return;
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/cards/customer/${user.customerId}`, {
                    headers: { 'Authorization': `Bearer ${token || ''}` }
                });
                
                const mappedCards = res.data.map(dbCard => ({
                    id: dbCard.id,
                    cardNumber: dbCard.cardNumber.replace(/(.{4})/g, '$1 ').trim(),
                    rawNumber: dbCard.cardNumber,
                    cardType: dbCard.cardType || 'VISA',
                    creditLimit: dbCard.creditLimit,
                    currentBalance: dbCard.currentBalance,
                    expiryDate: dbCard.expiryDate ? `${String(new Date(dbCard.expiryDate).getMonth()+1).padStart(2,'0')}/${String(new Date(dbCard.expiryDate).getFullYear()).slice(2)}` : '12/28',
                    cvvHash: dbCard.cvvHash || '***',
                    status: dbCard.status
                }));
                
                setCards(mappedCards);
                if (mappedCards.length > 0 && !selectedCardId) {
                    setSelectedCardId(mappedCards[0].id);
                }
            } catch (err) {
                console.error("Failed to fetch cards", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCards();
    }, [user, token]);

    // Virtual card countdown timer
    useEffect(() => {
        if (virtualTimer <= 0) return;
        const t = setInterval(() => {
            setVirtualTimer(prev => {
                if (prev <= 1) {
                    setVirtualCard(null);
                    clearInterval(t);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(t);
    }, [virtualTimer]);

    const toggleFlip = (id) => {
        setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleStatus = async (cardId, currentStatus) => {
        try {
            const newStatus = currentStatus === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
            const endpoint = currentStatus === 'ACTIVE' ? 'block' : 'unblock';
            
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/cards/${cardId}/${endpoint}`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            setCards(cards.map(c => c.id === cardId ? { ...c, status: newStatus } : c));
        } catch (err) {
            console.error("Failed to update status", err);
            alert("Error updating card status");
        }
    };

    const applyForCard = async () => {
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/cards/apply`, 
                { customerId: user.customerId, cardType: 'VISA' }, 
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            
            const dbCard = res.data;
            const uiCard = {
                id: dbCard.id,
                cardNumber: dbCard.cardNumber.replace(/(.{4})/g, '$1 ').trim(),
                rawNumber: dbCard.cardNumber,
                cardType: dbCard.cardType || 'VISA',
                creditLimit: dbCard.creditLimit,
                currentBalance: dbCard.currentBalance,
                expiryDate: dbCard.expiryDate ? `${String(new Date(dbCard.expiryDate).getMonth()+1).padStart(2,'0')}/${String(new Date(dbCard.expiryDate).getFullYear()).slice(2)}` : '12/28',
                cvvHash: dbCard.cvvHash || '***',
                status: dbCard.status
            };
            setCards([...cards, uiCard]);
        } catch (e) {
            console.error(e);
            alert("Failed to apply for card");
        }
    };

    const generateVirtualCard = () => {
        const randomNum = () => Math.floor(1000 + Math.random() * 9000);
        setVirtualCard({
            number: `4000 ${randomNum()} ${randomNum()} ${randomNum()}`,
            expiry: `${String(new Date().getMonth() + 2).padStart(2, '0')}/${String(new Date().getFullYear()).slice(2)}`,
            cvv: String(Math.floor(100 + Math.random() * 900))
        });
        setVirtualTimer(300); // 5 minute countdown
    };

    const copyToClipboard = (text, field) => {
        navigator.clipboard.writeText(text.replace(/\s/g, ''));
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const handleToggle = (cardId, key) => {
        const newToggles = { ...toggles };
        if (!newToggles[cardId]) newToggles[cardId] = {};
        newToggles[cardId][key] = !newToggles[cardId]?.[key];
        setToggles(newToggles);
        localStorage.setItem('ccms_toggles', JSON.stringify(newToggles));
    };

    const getToggle = (cardId, key) => toggles[cardId]?.[key] ?? true;

    const selectedCard = cards.find(c => c.id === selectedCardId);

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="space-y-8 max-w-6xl mx-auto pb-10">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-display">My Cards</h1>
                    <p className="text-muted-foreground text-sm mt-1">Manage your physical and virtual cards</p>
                </div>
                <button onClick={applyForCard} className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                    + Apply for New Card
                </button>
            </div>

            {cards.length === 0 ? (
                <div className="glass-morphism p-12 text-center rounded-xl border border-white/5">
                    <CreditCardIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-muted-foreground text-lg">No cards found. Apply for your first card above!</p>
                </div>
            ) : (
                <>
                    {/* 3D Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 perspective-1000">
                        {cards.map((card, idx) => (
                            <motion.div 
                                key={card.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.15, type: 'spring', stiffness: 100 }}
                                className={`relative w-full h-[230px] group cursor-pointer ${selectedCardId === card.id ? 'ring-2 ring-indigo-500/50 rounded-2xl' : ''}`}
                                onClick={() => { toggleFlip(card.id); setSelectedCardId(card.id); }}
                            >
                                <div className={`absolute w-full h-full transition-transform duration-700 transform-style-3d ${flippedCards[card.id] ? 'rotate-y-180' : ''}`}>
                                    
                                    {/* FRONT OF CARD */}
                                    <div className={`absolute w-full h-full backface-hidden rounded-2xl p-6 flex flex-col justify-between border shadow-2xl overflow-hidden ${
                                        card.status === 'BLOCKED' 
                                        ? 'bg-gradient-to-tr from-gray-900 to-gray-800 border-red-500/30' 
                                        : 'bg-gradient-to-tr from-slate-900 via-indigo-950/30 to-slate-800 border-white/10'
                                    }`}>
                                        <div className="absolute -right-16 -top-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl"></div>
                                        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>
                                        
                                        {card.status === 'BLOCKED' && (
                                            <div className="absolute inset-0 bg-red-950/20 flex items-center justify-center z-20">
                                                <div className="bg-red-500/80 text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-widest uppercase rotate-[-15deg] shadow-lg">
                                                    Blocked
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div className="flex justify-between items-center z-10 relative">
                                            <div className="text-xl font-bold italic tracking-wide text-white/90 font-display">{card.cardType}</div>
                                            <div className="w-12 h-8 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded flex items-center justify-center opacity-80">
                                                <div className="w-6 h-4 border border-yellow-800/20 rounded-sm"></div>
                                            </div>
                                        </div>
                                        <div className="z-10 relative">
                                            <h3 className="text-2xl sm:text-3xl font-mono tracking-[0.2em] mb-2 text-white/90 drop-shadow-md">
                                                {card.cardNumber}
                                            </h3>
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="text-xs uppercase text-white/50 mb-1">Card Holder</p>
                                                    <p className="font-medium text-sm tracking-widest">{user?.name || 'VALUED CUSTOMER'}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs uppercase text-white/50 mb-1">Expires</p>
                                                    <p className="font-mono text-sm">{card.expiryDate}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* BACK OF CARD */}
                                    <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-slate-800 rounded-2xl flex flex-col border border-white/10 shadow-2xl overflow-hidden">
                                        <div className="w-full h-12 bg-black mt-6"></div>
                                        <div className="p-6 pt-4 flex-1 flex flex-col">
                                            <div className="flex justify-end items-center gap-2 mb-4">
                                                <p className="text-xs text-white/50">CVV</p>
                                                <div className="bg-white text-black font-mono px-3 py-1 text-sm rounded">
                                                    {card.cvvHash}
                                                </div>
                                            </div>
                                            <div className="text-xs text-muted-foreground mb-4">
                                                <span>Balance: </span>
                                                <span className="text-white font-semibold">${card.currentBalance?.toFixed(2)}</span>
                                                <span className="mx-2">|</span>
                                                <span>Limit: </span>
                                                <span className="text-white font-semibold">${card.creditLimit?.toFixed(2)}</span>
                                            </div>
                                            <div className="mt-auto flex justify-between items-end">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); toggleStatus(card.id, card.status); }}
                                                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium border ${
                                                        card.status === 'ACTIVE' 
                                                        ? 'border-red-500/50 text-red-400 hover:bg-red-500/10' 
                                                        : 'border-green-500/50 text-green-400 hover:bg-green-500/10'
                                                    }`}
                                                >
                                                    {card.status === 'ACTIVE' ? <><Lock size={16}/> Block Card</> : <><Unlock size={16}/> Unblock</>}
                                                </button>
                                                <span className={`text-xs px-2 py-1 rounded ${card.status === 'ACTIVE' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                                    {card.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Security Controls Panel */}
                    {selectedCard && (
                        <motion.div 
                            key={selectedCardId}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4"
                        >
                            {/* Usage Toggles */}
                            <div className="glass-morphism p-6 rounded-xl border border-white/5 shadow-xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <Shield className="w-5 h-5 text-indigo-400" />
                                    <h3 className="text-lg font-bold font-display">Security Controls</h3>
                                    <span className="text-xs text-muted-foreground ml-auto">•••{selectedCard.cardNumber.slice(-4)}</span>
                                </div>
                                
                                <div className="space-y-4">
                                    {[
                                        { key: 'online', label: 'Online Transactions', icon: Globe, desc: 'E-commerce purchases' },
                                        { key: 'pos', label: 'POS / In-Store', icon: CreditCardIcon, desc: 'Physical terminal swipes' },
                                        { key: 'contactless', label: 'Contactless / NFC', icon: Wifi, desc: 'Tap-to-pay transactions' },
                                        { key: 'international', label: 'International Usage', icon: ShoppingCart, desc: 'Cross-border payments' },
                                    ].map(item => (
                                        <div key={item.key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                                            <div className="flex items-center gap-3">
                                                <item.icon className="w-4 h-4 text-gray-400" />
                                                <div>
                                                    <p className="text-sm font-medium text-white">{item.label}</p>
                                                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleToggle(selectedCardId, item.key)}
                                                className={`w-12 h-6 rounded-full transition-colors relative ${
                                                    getToggle(selectedCardId, item.key) ? 'bg-indigo-500' : 'bg-gray-700'
                                                }`}
                                            >
                                                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow ${
                                                    getToggle(selectedCardId, item.key) ? 'translate-x-6' : 'translate-x-0.5'
                                                }`}></div>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Virtual Card Generator */}
                            <div className="glass-morphism p-6 rounded-xl border border-white/5 shadow-xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <Timer className="w-5 h-5 text-purple-400" />
                                    <h3 className="text-lg font-bold font-display">Virtual Card</h3>
                                </div>
                                
                                <p className="text-sm text-muted-foreground mb-6">Generate a temporary virtual card for secure online shopping. Auto-expires in 5 minutes.</p>

                                <AnimatePresence mode='wait'>
                                    {virtualCard ? (
                                        <motion.div 
                                            key="virtual-card"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 border border-purple-500/20 rounded-xl p-5 space-y-4"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">Temporary Virtual Card</span>
                                                <span className="text-xs font-mono text-red-400 bg-red-500/10 px-2 py-1 rounded animate-pulse">
                                                    {Math.floor(virtualTimer / 60)}:{String(virtualTimer % 60).padStart(2, '0')}
                                                </span>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-[10px] text-purple-300/60 uppercase tracking-wider">Card Number</p>
                                                        <p className="font-mono text-lg text-white tracking-wider">{virtualCard.number}</p>
                                                    </div>
                                                    <button onClick={() => copyToClipboard(virtualCard.number, 'number')} className="text-purple-400 hover:text-white transition-colors">
                                                        {copiedField === 'number' ? <Check size={16} /> : <Copy size={16} />}
                                                    </button>
                                                </div>
                                                
                                                <div className="flex gap-6">
                                                    <div>
                                                        <p className="text-[10px] text-purple-300/60 uppercase tracking-wider">Expiry</p>
                                                        <p className="font-mono text-white">{virtualCard.expiry}</p>
                                                    </div>
                                                    <div className="flex items-end gap-2">
                                                        <div>
                                                            <p className="text-[10px] text-purple-300/60 uppercase tracking-wider">CVV</p>
                                                            <p className="font-mono text-white">{virtualCard.cvv}</p>
                                                        </div>
                                                        <button onClick={() => copyToClipboard(virtualCard.cvv, 'cvv')} className="text-purple-400 hover:text-white transition-colors mb-0.5">
                                                            {copiedField === 'cvv' ? <Check size={14} /> : <Copy size={14} />}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.button 
                                            key="generate-btn"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            onClick={generateVirtualCard}
                                            className="w-full py-4 rounded-xl border-2 border-dashed border-purple-500/30 text-purple-400 hover:border-purple-500/60 hover:bg-purple-500/5 transition-all font-medium"
                                        >
                                            Generate Virtual Card
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    )}
                </>
            )}
        </div>
    );
};

export default MyCards;
