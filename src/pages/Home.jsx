import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, ArrowRight, Zap, Plane, Plus, Loader, Trash2, Globe, Eye, UtensilsCrossed, PartyPopper, ShoppingBag, Camera, Landmark, TreePine, Music, Palette, X, Navigation, Map, Shield, MessageSquare, Sparkles, Bot, Image, Star, ChevronRight } from 'lucide-react';
import useTripStore from '../store/tripStore';
import Polo from '../components/Polo';

const ADVENTURE_TOPICS = [
    { id: 'sightseeing', label: 'Sightseeing', emoji: '🏛️', icon: Eye, description: 'Landmarks & iconic spots' },
    { id: 'food', label: 'Street Food', emoji: '🍜', icon: UtensilsCrossed, description: 'Local eats & hidden gems' },
    { id: 'nightlife', label: 'Nightlife & Party', emoji: '🎉', icon: PartyPopper, description: 'Clubs, bars & festivals' },
    { id: 'shopping', label: 'Shopping', emoji: '🛍️', icon: ShoppingBag, description: 'Markets & boutiques' },
    { id: 'photography', label: 'Photography', emoji: '📸', icon: Camera, description: 'Best photo spots' },
    { id: 'culture', label: 'Culture & History', emoji: '🎭', icon: Landmark, description: 'Museums & heritage' },
    { id: 'nature', label: 'Nature & Parks', emoji: '🌿', icon: TreePine, description: 'Gardens & outdoor trails' },
    { id: 'music', label: 'Live Music', emoji: '🎵', icon: Music, description: 'Concerts & venues' },
    { id: 'art', label: 'Art & Design', emoji: '🎨', icon: Palette, description: 'Galleries & street art' },
];

const FEATURES = [
    {
        icon: Map,
        title: 'AI Trip Planner',
        description: 'Enter any destination — Gemini generates a GPS-pinned itinerary with real places, optimized routes, and time slots.',
        color: 'bg-accent-yellow',
        emoji: '🗺️',
    },
    {
        icon: MessageSquare,
        title: 'Polo Chat Agent',
        description: '"Swap the museum for a coffee shop" — natural language edits with agentic AI. Polo finds real alternatives nearby.',
        color: 'bg-accent-orange',
        emoji: '💬',
    },
    {
        icon: Camera,
        title: 'Lens Guide',
        description: 'Upload a travel photo → Get historical context, camera settings, framing tips, and a unique stylistic filter vibe.',
        color: 'bg-accent-mint',
        emoji: '📸',
    },
    {
        icon: Shield,
        title: 'Survival Kit',
        description: 'Cultural do\'s & don\'ts, tourist trap warnings, and a local phrasebook — all generated for your specific destination.',
        color: 'bg-accent-yellow',
        emoji: '🛡️',
    },
    {
        icon: Zap,
        title: 'Quick Adventure',
        description: 'Uses your live GPS + topic preferences (food, nightlife, art, etc.) to create a spontaneous 4-hour outing.',
        color: 'bg-accent-orange',
        emoji: '⚡',
    },
    {
        icon: Globe,
        title: 'Google Maps',
        description: 'Interactive map with custom markers for each stop. Click a pin to see details. Slide-out mobile timeline.',
        color: 'bg-accent-mint',
        emoji: '🌍',
    },
];

const HOW_IT_WORKS = [
    { step: '01', title: 'Pick a Destination', desc: 'Enter any city or let GPS find you', emoji: '📍' },
    { step: '02', title: 'AI Plans Your Day', desc: 'Gemini creates a real itinerary with GPS pins', emoji: '🤖' },
    { step: '03', title: 'Chat & Customize', desc: '"Add a rooftop bar" — Polo updates instantly', emoji: '💬' },
    { step: '04', title: 'Explore & Capture', desc: 'Follow the map, snap photos, get lens analysis', emoji: '🗺️' },
];

