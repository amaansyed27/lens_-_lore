import React, { useState } from 'react';
import { Clock, Coffee, Landmark, ShoppingBag, UtensilsCrossed, TreePine, MapPin, List, X, ChevronRight } from 'lucide-react';
import useTripStore from '../store/tripStore';
import GoogleMapView from './GoogleMap';

const TYPE_ICONS = {
    landmark: Landmark, temple: Landmark, museum: Landmark,
    cafe: Coffee, food: UtensilsCrossed, market: ShoppingBag,
    district: MapPin, park: TreePine, nightlife: MapPin, default: MapPin,
};

const TYPE_COLORS = {
    landmark: 'bg-accent-yellow', temple: 'bg-accent-orange', museum: 'bg-accent-mint',
    cafe: 'bg-accent-orange', food: 'bg-accent-yellow', market: 'bg-accent-mint',
    district: 'bg-accent-yellow', park: 'bg-accent-mint', nightlife: 'bg-accent-orange',
};

export default function MapEditor() {
    const { activeItinerary } = useTripStore();
    const [selectedPin, setSelectedPin] = useState(null);
    const [showTimeline, setShowTimeline] = useState(false);

    return (
        <div className="flex flex-col lg:flex-row h-full">
            {/* Map */}
            <div className="flex-1 relative min-h-[250px]">
                <div className="absolute inset-0">
                    <GoogleMapView selectedPin={selectedPin} setSelectedPin={setSelectedPin} />
                </div>

                {/* Mobile: floating button */}
                <button
                    onClick={() => setShowTimeline(true)}
                    className="lg:hidden absolute top-3 right-3 z-10 bg-paper border-2 border-ink px-3 py-2 flex items-center gap-2 text-sm font-bold shadow-brutal-sm"
                >
                    <List size={16} />
                    {activeItinerary.length} stops
                </button>
            </div>

            {/* Timeline — desktop: sidebar. Mobile: overlay */}
            {/* Mobile overlay backdrop */}
            {showTimeline && (
                <div className="lg:hidden fixed inset-0 z-30 bg-ink/30" onClick={() => setShowTimeline(false)} />
            )}

            <div className={`
                fixed lg:static top-0 right-0 bottom-0 z-40 
                bg-paper border-l-2 border-ink
                w-[300px] lg:w-[320px]
                transition-transform duration-200 lg:transition-none
                ${showTimeline ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
                flex flex-col
            `}>
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink/10 flex-shrink-0">
                    <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-ink/60">
                        <Clock size={12} />
                        Itinerary
                    </h3>
                    <button onClick={() => setShowTimeline(false)} className="lg:hidden p-1 hover:bg-ink/5">
                        <X size={16} />
                    </button>
                </div>

                {/* Stops */}
                <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2">
                    {activeItinerary.length === 0 ? (
                        <div className="text-center py-8 text-ink/30">
                            <MapPin size={20} className="mx-auto mb-2" />
                            <p className="text-xs font-medium">No stops yet</p>
                        </div>
                    ) : (
                        <div className="space-y-0">
                            {activeItinerary.map((stop, i) => {
                                const PinIcon = TYPE_ICONS[stop.type] || TYPE_ICONS.default;
                                const pinColor = TYPE_COLORS[stop.type] || 'bg-paper';

                                return (
                                    <div
                                        key={stop.id}
                                        className="flex gap-2.5 cursor-pointer hover:bg-accent-yellow/5 -mx-1 px-1 py-1 rounded transition-colors"
                                        onClick={() => {
                                            setSelectedPin(selectedPin === stop.id ? null : stop.id);
                                            setShowTimeline(false);
                                        }}
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className={`${pinColor} border-2 border-ink w-7 h-7 flex items-center justify-center flex-shrink-0`}>
                                                <PinIcon size={12} />
                                            </div>
                                            {i < activeItinerary.length - 1 && (
                                                <div className="w-0.5 h-full min-h-[28px] bg-ink/15"></div>
                                            )}
                                        </div>
                                        <div className="pb-3 flex-1 min-w-0">
                                            <span className="text-[10px] font-bold text-ink/40">{stop.time}</span>
                                            <h4 className="font-bold text-sm leading-tight truncate">{stop.name}</h4>
                                            <p className="text-xs text-ink/50 line-clamp-1">{stop.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
