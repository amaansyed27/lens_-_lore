import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader, X, ChevronUp } from 'lucide-react';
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

    return (
        <div className="border-t-2 border-ink bg-paper">
            {/* Expanded chat panel */}
            {expanded && (
                <div className="relative border-b border-ink/10">
                    <div className="flex items-center justify-between px-3 py-1.5 bg-accent-yellow/10">
                        <div className="flex items-center gap-1.5">
                            <Polo size={18} />
                            <span className="text-xs font-bold">Polo Chat</span>
                            <Sparkles size={10} className="text-accent-orange" />
                        </div>
                        <button onClick={() => setExpanded(false)} className="p-1 hover:bg-ink/5 rounded">
                            <X size={14} />
                        </button>
                    </div>

                    <div className="h-[240px] overflow-y-auto px-3 py-2 space-y-2.5">
                        {chatMessages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                {msg.role === 'assistant' && (
                                    <div className="w-6 h-6 bg-accent-yellow border border-ink flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Bot size={11} />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[80%] px-3 py-2 text-sm leading-relaxed border border-ink ${msg.role === 'user'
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
                                    <div className="w-6 h-6 bg-accent-mint border border-ink flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <User size={11} />
                                    </div>
                                )}
                            </div>
                        ))}

                        {thinking && (
                            <div className="flex gap-2 justify-start">
                                <div className="w-6 h-6 bg-accent-yellow border border-ink flex items-center justify-center flex-shrink-0">
                                    <Bot size={11} />
                                </div>
                                <div className="px-3 py-2 text-sm border border-ink bg-paper shadow-brutal-sm flex items-center gap-2">
                                    <div className="flex gap-1">
                                        {[0, 1, 2].map(i => (
                                            <div key={i} className="w-1.5 h-1.5 bg-ink rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                                        ))}
                                    </div>
                                    <span className="text-ink/40 text-xs">Thinking…</span>
                                </div>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>
                </div>
            )}

            {/* Input bar — always visible */}
            <div className="flex items-center gap-2 px-3 py-2">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-accent-yellow border-2 border-ink hover:shadow-brutal-sm transition-shadow"
                    title={expanded ? "Collapse chat" : "Expand chat"}
                >
                    {expanded ? <ChevronUp size={14} /> : <Polo size={16} />}
                </button>
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholders[activeTab] || 'Ask Polo anything…'}
                    className="flex-1 px-3 py-2 border-2 border-ink text-sm font-medium bg-paper placeholder:text-ink/30 focus:outline-none focus:shadow-brutal-sm transition-shadow min-w-0"
                    disabled={thinking}
                />
                <button
                    onClick={handleSend}
                    className="flex-shrink-0 w-9 h-9 bg-accent-orange border-2 border-ink flex items-center justify-center hover:shadow-brutal-sm transition-shadow disabled:opacity-30"
                    disabled={!input.trim() || thinking}
                >
                    <Send size={15} />
                </button>
            </div>
        </div>
    );
}
