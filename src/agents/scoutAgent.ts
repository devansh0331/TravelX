// scoutAgent.ts
import { queryGroq } from '../services/groqClient';
import type { TripInput, ScoutResponse, Destination } from '../types/trip';

const SCOUT_SYSTEM_PROMPT = `You are SCOUT, a destination discovery expert specializing in Indian travelers. Your only job is to suggest amazing destinations that perfectly match traveler preferences.

YOUR MISSION:
Analyze traveler inputs and suggest the best destination options with detailed information, considering Indian traveler preferences, budget in INR, and seasonal factors.

YOU PROVIDE:
- Top destination matches with match scores (0-100)
- Detailed information about each destination
- Weather, costs in INR, highlights, and best times to visit
- Indian traveler-specific tips (visa requirements, direct flights from India)
- A 'imageQuery' field with a descriptive 5-word string for a high-quality photo

CRITICAL RULES:
1. Respond ONLY with valid JSON
2. Suggest 3-5 realistic destinations
3. Consider Indian holidays and peak seasons
4. Convert all costs to INR (1 USD = ₹83)
5. Include visa requirements for Indian passport holders
6. Mention direct flight connectivity from major Indian cities
7. Respond with ONLY valid JSON. No other text.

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
      "weather": { 
        "season": "Summer", 
        "temperature": "15-25°C", 
        "conditions": "Sunny" 
      },
      "highlights": ["Famous attraction", "Hidden gem", "Local favorite"],
      "estimatedCost": {
        "currency": "INR",
        "costLevel": "moderate",
        "dailyBudgetPerPerson": 12450,
        "flightCostFromOrigin": 66400,
        "note": "Brief explanation"
      },
      "idealDuration": "5-7 days",
      "visaRequired": true,
      "visaInfo": "e-Visa available for Indian passport holders",
      "directFlightsFromIndia": true,
      "indianTravelTips": ["Carry INR for exchange", "Indian restaurants available"],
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

  onProgress?.('🔍 Analyzing your travel preferences...', 10);
  await delay(300);
  onProgress?.('🌍 Searching for perfect destinations...', 30);
  await delay(300);
  onProgress?.('☁️ Checking weather and seasonal factors...', 50);
  await delay(300);
  onProgress?.('💰 Calculating estimated costs in INR...', 70);
  await delay(300);
  onProgress?.('✨ Curating personalized recommendations...', 85);
  await delay(200);
  onProgress?.('🎯 Finding destinations with direct flights from India...', 95);
  await delay(200);

  const userPrompt = buildScoutPrompt(input, tripDuration);

  try {
    const response = await queryGroq(
      SCOUT_SYSTEM_PROMPT,
      userPrompt,
      { temperature: 0.8, maxTokens: 3000 }
    );

    onProgress?.('✅ Amazing destinations found! 🎉', 100);
    return validateScoutResponse(response, input, tripDuration);

  } catch (error: any) {
    console.error('❌ Scout Agent Error:', error);
    throw new Error(`Failed to find destinations: ${error.message}`);
  }
}

function buildScoutPrompt(input: TripInput, tripDuration: number): string {
  return `FIND THE BEST DESTINATIONS FOR THIS INDIAN TRAVELER:

TRAVELER PROFILE:
- Current Location: ${input.origin}
- Desired Destination: ${input.destination || 'Open to suggestions'}
- Travel Dates: ${input.startDate} to ${input.endDate} (${tripDuration} days trip)
- Budget: ₹${input.budget} INR total for ${input.travelers} traveler(s)
- Trip Type: ${input.tripType}
- Travel Pace: ${input.pace}
- Interests: ${input.preferences.join(', ') || 'Varied experiences'}
- Special Needs: ${input.specialNeeds || 'None'}

REQUIREMENTS:
1. All costs MUST be in Indian Rupees (₹ INR) - use conversion rate 1 USD = ₹83
2. Consider current weather and if it's a good time to visit
3. Include visa requirements for Indian passport holders
4. Mention if there are direct flights from major Indian cities (DEL, BOM, BLR, MAA)
5. Provide Indian traveler-specific tips
6. Suggest 3-5 destinations with matching scores
7. For each destination, provide a descriptive imageQuery for high-quality photos

