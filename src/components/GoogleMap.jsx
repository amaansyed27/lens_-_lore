import React, { useCallback, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';
import useTripStore from '../store/tripStore';

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY;

const TYPE_COLORS = {
    landmark: { bg: '#FFD700', glyph: '#1A1A1A' },
    temple: { bg: '#FF9B71', glyph: '#1A1A1A' },
    museum: { bg: '#98D8AA', glyph: '#1A1A1A' },
    cafe: { bg: '#FF9B71', glyph: '#1A1A1A' },
    food: { bg: '#FFD700', glyph: '#1A1A1A' },
    market: { bg: '#98D8AA', glyph: '#1A1A1A' },
    park: { bg: '#98D8AA', glyph: '#1A1A1A' },
    district: { bg: '#FFD700', glyph: '#1A1A1A' },
};

function MapContent({ selectedPin, setSelectedPin }) {
    const map = useMap();
    const { activeItinerary } = useTripStore();
    const boundsSet = useRef(false);

    // Fit bounds to show all pins
    useEffect(() => {
        if (!map || activeItinerary.length === 0) return;

        const bounds = new window.google.maps.LatLngBounds();
        activeItinerary.forEach(stop => {
            bounds.extend({ lat: stop.lat, lng: stop.lng });
        });
        map.fitBounds(bounds, { padding: 60 });
        boundsSet.current = true;
    }, [map, activeItinerary]);

    return (
        <>
            {activeItinerary.map((stop, i) => {
                const colors = TYPE_COLORS[stop.type] || TYPE_COLORS.landmark;
                return (
                    <AdvancedMarker
                        key={stop.id}
                        position={{ lat: stop.lat, lng: stop.lng }}
                        title={stop.name}
                        onClick={() => setSelectedPin(selectedPin === stop.id ? null : stop.id)}
                    >
                        <div className="relative cursor-pointer group">
                            <div
                                className="border-2 border-ink px-2 py-1 font-bold text-xs shadow-brutal-sm flex items-center gap-1 hover:-translate-y-1 transition-transform"
                                style={{ backgroundColor: colors.bg }}
                            >
                                <span className="text-ink font-black">{i + 1}</span>
                                <span className="text-ink truncate max-w-[100px]">{stop.name}</span>
                            </div>
                            <div
                                className="w-0 h-0 mx-auto"
                                style={{
                                    borderLeft: '6px solid transparent',
                                    borderRight: '6px solid transparent',
                                    borderTop: '8px solid #1A1A1A',
                                }}
                            />
                        </div>
                    </AdvancedMarker>
                );
            })}

            {selectedPin && (() => {
                const stop = activeItinerary.find(s => s.id === selectedPin);
                if (!stop) return null;
                return (
                    <InfoWindow
                        position={{ lat: stop.lat, lng: stop.lng }}
                        onCloseClick={() => setSelectedPin(null)}
                    >
                        <div className="p-1 max-w-[200px]">
                            <h4 className="font-bold text-sm mb-1">{stop.name}</h4>
                            <p className="text-xs text-gray-600">{stop.description}</p>
                            <p className="text-xs text-gray-400 mt-1">⏰ {stop.time}</p>
                        </div>
                    </InfoWindow>
                );
            })()}
        </>
    );
}

export default function GoogleMapView({ selectedPin, setSelectedPin }) {
    const { activeItinerary } = useTripStore();

    const defaultCenter = activeItinerary.length > 0
        ? { lat: activeItinerary[0].lat, lng: activeItinerary[0].lng }
        : { lat: 13.75, lng: 100.5 };

    if (!MAPS_KEY) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-accent-mint/5 border-2 border-dashed border-ink/20">
                <div className="text-center p-6">
                    <MapPin size={32} className="mx-auto mb-2 text-ink/30" />
                    <p className="font-bold text-sm text-ink/50">Google Maps API key missing</p>
                    <p className="text-xs text-ink/30">Add VITE_GOOGLE_MAPS_KEY to your .env file</p>
                </div>
            </div>
        );
    }

    return (
        <APIProvider apiKey={MAPS_KEY}>
            <Map
                defaultCenter={defaultCenter}
                defaultZoom={13}
                mapId="lens-lore-map"
                gestureHandling="greedy"
                disableDefaultUI={false}
                className="w-full h-full"
                style={{ width: '100%', height: '100%' }}
            >
                <MapContent selectedPin={selectedPin} setSelectedPin={setSelectedPin} />
            </Map>
        </APIProvider>
    );
}
