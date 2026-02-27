import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateItinerary, generateQuickAdventure, generateSurvivalKit } from '../services/gemini';

const useTripStore = create(
    persist(
        (set, get) => ({
            trips: [],
            activeItinerary: [],
            activeTripId: null,
            chatMessages: [],
            chatHistoryByTrip: {},
            survivalKitCache: {},
            loading: false,
            loadingMessage: '',

            setLoading: (loading, message = '') => set({ loading, loadingMessage: message }),

            // Set a trip as active (or restore on mount)
            setActiveTrip: (tripId, forceRestore = false) => {
                const state = get();
                const trip = state.trips.find(t => t.id === tripId);
                if (!trip) return;

                // Save current chat before switching
                const updatedHistory = { ...state.chatHistoryByTrip };
                if (state.activeTripId && state.chatMessages.length > 0) {
                    updatedHistory[state.activeTripId] = state.chatMessages;
                }

                // Skip if same trip and already has messages (unless force)
                if (state.activeTripId === tripId && state.chatMessages.length > 0 && !forceRestore) return;

                // Restore chat for this trip
                const savedChat = updatedHistory[tripId] || [
                    {
                        id: 'welcome',
                        role: 'assistant',
                        text: `Welcome to your ${trip.name}! 🗺️ I'm Polo — try "Add a rooftop bar" or "Swap museum for coffee shop"`,
                    },
                ];

                set({
                    activeTripId: tripId,
                    activeItinerary: [...trip.itinerary],
                    chatMessages: savedChat,
                    chatHistoryByTrip: updatedHistory,
                });
            },

            setActiveItinerary: (itinerary) => {
                set({ activeItinerary: itinerary });
                const { activeTripId, trips } = get();
                if (activeTripId) {
                    set({ trips: trips.map(t => t.id === activeTripId ? { ...t, itinerary } : t) });
                }
            },

            createTrip: async (destination, duration, preferences) => {
                set({ loading: true, loadingMessage: `Polo is planning your ${destination} trip...` });
                try {
                    const trip = await generateItinerary(destination, duration, preferences);
                    set((state) => ({
                        trips: [...state.trips, trip],
                        loading: false,
                        loadingMessage: '',
                    }));
                    return trip.id;
                } catch (error) {
                    console.error('Failed to create trip:', error);
                    set({ loading: false, loadingMessage: '' });
                    throw error;
                }
            },

            startQuickAdventure: async (lat, lng, topics = []) => {
                set({ loading: true, loadingMessage: 'Polo is discovering hidden gems near you...' });
                try {
                    const trip = await generateQuickAdventure(lat, lng, topics);
                    const welcomeMsg = [{
                        id: 'welcome',
                        role: 'assistant',
                        text: `Your adventure in **${trip.destination}** is ready! 🧭 Ask me to swap anything!`,
                    }];
                    set((state) => ({
                        trips: [...state.trips, trip],
                        activeTripId: trip.id,
                        activeItinerary: trip.itinerary,
                        chatMessages: welcomeMsg,
                        chatHistoryByTrip: { ...state.chatHistoryByTrip, [trip.id]: welcomeMsg },
                        loading: false,
                        loadingMessage: '',
                    }));
                    return trip.id;
                } catch (error) {
                    console.error('Failed to start adventure:', error);
                    set({ loading: false, loadingMessage: '' });
                    throw error;
                }
            },

            deleteTrip: (tripId) => {
                set((state) => {
                    const newHistory = { ...state.chatHistoryByTrip };
                    delete newHistory[tripId];
                    return {
                        trips: state.trips.filter(t => t.id !== tripId),
                        chatHistoryByTrip: newHistory,
                        ...(state.activeTripId === tripId ? { activeTripId: null, activeItinerary: [], chatMessages: [] } : {}),
                    };
                });
            },

            addChatMessage: (message) => {
                set((state) => {
                    const newMessages = [...state.chatMessages, { id: `msg-${Date.now()}-${Math.random()}`, ...message }];
                    return {
                        chatMessages: newMessages,
                        chatHistoryByTrip: state.activeTripId
                            ? { ...state.chatHistoryByTrip, [state.activeTripId]: newMessages }
                            : state.chatHistoryByTrip,
                    };
                });
            },

            getSurvivalKit: async (destination) => {
                const cached = get().survivalKitCache[destination];
                if (cached) return cached;
                const kit = await generateSurvivalKit(destination);
                set((state) => ({ survivalKitCache: { ...state.survivalKitCache, [destination]: kit } }));
                return kit;
            },
        }),
        {
            name: 'lens-lore-storage',
            partialize: (state) => ({
                trips: state.trips,
                survivalKitCache: state.survivalKitCache,
                chatHistoryByTrip: state.chatHistoryByTrip,
                activeTripId: state.activeTripId,
                chatMessages: state.chatMessages,
            }),
        }
    )
);

export default useTripStore;