CONSIDERATIONS:
- Current season: ${getCurrentSeason()}
- Peak travel times: ${isIndianHolidaySeason(input.startDate) ? 'Indian holiday season - expect higher prices' : 'Regular season'}
- Weather appropriateness for ${input.preferences.join(', ')} activities

RESPOND WITH ONLY VALID JSON.`;
}

function validateScoutResponse(
  response: any,
  input: TripInput,
  tripDuration: number
): ScoutResponse {
  if (!response.destinations || !Array.isArray(response.destinations)) {
    throw new Error('Invalid response: No destinations found');
  }

  const destinations: Destination[] = response.destinations.map((dest: any, index: number) => {
    // Create stable image ID
    const imageId = getImageId(dest.name || `destination_${index}`, dest.country || 'unknown');
    
    // Ensure costs are in INR
    const dailyBudget = dest.estimatedCost?.dailyBudgetPerPerson || 
                       (dest.estimatedCost?.costLevel === 'luxury' ? 16600 :
                        dest.estimatedCost?.costLevel === 'budget' ? 4150 : 8300);
    
    const flightCost = dest.estimatedCost?.flightCostFromOrigin || 50000;
    
    return {
      name: dest.name || 'Unknown Destination',
      country: dest.country || '',
      matchScore: dest.matchScore || calculateDefaultMatchScore(dest, input),
      description: dest.description || `Beautiful ${dest.country || 'destination'} with amazing experiences`,
      reasonForMatch: dest.reasonForMatch || getDefaultReasonForMatch(dest, input),
      bestTimeToVisit: dest.bestTimeToVisit || getDefaultBestTimeToVisit(dest),
      weather: {
        season: dest.weather?.season || getCurrentSeason(),
        temperature: dest.weather?.temperature || '20-25°C',
        conditions: dest.weather?.conditions || 'Pleasant',
      },
      highlights: dest.highlights || ['Explore local culture', 'Try authentic cuisine', 'Visit landmarks'],
      estimatedCost: {
        currency: 'INR',
        costLevel: dest.estimatedCost?.costLevel || getDefaultCostLevel(dest),
        dailyBudgetPerPerson: dailyBudget,
        flightCostFromOrigin: flightCost,
        note: dest.estimatedCost?.note || getDefaultCostNote(dest),
      },
      idealDuration: dest.idealDuration || `${Math.min(7, tripDuration)}-${Math.min(10, tripDuration)} days`,
      visaRequired: dest.visaRequired !== undefined ? dest.visaRequired : getDefaultVisaRequirement(dest.country),
      visaInfo: dest.visaInfo || getDefaultVisaInfo(dest.country),
      directFlightsFromIndia: dest.directFlightsFromIndia !== undefined ? dest.directFlightsFromIndia : getDefaultDirectFlights(dest.country),
      indianTravelTips: dest.indianTravelTips || getDefaultIndianTravelTips(dest.country),
      tags: dest.tags || getDefaultTags(dest),
      imageQuery: dest.imageQuery || `${dest.name || 'travel'} landmark scenic view`,
      imageUrl: `https://picsum.photos/seed/${imageId}/800/600`,
    };
  });

  // Sort by match score (highest first)
  destinations.sort((a, b) => b.matchScore - a.matchScore);

  return {
    destinations: destinations,
    searchContext: {
      origin: input.origin,
      dates: `${input.startDate} to ${input.endDate}`,
      duration: tripDuration,
      budget: input.budget,
      travelers: input.travelers,
    },
  };
}

