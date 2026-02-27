import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

// Generate a full itinerary for a destination
export async function generateItinerary(destination, duration = '4 hours', preferences = '') {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a travel itinerary for ${destination} lasting ${duration}.${preferences ? ` Preferences: ${preferences}` : ''}`,
    config: {
      systemInstruction: `You are Polo, an expert travel planner AI. Generate detailed travel itineraries with real places.
Return ONLY valid JSON (no markdown fencing) in this exact format:
{
  "name": "Trip name (creative, short)",
  "destination": "City, Country",
  "duration": "${duration}",
  "coverEmoji": "country flag emoji",
  "itinerary": [
    {
      "name": "Real place name",
      "type": "landmark|temple|museum|cafe|food|market|park|district",
      "lat": 13.7563,
      "lng": 100.5018,
      "time": "10:00",
      "description": "2-sentence description of why to visit and what to expect"
    }
  ]
}
Generate 4-6 stops with REAL place names, ACCURATE GPS coordinates, and realistic time scheduling.
Types must be one of: landmark, temple, museum, cafe, food, market, park, district.`,
      responseMimeType: 'application/json',
    },
  });

  const data = JSON.parse(response.text);
  // Ensure IDs
  data.itinerary = data.itinerary.map((stop, i) => ({
    ...stop,
    id: `stop-${Date.now()}-${i}`,
  }));
  data.id = `trip-${Date.now()}`;
  data.date = new Date().toISOString().split('T')[0];
  return data;
}

// Agentic edit: Gemini interprets user command and returns updated itinerary
export async function editItinerary(currentItinerary, userCommand, destination, contextHint = '') {
  const itineraryJson = JSON.stringify(currentItinerary, null, 2);

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Current itinerary for ${destination}:\n${itineraryJson}\n\nUser command: "${userCommand}"`,
    config: {
      systemInstruction: `You are Polo, an agentic travel assistant for ${destination}. You can help with itinerary edits, answer travel questions, give photography advice, explain cultural customs, and more.
${contextHint ? `\nContext: ${contextHint}\n` : ''}
Rules for itinerary modifications:
- If they say "change X to Y" or "replace X with Y", find the matching stop and replace it with a real place matching Y. Update name, type, description, and REAL lat/lng coordinates for the new place.
- If they say "add X" or "include X", add a new real place to the itinerary with accurate coordinates.
- If they say "remove X" or "delete X", remove that stop.
- Keep all unchanged stops exactly as they are (same id, coordinates, etc).
- For any NEW or CHANGED stops, use REAL place names and ACCURATE GPS coordinates near ${destination}.

If the user asks a QUESTION (not an itinerary edit), just answer it helpfully without modifying the itinerary. Return the itinerary unchanged.

Return ONLY valid JSON (no markdown fencing) in this exact format:
{
  "updatedItinerary": [...array of all stops, unchanged if no edit was requested...],
  "response": "Friendly message (use **bold** for emphasis)"
}
Each stop must have: id, name, type, lat, lng, time, description.
Types must be one of: landmark, temple, museum, cafe, food, market, park, district, nightlife.`,
      responseMimeType: 'application/json',
    },
  });

  return JSON.parse(response.text);
}

// Analyze a photo with Gemini Vision
export async function analyzePhoto(base64Data, mimeType) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      {
        text: 'Analyze this travel photo.',
      },
    ],
    config: {
      systemInstruction: `You are Polo, a travel photography expert and cultural historian. Analyze the uploaded travel photo and provide:
1. A fascinating historical or cultural fact about what you see (2-3 sentences)
2. Optimal camera settings for recreating this shot
3. Professional framing and composition advice based on the visible lighting conditions (2-3 sentences)
4. A one-line description of the current lighting conditions
5. Based on this location's history, suggest a stylistic filter vibe. Give it a creative name, a CSS-compatible color overlay (rgba), and a 1-sentence explanation of why this filter matches the location's history.

Return ONLY valid JSON (no markdown fencing) in this exact format:
{
  "historicalFact": "...",
  "cameraSettings": { "iso": 100, "aperture": "f/2.8", "shutter": "1/500s", "focalLength": "24mm" },
  "framingAdvice": "...",
  "lighting": "...",
  "filterVibe": { "name": "Golden Dynasty", "overlay": "rgba(218, 165, 32, 0.25)", "description": "Why this filter matches the history" }
}`,
      responseMimeType: 'application/json',
    },
  });

  return JSON.parse(response.text);
}

// Generate survival kit for a destination
export async function generateSurvivalKit(destination) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a local survival kit for travelers visiting ${destination}.`,
    config: {
      systemInstruction: `You are Polo, a culturally-savvy travel guide. Generate a practical "Local Survival Kit" for travelers.

Return ONLY valid JSON (no markdown fencing) in this exact format:
{
  "culturalRules": [
    { "emoji": "🪙", "rule": "Short rule title", "detail": "1-2 sentence explanation of why this matters" }
  ],
  "touristTraps": [
    { "name": "Trap name", "warning": "1-2 sentence warning explaining the scam and how to avoid it" }
  ],
  "phrasebook": [
    { "phrase": "Local word", "pronunciation": "phonetic pronunciation", "meaning": "English meaning" }
  ]
}

Generate exactly:
- 3 cultural rules with relevant emojis (real, specific customs for this destination)
- 2 tourist traps (real, well-known scams or overpriced spots in this area)
- 5 essential phrases in the local language with accurate pronunciation`,
      responseMimeType: 'application/json',
    },
  });

  return JSON.parse(response.text);
}

// Generate itinerary from geolocation (Quick Adventure) with topic preferences
export async function generateQuickAdventure(lat, lng, topics = []) {
  const topicStr = topics.length > 0
    ? `The user is interested in: ${topics.join(', ')}. Focus the itinerary on these themes.`
    : '';

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a quick 4-hour adventure itinerary for a traveler currently at coordinates: latitude ${lat}, longitude ${lng}. ${topicStr}`,
    config: {
      systemInstruction: `You are Polo, an expert travel planner. The user wants a spontaneous 4-hour adventure near their current location.
First, determine which city/area corresponds to the given GPS coordinates. Then create a fun, walkable itinerary with 4-5 real nearby places that match their interests.

Return ONLY valid JSON (no markdown fencing) in this exact format:
{
  "name": "Creative adventure name that reflects the chosen themes",
  "destination": "City/Area Name",
  "duration": "4 hours",
  "coverEmoji": "relevant emoji",
  "itinerary": [
    {
      "name": "Real place name",
      "type": "landmark|temple|museum|cafe|food|market|park|district|nightlife",
      "lat": actual_latitude,
      "lng": actual_longitude,
      "time": "HH:MM",
      "description": "2-sentence description"
    }
  ]
}
Use REAL places with ACCURATE GPS coordinates near the given location. Start times from the current hour.
Types must be one of: landmark, temple, museum, cafe, food, market, park, district, nightlife.`,
      responseMimeType: 'application/json',
    },
  });

  const data = JSON.parse(response.text);
  data.itinerary = data.itinerary.map((stop, i) => ({
    ...stop,
    id: `stop-${Date.now()}-${i}`,
  }));
  data.id = `trip-adventure-${Date.now()}`;
  data.date = new Date().toISOString().split('T')[0];
  return data;
}

