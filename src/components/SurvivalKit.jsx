import React, { useState, useEffect } from 'react';
import { Shield, Loader, AlertCircle, Globe, AlertTriangle, BookOpen } from 'lucide-react';
import useTripStore from '../store/tripStore';
import Polo from './Polo';

export default function SurvivalKit({ tripDestination }) {
    const { getSurvivalKit } = useTripStore();
    const [kit, setKit] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!tripDestination) return;
        let cancelled = false;

        const fetchKit = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await getSurvivalKit(tripDestination);
                if (!cancelled) setKit(data);
            } catch (err) {
                if (!cancelled) setError(err.message || 'Failed to generate survival kit');
            }
            if (!cancelled) setLoading(false);
        };

        fetchKit();
        return () => { cancelled = true; };
    }, [tripDestination, getSurvivalKit]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Polo size={40} />
                <p className="text-xs font-bold animate-pulse">Generating survival kit…</p>
                <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 bg-ink rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4">
                <div className="border-2 border-ink p-4 bg-accent-orange/10">
                    <div className="flex items-center gap-2 mb-2">
                        <AlertCircle size={14} className="text-accent-orange" />
                        <span className="text-xs font-bold">Failed to load</span>
                    </div>
                    <p className="text-xs text-ink/60">{error}</p>
                </div>
            </div>
        );
    }

    if (!kit) return null;

    return (
        <div className="p-3 lg:p-5 max-w-3xl mx-auto space-y-4">
            {/* Header */}
            <div className="flex items-center gap-2">
                <div className="bg-accent-mint border-2 border-ink p-1.5">
                    <Shield size={14} />
                </div>
                <div>
                    <h3 className="text-sm font-black">Survival Kit</h3>
                    <p className="text-[10px] text-ink/40">{tripDestination} · AI-generated</p>
                </div>
            </div>

            {/* Cultural Rules */}
            <div>
                <h4 className="text-[10px] font-black uppercase tracking-wider text-ink/50 mb-2 flex items-center gap-1">
                    <Globe size={10} /> Cultural Rules
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(kit.culturalRules || []).map((rule, i) => (
                        <div key={i} className="border-2 border-ink p-2.5 bg-paper hover:bg-accent-yellow/5 transition-colors">
                            <div className="flex items-center gap-1.5 mb-1">
                                <span className="text-sm">{rule.emoji}</span>
                                <span className="text-xs font-bold">{rule.rule}</span>
                            </div>
                            <p className="text-[10px] text-ink/60 leading-snug">{rule.detail}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tourist Traps */}
            <div>
                <h4 className="text-[10px] font-black uppercase tracking-wider text-ink/50 mb-2 flex items-center gap-1">
                    <AlertTriangle size={10} /> Tourist Traps
                </h4>
                <div className="space-y-1.5">
                    {(kit.touristTraps || []).map((trap, i) => (
                        <div key={i} className="border border-ink/30 p-2 bg-accent-orange/5 flex gap-2">
                            <span className="text-xs mt-0.5">⚠️</span>
                            <div>
                                <span className="text-xs font-bold">{trap.name}</span>
                                <p className="text-[10px] text-ink/60 leading-snug">{trap.warning}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Phrasebook */}
            <div>
                <h4 className="text-[10px] font-black uppercase tracking-wider text-ink/50 mb-2 flex items-center gap-1">
                    <BookOpen size={10} /> Phrasebook
                </h4>
                <div className="border-2 border-ink divide-y divide-ink/10">
                    {(kit.phrasebook || []).map((p, i) => (
                        <div key={i} className="flex items-center px-2.5 py-1.5 gap-3 hover:bg-accent-mint/5">
                            <span className="text-xs font-bold flex-shrink-0 w-24">{p.phrase}</span>
                            <span className="text-[10px] text-ink/40 flex-shrink-0">/{p.pronunciation}/</span>
                            <span className="text-[10px] text-ink/60 ml-auto">{p.meaning}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