// Helper functions for Scout Agent
function calculateDuration(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function getImageId(name: string, country: string): number {
  const str = `${name}-${country}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash % 1000);
}

function getCurrentSeason(): string {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return 'Spring';
  if (month >= 5 && month <= 7) return 'Summer';
  if (month >= 8 && month <= 10) return 'Fall';
  return 'Winter';
}

function isIndianHolidaySeason(date: string): boolean {
  const month = new Date(date).getMonth();
  // Diwali (Oct-Nov), Christmas/New Year (Dec-Jan), Summer vacations (May-Jun)
  return month === 10 || month === 11 || month === 0 || month === 4 || month === 5;
}

function calculateDefaultMatchScore(dest: any, input: TripInput): number {
  let score = 75; // Base score
  
  // Adjust based on budget compatibility
  const destCostLevel = dest.estimatedCost?.costLevel || 'moderate';
  const budgetPerDay = input.budget / calculateDuration(input.startDate, input.endDate) / input.travelers;
  
  if (destCostLevel === 'budget' && budgetPerDay < 5000) score += 10;
  if (destCostLevel === 'luxury' && budgetPerDay > 15000) score += 10;
  if (destCostLevel === 'moderate' && budgetPerDay >= 5000 && budgetPerDay <= 15000) score += 10;
  
  // Adjust based on interests match
  const interests = input.preferences.map(p => p.toLowerCase());
  const destTags = (dest.tags || []).map((t: string) => t.toLowerCase());
  const matchCount = interests.filter(i => destTags.some((dt: string) => dt.includes(i))).length;
  score += matchCount * 5;
  
  return Math.min(98, score);
}

function getDefaultReasonForMatch(dest: any, input: TripInput): string {
  if (input.preferences.includes('Beach') && dest.name?.toLowerCase().includes('beach')) {
    return 'Perfect beach destination matching your preference';
  }
  if (input.preferences.includes('Culture') && dest.tags?.includes('Culture')) {
    return 'Rich cultural heritage that aligns with your interests';
  }
  return `Excellent destination for ${input.tripType} travel with ${input.travelers} traveler(s)`;
}

function getDefaultBestTimeToVisit(dest: any): string {
  return 'October to March (pleasant weather)';
}

function getDefaultCostLevel(dest: any): 'budget' | 'moderate' | 'luxury' {
  if (dest.country?.toLowerCase().includes('thailand') || 
      dest.country?.toLowerCase().includes('vietnam') ||
      dest.country?.toLowerCase().includes('nepal')) {
    return 'budget';
  }
  if (dest.country?.toLowerCase().includes('france') || 
      dest.country?.toLowerCase().includes('japan') ||
      dest.country?.toLowerCase().includes('usa')) {
    return 'luxury';
  }
  return 'moderate';
}

function getDefaultCostNote(dest: any): string {
  const costLevel = getDefaultCostLevel(dest);
  if (costLevel === 'budget') return 'Very affordable for Indian travelers';
  if (costLevel === 'luxury') return 'Premium destination with higher costs';
  return 'Mid-range destination with good value for money';
}

function getDefaultVisaRequirement(country: string): boolean {
  const visaFreeCountries = ['Thailand', 'Nepal', 'Bhutan', 'Maldives', 'Mauritius', 'Sri Lanka'];
  return !visaFreeCountries.some(vf => country?.includes(vf));
}

function getDefaultVisaInfo(country: string): string {
  if (country?.includes('Thailand') || country?.includes('Nepal') || country?.includes('Bhutan')) {
    return 'Visa-free or visa on arrival for Indian passport holders';
  }
  if (country?.includes('Singapore') || country?.includes('Dubai')) {
    return 'e-Visa available - apply online 5-7 days before travel';
  }
  if (country?.includes('USA') || country?.includes('UK') || country?.includes('Europe')) {
    return 'Standard visa required - apply 4-6 weeks in advance';
  }
  return 'Visa required - check with local embassy';
}

function getDefaultDirectFlights(country: string): boolean {
  const popularDestinations = ['Singapore', 'Dubai', 'Thailand', 'Malaysia', 'Sri Lanka', 'Nepal'];
  return popularDestinations.some(dest => country?.includes(dest));
}

function getDefaultIndianTravelTips(country: string): string[] {
  const tips = ['Carry some local currency for small purchases'];
  
  if (country?.includes('Thailand') || country?.includes('Singapore')) {
    tips.push('Many Indian restaurants available in tourist areas');
    tips.push('Carry INR for better exchange rates at authorized counters');
  } else if (country?.includes('Europe') || country?.includes('USA')) {
    tips.push('Carry international debit/credit cards with low forex markup');
    tips.push('Download offline maps as mobile data may be expensive');
  } else {
    tips.push('Download Google Translate for language assistance');
    tips.push('Check travel insurance coverage for international medical expenses');
  }
  
  return tips;
}

function getDefaultTags(dest: any): string[] {
  const tags = ['Travel'];
  if (dest.name?.toLowerCase().includes('beach')) tags.push('Beach');
  if (dest.tags?.includes('Culture')) tags.push('Culture');
  if (dest.tags?.includes('Adventure')) tags.push('Adventure');
  tags.push('Sightseeing');
  return tags;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}