export default function Home() {
    const { trips, startQuickAdventure, createTrip, deleteTrip, loading, loadingMessage, setActiveTrip } = useTripStore();
    const navigate = useNavigate();
    const [showCreate, setShowCreate] = useState(false);
    const [destination, setDestination] = useState('');
    const [duration, setDuration] = useState('4 hours');
    const [preferences, setPreferences] = useState('');
    const [adventureStep, setAdventureStep] = useState(null);
    const [userLocation, setUserLocation] = useState(null);
    const [selectedTopics, setSelectedTopics] = useState([]);

    const handleQuickAdventure = () => {
        if (loading) return;
        setAdventureStep('locating');
        setSelectedTopics([]);
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                    setAdventureStep('topics');
                },
                () => {
                    setUserLocation({ lat: 40.7128, lng: -74.0060 });
                    setAdventureStep('topics');
                },
                { timeout: 10000 }
            );
        } else {
            setUserLocation({ lat: 40.7128, lng: -74.0060 });
            setAdventureStep('topics');
        }
    };

    const toggleTopic = (topicId) => {
        setSelectedTopics(prev =>
            prev.includes(topicId) ? prev.filter(t => t !== topicId) : [...prev, topicId]
        );
    };

    const handleStartAdventure = async () => {
        if (!userLocation || selectedTopics.length === 0) return;
        setAdventureStep(null);
        const topicLabels = selectedTopics.map(id => ADVENTURE_TOPICS.find(t => t.id === id)?.label).filter(Boolean);
        try {
            const tripId = await startQuickAdventure(userLocation.lat, userLocation.lng, topicLabels);
            navigate(`/trip/${tripId}`);
        } catch (err) {
            alert('Failed to generate adventure. Check your Gemini API key.');
        }
    };

    const handleCreateTrip = async (e) => {
        e.preventDefault();
        if (!destination.trim() || loading) return;
        try {
            const tripId = await createTrip(destination, duration, preferences);
            setShowCreate(false);
            setDestination('');
            setPreferences('');
            setActiveTrip(tripId);
            navigate(`/trip/${tripId}`);
        } catch (err) {
            alert('Failed to create trip. Check your Gemini API key.');
        }
    };

    const handleTripClick = (tripId) => {
        setActiveTrip(tripId);
        navigate(`/trip/${tripId}`);
    };

    const handleDeleteTrip = (e, tripId) => {
        e.stopPropagation();
        if (confirm('Delete this trip?')) {
            deleteTrip(tripId);
        }
    };

    return (
        <div className="min-h-screen overflow-x-hidden">
            {/* Loading Overlay */}
            {loading && (
                <div className="fixed inset-0 bg-paper/80 z-50 flex items-center justify-center backdrop-blur-sm">
                    <div className="brutal-card p-8 flex flex-col items-center gap-4 max-w-sm mx-4">
                        <Polo size={64} />
                        <p className="text-sm font-bold text-center">{loadingMessage || 'Working on it...'}</p>
                        <div className="flex gap-1">
                            {[0, 1, 2].map(i => (
                                <div key={i} className="w-2.5 h-2.5 bg-ink rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Adventure Topic Picker Modal */}
            {adventureStep && (
                <div className="fixed inset-0 bg-ink/30 z-40 flex items-center justify-center p-4" onClick={() => setAdventureStep(null)}>
                    <div className="brutal-card p-6 max-w-lg w-full animate-slide-up" onClick={e => e.stopPropagation()}>
                        {adventureStep === 'locating' ? (
                            <div className="flex flex-col items-center py-8 gap-4">
                                <div className="bg-accent-mint border-2 border-ink p-3 animate-pulse">
                                    <Navigation size={24} />
                                </div>
                                <p className="text-sm font-bold">Getting your location...</p>
                                <div className="flex gap-1">
                                    {[0, 1, 2].map(i => (
                                        <div key={i} className="w-2 h-2 bg-ink rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <Polo size={28} />
                                        <h3 className="text-lg font-black">What are you in the mood for?</h3>
                                    </div>
                                    <button onClick={() => setAdventureStep(null)} className="p-1 hover:bg-ink/5 transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>
                                <p className="text-xs text-ink/50 mb-5">Pick one or more — Polo will craft a 4-hour adventure near you</p>

                                <div className="grid grid-cols-3 gap-3 mb-6">
                                    {ADVENTURE_TOPICS.map((topic) => {
                                        const isSelected = selectedTopics.includes(topic.id);
                                        return (
                                            <button
                                                key={topic.id}
                                                onClick={() => toggleTopic(topic.id)}
                                                className={`p-3 border-2 border-ink text-left transition-all cursor-pointer ${isSelected
                                                    ? 'bg-accent-yellow shadow-brutal-sm -translate-x-0.5 -translate-y-0.5'
                                                    : 'bg-paper hover:bg-accent-yellow/10'
                                                    }`}
                                            >
                                                <span className="text-lg">{topic.emoji}</span>
                                                <p className="text-xs font-bold leading-tight mt-1">{topic.label}</p>
                                                <p className="text-[10px] text-ink/40 leading-tight mt-0.5">{topic.description}</p>
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    onClick={handleStartAdventure}
                                    disabled={selectedTopics.length === 0}
                                    className="brutal-btn-yellow w-full flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    <Plane size={16} />
                                    Start Adventure ({selectedTopics.length} selected)
                                </button>
                                {selectedTopics.length === 0 && (
                                    <p className="text-[10px] text-ink/30 text-center mt-2">Select at least one topic to continue</p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Create Trip Modal */}
            {showCreate && (
                <div className="fixed inset-0 bg-ink/30 z-40 flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
                    <div className="brutal-card p-6 max-w-md w-full animate-slide-up" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-2 mb-5">
                            <Globe size={20} />
                            <h3 className="text-lg font-black">Plan a New Trip</h3>
                        </div>
                        <form onSubmit={handleCreateTrip} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-ink/50 block mb-1">Destination</label>
                                <input
                                    type="text"
                                    value={destination}
                                    onChange={(e) => setDestination(e.target.value)}
                                    placeholder="e.g. Tokyo, Japan"
                                    className="w-full px-3 py-2 border-2 border-ink text-sm font-medium bg-paper focus:outline-none focus:shadow-brutal-sm"
                                    autoFocus
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-ink/50 block mb-1">Duration</label>
                                <select
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    className="w-full px-3 py-2 border-2 border-ink text-sm font-medium bg-paper focus:outline-none cursor-pointer"
                                >
                                    <option value="2 hours">2 Hours</option>
                                    <option value="4 hours">4 Hours</option>
                                    <option value="6 hours">6 Hours</option>
                                    <option value="full day">Full Day</option>
                                    <option value="2 days">2 Days</option>
                                    <option value="3 days">3 Days</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-ink/50 block mb-1">Preferences (optional)</label>
                                <input
                                    type="text"
                                    value={preferences}
                                    onChange={(e) => setPreferences(e.target.value)}
                                    placeholder="e.g. street food, temples, photography spots"
                                    className="w-full px-3 py-2 border-2 border-ink text-sm font-medium bg-paper focus:outline-none focus:shadow-brutal-sm"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button type="submit" disabled={loading} className="brutal-btn-yellow flex-1 flex items-center justify-center gap-2">
                                    {loading ? <Loader size={16} className="animate-spin" /> : <Plane size={16} />}
                                    Generate with AI
                                </button>
                                <button type="button" onClick={() => setShowCreate(false)} className="brutal-btn bg-paper">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════ */}
            {/*             HERO SECTION            */}
            {/* ═══════════════════════════════════ */}
            <section className="relative px-5 pt-10 pb-16 md:pt-16 md:pb-20 max-w-6xl mx-auto">
                <div className="flex flex-col lg:flex-row items-center gap-10">
                    {/* Left: Text */}
                    <div className="flex-1 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 border-2 border-ink bg-accent-mint text-xs font-bold mb-5 shadow-brutal-sm">
                            <Sparkles size={13} />
                            POWERED BY GEMINI 3 FLASH
                        </div>

                        <h2 className="text-4xl sm:text-5xl md:text-6xl font-black leading-[1.1] mb-5">
                            Travel Smarter,<br />
                            <span className="bg-accent-yellow px-2 py-1 inline-block -rotate-1 shadow-brutal-sm">See Deeper.</span>
                        </h2>

                        <p className="text-base sm:text-lg text-ink/60 mb-8 max-w-lg mx-auto lg:mx-0">
                            Tell Polo where you want to go — it plans your trip, maps every stop, analyzes your photos, and gives you a local survival kit. All with real Gemini AI.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                            <button
                                onClick={handleQuickAdventure}
                                disabled={loading}
                                className="brutal-btn-yellow text-base sm:text-lg flex items-center justify-center gap-3 group disabled:opacity-50"
                            >
                                <Zap size={20} className="group-hover:scale-110 transition-transform" />
                                Quick Adventure
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={() => setShowCreate(true)}
                                disabled={loading}
                                className="brutal-btn-mint text-base sm:text-lg flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                <Plus size={20} />
                                Plan a Trip
                            </button>
                        </div>

                        {/* Quick stats */}
                        <div className="flex gap-6 mt-8 justify-center lg:justify-start">
                            {[
                                { label: 'AI-Generated', value: 'Real Places' },
                                { label: 'Chat Edits', value: 'Natural Language' },
                                { label: 'Vision', value: 'Photo Analysis' },
                            ].map((stat, i) => (
                                <div key={i} className="text-center lg:text-left">
                                    <p className="text-xs font-black text-accent-orange">{stat.value}</p>
                                    <p className="text-[10px] text-ink/30 font-semibold uppercase">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Polo showcase card */}
                    <div className="flex-shrink-0 relative">
                        <div className="brutal-card p-8 bg-accent-yellow/5 relative overflow-hidden">
                            <Polo size={140} />
                            {/* Floating badges around Polo */}
                            <div className="absolute top-3 right-3 bg-accent-orange border-2 border-ink px-2 py-1 text-xs font-bold shadow-brutal-sm">
                                Meet Polo! ✈️
                            </div>
                            <div className="absolute bottom-3 left-3 bg-accent-mint border-2 border-ink px-2 py-1 text-[10px] font-bold shadow-brutal-sm flex items-center gap-1">
                                <Bot size={10} /> AI Travel Buddy
                            </div>
                        </div>
                        {/* Decorative dots */}
                        <div className="absolute -bottom-4 -right-4 grid grid-cols-3 gap-1">
                            {Array(9).fill(0).map((_, i) => (
                                <div key={i} className="w-2 h-2 bg-ink/10 rounded-full" />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════ */}
            {/*          HOW IT WORKS               */}
            {/* ═══════════════════════════════════ */}
            <section className="px-5 py-12 bg-ink/[0.02]">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-10">
                        <h3 className="text-2xl md:text-3xl font-black mb-2">How It Works</h3>
                        <p className="text-sm text-ink/40">From idea to adventure in under 30 seconds</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {HOW_IT_WORKS.map((item, i) => (
                            <div key={i} className="brutal-card p-5 text-center relative group hover:-translate-y-1 transition-transform">
                                <div className="text-3xl mb-3">{item.emoji}</div>
                                <div className="absolute top-2 left-2 text-[10px] font-black text-ink/20">{item.step}</div>
                                <h4 className="text-sm font-bold mb-1">{item.title}</h4>
                                <p className="text-xs text-ink/50">{item.desc}</p>
                                {i < HOW_IT_WORKS.length - 1 && (
                                    <ChevronRight size={14} className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 text-ink/20" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════ */}
            {/*           FEATURES GRID             */}
            {/* ═══════════════════════════════════ */}
            <section className="px-5 py-14 max-w-6xl mx-auto">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 border-2 border-ink bg-accent-yellow text-xs font-bold mb-3 shadow-brutal-sm">
                        <Star size={12} />
                        FEATURES
                    </div>
                    <h3 className="text-2xl md:text-3xl font-black mb-2">Everything You Need to Explore</h3>
                    <p className="text-sm text-ink/40 max-w-md mx-auto">Six AI-powered tools that work together to make every trip unforgettable</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {FEATURES.map((feature, i) => {
                        const Icon = feature.icon;
                        return (
                            <div
                                key={i}
                                className="brutal-card p-6 group hover:-translate-y-1 hover:shadow-[6px_6px_0px_#1A1A1A] transition-all"
                            >
                                <div className="flex items-start gap-3 mb-3">
                                    <div className={`${feature.color} border-2 border-ink p-2.5 shadow-brutal-sm group-hover:shadow-none transition-shadow`}>
                                        <Icon size={18} />
                                    </div>
                                    <span className="text-2xl">{feature.emoji}</span>
                                </div>
                                <h4 className="text-lg font-black mb-2">{feature.title}</h4>
                                <p className="text-sm text-ink/50 leading-relaxed">{feature.description}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ═══════════════════════════════════ */}
            {/*          TECH BADGES BAR            */}
            {/* ═══════════════════════════════════ */}
            <section className="px-5 py-8 border-y-2 border-ink/10 bg-ink/[0.02]">
                <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-4">
                    {[
                        { label: 'Gemini 3 Flash', color: 'bg-accent-yellow' },
                        { label: 'Google Maps API', color: 'bg-accent-mint' },
                        { label: 'React 19', color: 'bg-accent-orange' },
                        { label: 'Zustand', color: 'bg-accent-yellow' },
                        { label: 'Tailwind CSS', color: 'bg-accent-mint' },
                        { label: 'Vite', color: 'bg-accent-orange' },
                    ].map((tech, i) => (
                        <div key={i} className={`${tech.color} border-2 border-ink px-3 py-1.5 text-xs font-bold shadow-brutal-sm`}>
                            {tech.label}
                        </div>
                    ))}
                </div>
            </section>

            {/* ═══════════════════════════════════ */}
            {/*            YOUR TRIPS               */}
            {/* ═══════════════════════════════════ */}
            <section className="px-5 py-12 max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-6">
                    <h3 className="text-2xl font-black">Your Trips</h3>
                    <div className="h-0.5 flex-1 bg-ink/10"></div>
                    <span className="text-sm font-bold text-ink/40">{trips.length} saved</span>
                </div>

                {trips.length === 0 ? (
                    <div className="brutal-card p-12 text-center border-dashed">
                        <Polo size={48} className="mx-auto mb-4" />
                        <p className="text-lg font-bold mb-1">No trips yet!</p>
                        <p className="text-sm text-ink/40 mb-4">Create your first AI-powered trip or start a quick adventure above.</p>
                        <div className="flex gap-3 justify-center">
                            <button onClick={() => setShowCreate(true)} className="brutal-btn-yellow text-sm flex items-center gap-2">
                                <Plus size={16} />
                                Create Trip
                            </button>
                            <button onClick={handleQuickAdventure} className="brutal-btn-mint text-sm flex items-center gap-2">
                                <Zap size={16} />
                                Quick Adventure
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {trips.map((trip, i) => (
                            <button
                                key={trip.id}
                                onClick={() => handleTripClick(trip.id)}
                                className="ticket-card text-left p-0 group relative cursor-pointer"
                                style={{ animationDelay: `${i * 80}ms` }}
                            >
                                <div
                                    onClick={(e) => handleDeleteTrip(e, trip.id)}
                                    className="absolute top-2 right-10 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-paper border border-ink/20 p-1 hover:bg-accent-orange cursor-pointer"
                                >
                                    <Trash2 size={12} />
                                </div>

                                <div className="p-5 pr-10">
                                    <div className="flex items-start justify-between mb-3">
                                        <span className="text-3xl">{trip.coverEmoji}</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-ink/40 border border-ink/20 px-1.5 py-0.5">
                                            BOARDING PASS
                                        </span>
                                    </div>

                                    <h4 className="text-lg font-extrabold mb-1 group-hover:text-accent-orange transition-colors">
                                        {trip.name}
                                    </h4>
                                    <div className="flex items-center gap-1.5 text-sm text-ink/60 mb-3">
                                        <MapPin size={13} />
                                        {trip.destination}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-dashed border-ink/20">
                                        <div className="flex items-center gap-1 text-xs font-semibold text-ink/50">
                                            <Clock size={12} />
                                            {trip.duration}
                                        </div>
                                        <div className="text-xs font-bold text-ink/40">
                                            {trip.date}
                                        </div>
                                    </div>

                                    <div className="mt-3 flex gap-1">
                                        {(trip.itinerary || []).map((_, j) => (
                                            <div key={j} className="w-2 h-2 rounded-full bg-ink/20" title={`Stop ${j + 1}`} />
                                        ))}
                                    </div>
                                </div>

                                <div className="absolute right-0 top-0 bottom-0 w-7 flex items-center justify-center">
                                    <ArrowRight size={14} className="text-ink/20 group-hover:text-ink/60 transition-colors" />
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </section>

            {/* ═══════════════════════════════════ */}
            {/*              CTA BANNER             */}
            {/* ═══════════════════════════════════ */}
            <section className="px-5 py-12 max-w-6xl mx-auto">
                <div className="brutal-card p-8 md:p-12 bg-accent-yellow/10 text-center relative overflow-hidden">
                    <div className="absolute top-4 right-4 opacity-10">
                        <Polo size={100} />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-black mb-3 relative">
                        Ready to Explore? 🌍
                    </h3>
                    <p className="text-sm text-ink/50 mb-6 max-w-md mx-auto relative">
                        Let Polo plan your next adventure. Just pick a destination and let Gemini AI do the rest.
                    </p>
                    <div className="flex gap-3 justify-center relative">
                        <button
                            onClick={handleQuickAdventure}
                            disabled={loading}
                            className="brutal-btn-yellow text-sm flex items-center gap-2"
                        >
                            <Zap size={16} />
                            Quick Adventure
                        </button>
                        <button
                            onClick={() => setShowCreate(true)}
                            disabled={loading}
                            className="brutal-btn bg-paper text-sm flex items-center gap-2"
                        >
                            <Plus size={16} />
                            Plan Trip
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="px-5 py-8 border-t-2 border-ink/10 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                    <Polo size={20} />
                    <span className="text-sm font-bold">Lens & Lore</span>
                </div>
                <p className="text-xs text-ink/30 font-medium">
                    Built with ♥ and Gemini 3 Flash · Hackathon 2025
                </p>
            </footer>
        </div>
    );
}
