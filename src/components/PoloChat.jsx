import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, X, ChevronDown, MessageSquare } from 'lucide-react';
import useTripStore from '../store/tripStore';
import { editItinerary } from '../services/gemini';
import Polo from './Polo';

export default function PoloChat({ activeTab, destination }) {
    const { activeItinerary, chatMessages, addChatMessage, setActiveItinerary } = useTripStore();
    const [input, setInput] = useState('');
    const [thinking, setThinking] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const chatEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (expanded) {
            setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
        }
    }, [chatMessages, expanded]);

    const handleSend = async () => {
        if (!input.trim() || thinking) return;
        const userMsg = input.trim();
        setInput('');
        addChatMessage({ role: 'user', text: userMsg });
        setThinking(true);
        setExpanded(true);

        try {
            let contextHint = '';
            if (activeTab === 'lens') {
                contextHint = 'User is on the Lens Guide (photo analysis tab). They may ask about photography or landmarks.';
            } else if (activeTab === 'survival') {
                contextHint = 'User is on the Survival Kit tab. They may ask about local culture, phrases, or safety.';
            }
            const result = await editItinerary(activeItinerary, userMsg, destination, contextHint);
            if (result.updatedItinerary && Array.isArray(result.updatedItinerary)) {
                setActiveItinerary(result.updatedItinerary);
            }
            addChatMessage({
                role: 'assistant',
                text: result.response || "Done! I've updated your itinerary.",
            });
        } catch (error) {
            console.error('Gemini chat failed:', error);
            addChatMessage({
                role: 'assistant',
                text: '⚠️ Something went wrong. Please try again!',
            });
        }
        setThinking(false);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const placeholders = {
        lens: 'Ask Polo about your photo or places…',
        survival: 'Ask about local culture or tips…',
        map: '"Swap the museum for a coffee shop"',
    };

    const unreadCount = chatMessages.filter(m => m.role === 'assistant').length;

    return (
        <div className="border-t-2 border-ink bg-paper relative z-50">
            {/* Expanded chat panel */}
            {expanded && (
                <div className="border-b-2 border-ink">
                    {/* Chat header */}
                    <div
                        className="flex items-center justify-between px-4 py-2 bg-accent-yellow/10 cursor-pointer"
                        onClick={() => setExpanded(false)}
                    >
                        <div className="flex items-center gap-2">
                            <Polo size={20} />
                            <span className="text-sm font-bold">Polo — AI Trip Editor</span>
                            <Sparkles size={11} className="text-accent-orange" />
                        </div>
                        <button className="p-1 hover:bg-ink/5 rounded">
                            <ChevronDown size={16} />
                        </button>
                    </div>

                    {/* Chat messages */}
                    <div className="h-[280px] overflow-y-auto px-4 py-3 space-y-3 bg-paper">
                        {chatMessages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {msg.role === 'assistant' && (
                                    <div className="w-7 h-7 bg-accent-yellow border-2 border-ink flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Bot size={13} />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[80%] px-3 py-2 text-sm leading-relaxed border-2 border-ink ${msg.role === 'user'
                                        ? 'bg-ink text-paper'
                                        : 'bg-paper shadow-brutal-sm'
                                        }`}
                                    dangerouslySetInnerHTML={{
                                        __html: msg.text
                                            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                                            .replace(/\n/g, '<br/>')
                                    }}
                                />
                                {msg.role === 'user' && (
                                    <div className="w-7 h-7 bg-accent-mint border-2 border-ink flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <User size={13} />
                                    </div>
                                )}
                            </div>
                        ))}

                        {thinking && (
                            <div className="flex gap-2 justify-start">
                                <div className="w-7 h-7 bg-accent-yellow border-2 border-ink flex items-center justify-center flex-shrink-0">
                                    <Bot size={13} />
                                </div>
                                <div className="px-3 py-2 text-sm border-2 border-ink bg-paper shadow-brutal-sm flex items-center gap-2">
                                    <div className="flex gap-1">
                                        {[0, 1, 2].map(i => (
                                            <div key={i} className="w-1.5 h-1.5 bg-ink rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                                        ))}
                                    </div>
                                    <span className="text-ink/40 text-xs">Polo is thinking…</span>
                                </div>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>
                </div>
            )}

            {/* Input bar — always visible */}
            <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                    onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 border-ink transition-all cursor-pointer relative ${expanded ? 'bg-accent-yellow shadow-brutal-sm' : 'bg-accent-yellow hover:shadow-brutal-sm'
                        }`}
                    title={expanded ? "Collapse chat" : "Expand chat history"}
                >
                    <Polo size={20} />
                    {!expanded && chatMessages.length > 1 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent-orange border border-ink rounded-full text-[9px] font-black flex items-center justify-center">
                            {chatMessages.length}
                        </span>
                    )}
                </button>
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => { if (chatMessages.length > 1) setExpanded(true); }}
                    placeholder={placeholders[activeTab] || 'Ask Polo anything…'}
                    className="flex-1 px-3 py-2.5 border-2 border-ink text-sm font-medium bg-paper placeholder:text-ink/30 focus:outline-none focus:shadow-brutal-sm transition-shadow min-w-0"
                    disabled={thinking}
                />
                <button
                    onClick={handleSend}
                    className="flex-shrink-0 h-10 px-4 bg-accent-orange border-2 border-ink flex items-center justify-center gap-1.5 hover:shadow-brutal-sm transition-shadow disabled:opacity-30 cursor-pointer font-bold text-xs"
                    disabled={!input.trim() || thinking}
                >
                    <Send size={14} />
                    <span className="hidden sm:inline">Send</span>
                </button>
            </div>
        </div>
    );
}
