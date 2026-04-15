import React, { useState } from 'react';
import axios from 'axios';
import { Send, Bot, User, Sparkles } from 'lucide-react';

const AiAssistant = () => {
    const [messages, setMessages] = useState([
        { role: 'ai', content: "Hello! I am your CCMS Financial Assistant powered by Groq AI. I can help you analyze spending, understand your bills, or give credit tips. How can I assist you today?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setIsLoading(true);

        try {
            // Attempt to hit the real endpoint
            const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/ai/chat`, { message: userMsg });
            setMessages(prev => [...prev, { role: 'ai', content: res.data.response }]);
        } catch (err) {
            console.error("AI chat error", err);
            // Fallback mock response if backend isn't up
            setTimeout(() => {
                setMessages(prev => [...prev, { role: 'ai', content: "I'm currently running in mock mode because the backend server is unreachable. But as an AI, I am here to help you manage your credit efficiently!" }]);
            }, 1000);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[85vh] flex flex-col">
            <div className="mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center">
                    <Sparkles className="text-indigo-400" size={20} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">AI Financial Assistant</h1>
                    <p className="text-sm text-muted-foreground">Powered by Groq's llama3-70b-8192</p>
                </div>
            </div>

            <div className="flex-1 glass-morphism rounded-xl border border-white/10 flex flex-col overflow-hidden shadow-2xl">
                
                {/* Chat History */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messages.map((m, idx) => (
                        <div key={idx} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-slate-700 text-indigo-300'}`}>
                                {m.role === 'user' ? <User size={16}/> : <Bot size={16}/>}
                            </div>
                            <div className={`max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed ${
                                m.role === 'user' 
                                ? 'bg-primary/20 bg-gradient-to-br from-indigo-600/30 to-purple-600/30 border border-indigo-500/20 rounded-tr-none' 
                                : 'bg-secondary/50 border border-white/5 rounded-tl-none'
                            }`}>
                                {m.content}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-700 text-indigo-300 flex items-center justify-center">
                                <Bot size={16}/>
                            </div>
                            <div className="bg-secondary/50 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-white/10 bg-black/20">
                    <form onSubmit={handleSend} className="relative flex items-center">
                        <input 
                            type="text" 
                            className="w-full bg-input/50 border border-white/10 rounded-full py-3 px-5 pr-14 text-sm text-foreground focus:outline-none focus:ring-1 ring-indigo-500 transition-all placeholder:text-muted-foreground"
                            placeholder="Ask about your spending habits, or request a card recommendation..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            disabled={isLoading}
                        />
                        <button 
                            type="submit" 
                            disabled={isLoading || !input.trim()}
                            className="absolute right-2 p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AiAssistant;
