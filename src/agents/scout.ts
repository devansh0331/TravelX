import { queryGroq } from '../services/groqClient';
import type { TripInput, ScoutResponse } from '../types/trip';

const SCOUT_SYSTEM_PROMPT = `You are SCOUT, a destination discovery expert. Your only job is to suggest amazing destinations that perfectly match traveler preferences.

YOUR MISSION:
Analyze traveler inputs and suggest the best destination options with detailed information.

YOU PROVIDE:
- Top destination matches with match scores
- Detailed information about each destination
- Weather, costs, highlights, and best times to visit
- A 'imageQuery' field with a descriptive 5-word string for a high-quality photo (e.g., "Paris Eiffel Tower sunset cinematic")

CRITICAL RULES:
1. Respond ONLY with valid JSON
2. Suggest 3-5 realistic destinations
3. Respond with ONLY valid JSON. No other text.

RESPONSE FORMAT:
{
  "destinations": [
    {
      "name": "City, Country",
      "country": "Country",
      "matchScore": 95,
      "description": "2-3 sentences describing the destination experience",
      "reasonForMatch": "Why this matches the traveler's profile",
      "bestTimeToVisit": "Best months and brief reason",
      "weather": { "season": "Summer", "temperature": "15-25°C", "conditions": "Sunny" },
      "highlights": ["Famous attraction", "Hidden gem", "Local favorite"],
      "estimatedCost": {
        "currency": "USD",
        "costLevel": "moderate",
        "dailyBudgetPerPerson": 150,
        "flightCostFromOrigin": 800,
        "note": "Brief explanation"
      },
      "idealDuration": "5-7 days",
      "tags": ["Culture", "Food"],
      "imageQuery": "descriptive image search string"
    }
  ]
}`;

export async function scoutAgent(
  input: TripInput,
  onProgress?: (message: string, progress: number) => void
): Promise<ScoutResponse> {
  const tripDuration = calculateDuration(input.startDate, input.endDate);

  onProgress?.('Analyzing your preferences...', 20);
  await delay(300);
  onProgress?.('Searching destinations...', 50);
  await delay(300);
  onProgress?.('Gathering destination details...', 80);

  const userPrompt = buildPrompt(input, tripDuration);

  try {
    const response = await queryGroq(
      SCOUT_SYSTEM_PROMPT,
      userPrompt,
      { temperature: 0.8, maxTokens: 2500 }
    );

    onProgress?.('Destinations found! 🎉', 100);
    return validateResponse(response, input, tripDuration);

  } catch (error: any) {
    console.error('❌ Scout Error:', error);
    throw new Error(`Failed to find destinations: ${error.message}`);
  }
}

function validateResponse(
  response: any,
  input: TripInput,
  tripDuration: number
): ScoutResponse {
  if (!response.destinations || !Array.isArray(response.destinations)) {
    throw new Error('Invalid response: No destinations found');
  }

  return {
    destinations: response.destinations.map((dest: any) => {
      // Create a stable image ID based on destination name
      const imageId = getImageId(dest.name, dest.country);
      
      return {
        name: dest.name || 'Unknown Destination',
        country: dest.country || '',
        matchScore: dest.matchScore || 70,
        description: dest.description || '',
        reasonForMatch: dest.reasonForMatch || 'Matches your preferences',
        bestTimeToVisit: dest.bestTimeToVisit || 'Year-round',
        weather: {
          season: dest.weather?.season || 'Pleasant',
          temperature: dest.weather?.temperature || '20-25°C',
          conditions: dest.weather?.conditions || 'Good',
        },
        highlights: dest.highlights || ['Explore the area'],
        estimatedCost: {
          currency: dest.estimatedCost?.currency || 'USD',
          costLevel: dest.estimatedCost?.costLevel || 'moderate',
          dailyBudgetPerPerson: dest.estimatedCost?.dailyBudgetPerPerson || 100,
          flightCostFromOrigin: dest.estimatedCost?.flightCostFromOrigin || 500,
          note: dest.estimatedCost?.note || '',
        },
        idealDuration: dest.idealDuration || `${tripDuration} days`,
        tags: dest.tags || ['Travel'],
        imageQuery: dest.imageQuery || dest.name,
        
        // FIXED: Reliable image URL using Picsum
        imageUrl: `https://picsum.photos/seed/${encodeURIComponent(dest.name)}/800/600`,
        
        // Backup: If you want to use Unsplash properly
        // imageUrl: `https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=600&fit=crop`,
      };
    }),
    searchContext: {
      origin: input.origin,
      dates: `${input.startDate} to ${input.endDate}`,
      duration: tripDuration,
      budget: input.budget,
      travelers: input.travelers,
    },
  };
}

// Helper to generate consistent image IDs
function getImageId(name: string, country: string): number {
  const str = `${name}-${country}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash % 1000); // Get number between 0-999
}
// Helper functions (buildPrompt, calculateDuration, delay) remain exactly as you had them.
function buildPrompt(input: TripInput, tripDuration: number): string {
  return `
FIND THE BEST DESTINATIONS FOR THIS TRAVELER:

TRAVELER PROFILE:
- Current Location: ${input.origin}
- Desired Destination: ${input.destination || 'Open to suggestions'}
- Travel Dates: ${input.startDate} to ${input.endDate} (${tripDuration} days trip)
- Budget: $${input.budget} USD total for ${input.travelers} traveler(s)
- Trip Type: ${input.tripType}
- Travel Pace: ${input.pace}
- Interests: ${input.preferences.join(', ') || 'Varied experiences'}
- Special Needs: ${input.specialNeeds || 'None'}

FOR EACH DESTINATION:
- Suggest a descriptive 'imageQuery' for search.
- Respond with ONLY valid JSON.
`;
}

function calculateDuration(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}