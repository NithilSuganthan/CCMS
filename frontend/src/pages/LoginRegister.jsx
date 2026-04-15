import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Shield, Sparkles } from 'lucide-react';

const LoginRegister = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { login, register } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '', password: '', name: '', phone: '', address: ''
    });

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            if (isLogin) {
                await login(formData.email, formData.password);
            } else {
                await register(formData);
            }
            navigate('/');
        } catch (err) {
            const errorData = err.response?.data;
            const errorMsg = typeof errorData === 'string' 
                ? errorData 
                : (errorData?.message || errorData?.error || 'An error occurred. Please try again.');
            setError(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm";

    return (
        <div className="min-h-screen flex bg-gradient-premium relative overflow-hidden">
            {/* Decorative Background Orbs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] translate-x-1/2 translate-y-1/2"></div>
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
            
            {/* Left Side - Branding */}
            <div className="hidden lg:flex flex-1 items-center justify-center p-12 relative z-10">
                <div className="max-w-lg">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h1 className="text-6xl font-display font-bold text-gradient mb-6 leading-tight">CCMS.</h1>
                        <p className="text-xl text-gray-300 leading-relaxed mb-10">
                            The next-generation credit card management system. Monitor spending, earn rewards, and take full control of your finances.
                        </p>
                        
                        <div className="space-y-4">
                            {[
                                { icon: CreditCard, text: 'Manage multiple cards from a unified dashboard' },
                                { icon: Shield, text: 'Real-time security controls & instant card blocking' },
                                { icon: Sparkles, text: 'AI-powered financial insights & spending analysis' },
                            ].map((item, idx) => (
                                <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + idx * 0.15 }}
                                    className="flex items-center gap-4 text-gray-400"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                                        <item.icon className="w-5 h-5 text-indigo-400" />
                                    </div>
                                    <p className="text-sm">{item.text}</p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-6 relative z-10">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 100 }}
                    className="bg-slate-900/80 backdrop-blur-xl border border-white/10 p-8 sm:p-10 rounded-2xl w-full max-w-md shadow-[0_0_60px_rgba(0,0,0,0.5)]"
                >
                    <div className="lg:hidden text-center mb-8">
                        <h2 className="text-3xl font-display font-bold text-gradient">CCMS.</h2>
                    </div>

                    <h2 className="text-2xl font-display font-bold text-white mb-2">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-8">
                        {isLogin ? 'Sign in to access your financial dashboard' : 'Join CCMS and take control of your finances'}
                    </p>
                    
                    {error && (
                        <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-red-500/10 border border-red-500/30 text-red-300 p-3 rounded-lg mb-6 text-sm"
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <>
                                <input 
                                    type="text" 
                                    placeholder="Full Name" 
                                    required
                                    className={inputClass}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <input 
                                        type="text" 
                                        placeholder="Phone" 
                                        className={inputClass}
                                        onChange={e => setFormData({...formData, phone: e.target.value})}
                                    />
                                    <input 
                                        type="text" 
                                        placeholder="Address" 
                                        className={inputClass}
                                        onChange={e => setFormData({...formData, address: e.target.value})}
                                    />
                                </div>
                            </>
                        )}
                        <input 
                            type="email" 
                            placeholder="Email Address" 
                            required
                            className={inputClass}
                            onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                        <input 
                            type="password" 
                            placeholder="Password" 
                            required
                            onChange={e => setFormData({...formData, password: e.target.value})}
                            className={inputClass}
                        />

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:from-indigo-400 hover:to-purple-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    {isLogin ? 'Signing In...' : 'Creating Account...'}
                                </span>
                            ) : (
                                isLogin ? 'Sign In' : 'Create Account'
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-muted-foreground text-sm">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button 
                            onClick={() => { setIsLogin(!isLogin); setError(''); }} 
                            className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                        >
                            {isLogin ? 'Register now' : 'Sign in instead'}
                        </button>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default LoginRegister;
