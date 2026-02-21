"use client";

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2 } from 'lucide-react';
import { Webtoon } from '@/lib/types';

interface ChatMessage {
    role: 'user' | 'bot';
    content: string;
    recommendations?: { id: string; reason: string; quote: string; webtoon?: Webtoon }[];
}

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([{
        role: 'bot',
        content: "안녕하세요! 원하시는 웹툰 장르나 분위기, 혹은 좋아하는 키워드를 자유롭게 말씀해주세요. (예: 가벼운 분위기의 오피스 로맨스 추천해줘!)"
    }]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen]);

    const fetchWebtoonDetails = async (id: string) => {
        // In a real app we might fetch from a single endpoint. 
        // For MVP, we'll fetch from /api/webtoons and find it, or we could add a specific API.
        // Let's add a quick hack: we already have getWebtoonById on the server, we should add an API for it.
        // Assuming we'll add /api/webtoons/[id] later, or we just pass the full db. 
        // Actually, let's just create an API route for it.
        try {
            const res = await fetch(`/api/webtoons/${id}`);
            if (res.ok) return await res.json();
        } catch (e) { }
        return null;
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })) })
            });

            const data = await res.json();

            // Fetch details for each recommended webtoon
            let recs = data.recommendations || [];
            if (recs.length > 0) {
                recs = await Promise.all(recs.map(async (r: any) => {
                    const wRes = await fetch(`/api/webtoons/${r.id}`);
                    if (wRes.ok) {
                        r.webtoon = await wRes.json();
                    }
                    return r;
                }));
            }

            setMessages(prev => [...prev, {
                role: 'bot',
                content: data.reply,
                recommendations: recs
            }]);
        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'bot',
                content: "죄송해요, 일시적인 오류가 발생했습니다. 다시 시도해주세요!"
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Floating Action Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 ring-4 ring-blue-500/20"
                >
                    <MessageCircle className="w-8 h-8 text-white" />
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 w-[380px] h-[600px] max-h-[80vh] bg-gray-950/95 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5">
                    {/* Header */}
                    <div className="px-5 py-4 bg-gray-900 border-b border-gray-800 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <h3 className="text-white font-bold tracking-wide">Webtoon AI</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-6">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`flex gap-3 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                    {msg.role === 'bot' && (
                                        <div className="w-8 h-8 shrink-0 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                                            <Bot className="w-4 h-4 text-blue-400" />
                                        </div>
                                    )}

                                    <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-tr-sm'
                                        : 'bg-gray-800/80 text-gray-200 rounded-tl-sm border border-white/5'
                                        }`}>
                                        {msg.content}
                                    </div>
                                </div>

                                {/* Recommendations */}
                                {msg.recommendations && msg.recommendations.length > 0 && (
                                    <div className="mt-4 flex gap-3 w-[calc(100%-2.75rem)] ml-11 overflow-x-auto pb-4 snap-x snap-mandatory" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                                        {msg.recommendations.map((rec, idx) => rec.webtoon ? (
                                            <div key={idx} className="shrink-0 w-64 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-lg p-3 group snap-start">
                                                <div className="flex gap-3 mb-3">
                                                    <img src={rec.webtoon.thumbnail} className="w-16 h-24 object-cover rounded-lg shrink-0" alt="thumb" />
                                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                        <h4 className="text-white font-bold line-clamp-1">{rec.webtoon.title}</h4>
                                                        <p className="text-gray-400 text-xs mb-1 line-clamp-1">{rec.webtoon.author}</p>
                                                        <span className="inline-flex max-w-min px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-medium border border-blue-500/20 whitespace-nowrap">
                                                            {rec.webtoon.genres[0]}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 text-xs flex-1 flex flex-col justify-between">
                                                    <div className="bg-blue-950/30 text-blue-200/90 p-2.5 rounded-lg font-medium leading-relaxed">
                                                        💡 {rec.reason}
                                                    </div>
                                                    <div className="bg-gray-800/50 p-2.5 rounded-lg text-gray-400 italic font-serif">
                                                        "{rec.quote}"
                                                    </div>
                                                    <a
                                                        href={`/webtoon/${rec.webtoon.id}`}
                                                        className="block w-full text-center py-2 mt-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors border border-white/5"
                                                    >
                                                        상세페이지 보기
                                                    </a>
                                                </div>
                                            </div>
                                        ) : null)}
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                                    <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                                </div>
                                <div className="px-4 py-3 rounded-2xl bg-gray-800/50 text-gray-400 rounded-tl-sm border border-white/5 flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-gray-900 border-t border-gray-800">
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSend()}
                                placeholder="추천을 부탁해보세요..."
                                className="w-full bg-gray-950 border border-gray-800 rounded-full py-3.5 pl-5 pr-14 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-gray-600"
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading || !input.trim()}
                                className="absolute right-2 p-2 bg-blue-600 disabled:bg-gray-800 text-white rounded-full transition-colors disabled:cursor-not-allowed"
                            >
                                <Send className="w-4 h-4 ml-0.5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
