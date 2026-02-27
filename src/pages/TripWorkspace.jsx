import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Map, Camera, Shield } from 'lucide-react';
import useTripStore from '../store/tripStore';
import MapEditor from '../components/MapEditor';
import LensGuide from '../components/LensGuide';
import SurvivalKit from '../components/SurvivalKit';
import PoloChat from '../components/PoloChat';

const TABS = [
    { id: 'map', label: 'Map & Editor', shortLabel: 'Map', icon: Map },
    { id: 'lens', label: 'Lens Guide', shortLabel: 'Lens', icon: Camera },
    { id: 'survival', label: 'Survival Kit', shortLabel: 'Kit', icon: Shield },
];

export default function TripWorkspace() {
    const [activeTab, setActiveTab] = useState('map');
    const { id } = useParams();
    const navigate = useNavigate();
    const { activeTripId, setActiveTrip, trips } = useTripStore();

    useEffect(() => {
        const trip = trips.find(t => t.id === id);
        if (trip) {
            setActiveTrip(id, true); // forceRestore = true to always load chat
        } else {
            navigate('/');
        }
    }, [id]);

    const activeTrip = trips.find(t => t.id === id);
    if (!activeTrip) return null;

    return (
        <div className="h-full flex flex-col overflow-hidden">
            {/* Tab bar with trip info */}
            <div className="flex-shrink-0 flex items-center border-b-2 border-ink bg-paper">
                {/* Trip badge */}
                <div className="flex items-center gap-2 px-3 py-2 border-r-2 border-ink bg-accent-yellow/10 flex-shrink-0">
                    <span className="text-lg">{activeTrip.coverEmoji}</span>
                    <div className="hidden sm:block min-w-0">
                        <p className="text-xs font-bold truncate max-w-[140px]">{activeTrip.destination}</p>
                        <p className="text-[10px] text-ink/40">{activeTrip.duration}</p>
                    </div>
                </div>

                {/* Tabs */}
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${isActive
                                    ? 'bg-accent-yellow'
                                    : 'hover:bg-accent-yellow/10'
                                }`}
                        >
                            <Icon size={15} />
                            <span className="hidden sm:inline">{tab.label}</span>
                            <span className="sm:hidden">{tab.shortLabel}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab content */}
            <div className="flex-1 min-h-0 overflow-hidden">
                {activeTab === 'map' && <MapEditor />}
                {activeTab === 'lens' && (
                    <div className="h-full overflow-y-auto">
                        <LensGuide />
                    </div>
                )}
                {activeTab === 'survival' && (
                    <div className="h-full overflow-y-auto">
                        <SurvivalKit tripDestination={activeTrip.destination} />
                    </div>
                )}
            </div>

            {/* Global chat */}
            <div className="flex-shrink-0">
                <PoloChat activeTab={activeTab} destination={activeTrip.destination} />
            </div>
        </div>
    );
}
