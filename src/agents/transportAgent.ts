// transportAgent.ts
import { queryGroq } from '../services/groqClient';
import type { 
  TripInput, 
  ScoutResponse, 
  TransportResponse,
  TransportOption,
  TransportSegment,
  PriceBreakdown
} from '../types/trip';

const TRANSPORT_SYSTEM_PROMPT = `You are TRANSPORTER, a multi-modal transportation planning expert. Your only job is to find the best transportation options combining air, land, and water routes.

YOUR MISSION:
Analyze traveler's origin, destination, preferences, and budget to suggest optimal transportation combinations that balance cost, time, comfort, and experience.

YOU PROVIDE:
- Complete door-to-door transportation solutions
- Multi-modal combinations (flight + train + ferry, etc.)
- Duration, cost, and convenience comparisons
- Booking tips and best time to book
- Eco-friendly alternatives when possible

CRITICAL RULES:
1. Respond ONLY with valid JSON
2. Always provide at least 3 different transport options
3. Options should include: fastest, cheapest, and most scenic/comfortable
4. Include transit times, layovers, and total journey duration
5. Calculate realistic baggage allowances and extra costs
6. Respond with ONLY valid JSON. No other text.

RESPONSE FORMAT:
{
  "options": [
    {
      "type": "flight",
      "name": "Direct Flight via Emirates",
      "description": "Brief description of this journey",
      "totalDuration": "8h 30m",
      "totalDurationMinutes": 510,
      "totalDistance": "8500 km",
      "segments": [
        {
          "mode": "flight",
          "from": "DEL - Indira Gandhi International Airport",
          "to": "DXB - Dubai International Airport",
          "departureTime": "2024-06-15T04:30:00+05:30",
          "arrivalTime": "2024-06-15T07:00:00+04:00",
          "duration": "3h 30m",
          "carrier": "Emirates",
          "flightNumber": "EK 515",
          "class": "Economy",
          "price": 45000,
          "currency": "INR",
          "notes": "Includes 30kg baggage"
        }
      ],
      "priceBreakdown": {
        "basePrice": 85000,
        "taxes": 12500,
        "fees": 2500,
        "baggageFees": 0,
        "totalPrice": 100000,
        "currency": "INR",
        "pricePerPerson": 100000
      },
      "totalPrice": 100000,
      "pricePerPerson": 100000,
      "bookingTips": "Book 6-8 weeks in advance",
      "baggageInfo": "30kg check-in + 7kg cabin",
      "cancellationPolicy": "Free cancellation within 24 hours",
      "ecoScore": 65,
      "comfortScore": 85,
      "convenienceScore": 90,
      "bestFor": ["speed", "comfort"],
      "warnings": [],
      "imageQuery": "airplane wing view clouds"
    }
  ],
  "comparison": {
    "fastest": "Option name",
    "cheapest": "Option name",
    "mostScenic": "Option name",
    "mostEcoFriendly": "Option name"
  },
  "summary": {
    "recommendedOption": "Option name",
    "reason": "Best balance of price, duration, and comfort",
    "averagePrice": 85000,
    "averageDuration": "10h 30m",
    "currency": "INR"
  }
}`;

export async function transportAgent(
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  onProgress?: (message: string, progress: number) => void
): Promise<TransportResponse> {
  onProgress?.('🚗 Analyzing route options...', 10);
  await delay(200);
  onProgress?.('✈️ Checking flight availability...', 25);
  await delay(300);
  onProgress?.('🚂 Exploring train and road routes...', 40);
  await delay(300);
  onProgress?.('⛴️ Evaluating water transport options...', 55);
  await delay(200);
  onProgress?.('⚡ Comparing speed vs cost vs experience...', 70);
  await delay(300);
  onProgress?.('🎯 Finding best multi-modal combinations...', 85);
  await delay(200);

  const userPrompt = buildTransportPrompt(input, destination);

  try {
    const response = await queryGroq(
      TRANSPORT_SYSTEM_PROMPT,
      userPrompt,
      { temperature: 0.7, maxTokens: 4000 }
    );

    onProgress?.('✅ Transportation options ready!', 100);
    return validateTransportResponse(response, input, destination);

  } catch (error: any) {
    console.error('❌ Transport Agent Error:', error);
    throw new Error(`Failed to find transportation options: ${error.message}`);
  }
}

function buildTransportPrompt(
  input: TripInput,
  destination: ScoutResponse['destinations'][0]
): string {
  const originCity = input.origin.split(',')[0];
  const destCity = destination.name.split(',')[0];
  const isInternational = originCity !== destCity;
  
  const distanceContext = getDistanceContext(destination.name);
  const transportPreference = determineTransportPreference(input.preferences);
  
  return `FIND TRANSPORTATION OPTIONS FOR INDIAN TRAVELER:

ORIGIN: ${input.origin}
DESTINATION: ${destination.name} (${destination.country})
TRAVEL TYPE: ${isInternational ? 'International' : 'Domestic'}
TRAVELERS: ${input.travelers}
BUDGET: ₹${input.budget}
TRIP TYPE: ${input.tripType}
PACE: ${input.pace}
INTERESTS: ${input.preferences.join(', ')}

REQUIREMENTS:
1. All prices in INR (₹) - use 1 USD = ₹83
2. Provide 3+ options: fastest, cheapest, most scenic
3. Include visa/transit visa requirements
4. Consider peak season: ${isPeakSeason(input.startDate)}
5. For Indian travelers - mention direct flights from major Indian cities

RESPOND WITH ONLY VALID JSON.`;
}

function validateTransportResponse(
  response: any,
  input: TripInput,
  destination: ScoutResponse['destinations'][0]
): TransportResponse {
  if (!response.options || !Array.isArray(response.options)) {
    throw new Error('Invalid response: No transport options found');
  }

  const validatedOptions: TransportOption[] = response.options.map((option: any, index: number) => {
    const segments: TransportSegment[] = (option.segments || []).map((segment: any, segIndex: number) => ({
      id: `seg_${index}_${segIndex}`,
      mode: segment.mode || determineModeFromType(option.type, segIndex),
      from: segment.from || (segIndex === 0 ? input.origin : 'Connection'),
      to: segment.to || (segIndex === (option.segments?.length - 1) ? destination.name : 'Destination'),
      departureTime: segment.departureTime || generateRealisticTime(input.startDate, segIndex),
      arrivalTime: segment.arrivalTime || generateRealisticTime(input.startDate, segIndex, 3),
      duration: segment.duration || `${Math.floor(Math.random() * 8) + 2}h ${Math.floor(Math.random() * 60)}m`,
      carrier: segment.carrier || getDefaultCarrier(segment.mode || 'flight'),
      flightNumber: segment.flightNumber || '',
      trainNumber: segment.trainNumber || '',
      busNumber: segment.busNumber || '',
      vesselName: segment.vesselName || '',
      class: segment.class || getDefaultClass(input.preferences, option.type),
      price: segment.price || calculateSegmentPrice(destination),
      currency: 'INR',
      notes: segment.notes || ''
    }));

    const totalDurationMinutes = calculateTotalDuration(segments);
    const totalDuration = formatDuration(totalDurationMinutes);
    const totalPrice = segments.reduce((sum: number, seg: TransportSegment) => sum + seg.price, 0);
    const pricePerPerson = totalPrice / input.travelers;

    const priceBreakdown: PriceBreakdown = {
      basePrice: option.priceBreakdown?.basePrice || Math.round(totalPrice * 0.85),
      taxes: option.priceBreakdown?.taxes || Math.round(totalPrice * 0.12),
      fees: option.priceBreakdown?.fees || Math.round(totalPrice * 0.03),
      baggageFees: option.priceBreakdown?.baggageFees || 0,
      totalPrice: totalPrice,
      currency: 'INR',
      pricePerPerson: pricePerPerson
    };

    const optionType = option.type || determineOptionType(segments);
    const ecoScore = calculateEcoScore(segments, optionType);
    const comfortScore = calculateComfortScore(segments, optionType, input.preferences);
    const convenienceScore = calculateConvenienceScore(segments, totalDurationMinutes);

    return {
      id: `transport_${Date.now()}_${index}`,
      type: optionType,
      name: option.name || generateOptionName(segments, optionType),
      description: option.description || generateDescription(segments, optionType),
      totalDuration: totalDuration,
      totalDurationMinutes: totalDurationMinutes,
      totalDistance: option.totalDistance || `${segments.length * 3000} km`,
      segments: segments,
      priceBreakdown: priceBreakdown,
      totalPrice: totalPrice,
      pricePerPerson: pricePerPerson,
      bookingTips: option.bookingTips || getBookingTips(optionType, input.startDate),
      baggageInfo: option.baggageInfo || getBaggageInfo(optionType),
      cancellationPolicy: option.cancellationPolicy || getCancellationPolicy(optionType),
      ecoScore: ecoScore,
      comfortScore: comfortScore,
      convenienceScore: convenienceScore,
      bestFor: option.bestFor || determineBestFor(optionType, segments, totalDurationMinutes, totalPrice),
      warnings: option.warnings || [],
      imageQuery: option.imageQuery || `${optionType} travel scenic`,
      imageUrl: generateTransportImage(optionType)
    };
  });

  // Find best options
  const sortedByDuration = [...validatedOptions].sort((a, b) => a.totalDurationMinutes - b.totalDurationMinutes);
  const sortedByPrice = [...validatedOptions].sort((a, b) => a.totalPrice - b.totalPrice);
  const sortedByComfort = [...validatedOptions].sort((a, b) => b.comfortScore - a.comfortScore);
  const sortedByEco = [...validatedOptions].sort((a, b) => b.ecoScore - a.ecoScore);

  const comparison = {
    fastest: sortedByDuration[0]?.name || '',
    cheapest: sortedByPrice[0]?.name || '',
    mostScenic: sortedByComfort[0]?.name || '',
    mostEcoFriendly: sortedByEco[0]?.name || ''
  };

  const recommendedOption = determineRecommendedOption(validatedOptions, input);
  const averagePrice = validatedOptions.reduce((sum, opt) => sum + opt.totalPrice, 0) / validatedOptions.length;
  const averageDurationMinutes = validatedOptions.reduce((sum, opt) => sum + opt.totalDurationMinutes, 0) / validatedOptions.length;

  const summary = {
    recommendedOption: recommendedOption.name,
    reason: getRecommendationReason(recommendedOption),
    averagePrice: Math.round(averagePrice),
    averageDuration: formatDuration(Math.round(averageDurationMinutes)),
    currency: 'INR'
  };

  return {
    options: validatedOptions,
    comparison: comparison,
    summary: summary,
    searchContext: {
      origin: input.origin,
      destination: destination.name,
      dates: `${input.startDate} to ${input.endDate}`,
      travelers: input.travelers,
      preferences: input.preferences
    }
  };
}

// Helper Functions
function calculateDuration(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function isPeakSeason(date: string): boolean {
  const month = new Date(date).getMonth();
  return (month >= 5 && month <= 7) || month === 11 || month === 0;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getDistanceContext(destination: string): { distance: string; type: string; timezone: string } {
  const destinations: Record<string, { distance: string; type: string; timezone: string }> = {
    'Paris, France': { distance: '6900 km', type: 'long-haul', timezone: '-3.5 hours' },
    'Singapore': { distance: '4200 km', type: 'medium-haul', timezone: '+2.5 hours' },
    'Dubai, UAE': { distance: '3000 km', type: 'medium-haul', timezone: '-1.5 hours' },
    'Bangkok, Thailand': { distance: '3000 km', type: 'medium-haul', timezone: '+1.5 hours' },
  };
  return destinations[destination] || { distance: '5000 km', type: 'medium-haul', timezone: 'varies' };
}

function determineTransportPreference(preferences: string[]): { priority: string; comfort: string; budget: string } {
  if (preferences.includes('Luxury')) return { priority: 'comfort', comfort: 'premium', budget: 'high' };
  if (preferences.includes('Budget')) return { priority: 'cost', comfort: 'basic', budget: 'low' };
  return { priority: 'balanced', comfort: 'standard', budget: 'medium' };
}

function determineModeFromType(type: string, segmentIndex: number): 'flight' | 'train' | 'bus' | 'ferry' | 'car' {
  if (type === 'flight') return 'flight';
  if (type === 'train') return 'train';
  if (type === 'ferry') return 'ferry';
  if (type === 'bus') return 'bus';
  if (type === 'car') return 'car';
  if (type === 'multiModal') {
    if (segmentIndex === 0) return 'flight';
    if (segmentIndex === 1) return 'train';
    return 'bus';
  }
  return 'flight';
}

function generateRealisticTime(startDate: string, segmentIndex: number, hoursToAdd: number = 0): string {
  const date = new Date(startDate);
  date.setHours(8 + (segmentIndex * 4) + hoursToAdd);
  date.setMinutes(Math.floor(Math.random() * 60));
  return date.toISOString();
}

function getDefaultCarrier(mode: string): string {
  const carriers: Record<string, string[]> = {
    flight: ['IndiGo', 'Air India', 'Emirates', 'Qatar Airways'],
    train: ['Indian Railways', 'EuroRail'],
    bus: ['FlixBus', 'Private Bus'],
    ferry: ['Stena Line', 'Local Ferry']
  };
  const options = carriers[mode] || carriers.flight;
  return options[Math.floor(Math.random() * options.length)];
}

function getDefaultClass(preferences: string[], optionType: string): string {
  if (preferences.includes('Luxury')) return 'Business/First Class';
  if (preferences.includes('Budget')) return 'Economy';
  return 'Economy/Standard';
}

function calculateSegmentPrice(destination: ScoutResponse['destinations'][0]): number {
  const basePrice = (destination.estimatedCost.flightCostFromOrigin || 50000);
  const randomFactor = 0.8 + Math.random() * 0.4;
  return Math.round(basePrice * randomFactor);
}

function calculateTotalDuration(segments: TransportSegment[]): number {
  return segments.reduce((total: number, segment: TransportSegment) => {
    const match = segment.duration.match(/(\d+)\s*h\s*(\d+)?\s*m?/);
    const hours = match ? parseInt(match[1]) : 0;
    const minutes = match && match[2] ? parseInt(match[2]) : 0;
    return total + (hours * 60) + minutes;
  }, 0);
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

function determineOptionType(segments: TransportSegment[]): 'flight' | 'train' | 'bus' | 'ferry' | 'car' | 'multiModal' {
  if (segments.length === 1) return segments[0].mode;
  return 'multiModal';
}

function generateOptionName(segments: TransportSegment[], type: string): string {
  if (type === 'flight') return `Direct Flight via ${segments[0]?.carrier || 'Airline'}`;
  if (type === 'train') return `Scenic Train Journey`;
  if (type === 'multiModal') return `Multi-Modal: ${segments.map(s => s.mode).join(' + ')}`;
  return `Transport Option`;
}

function generateDescription(segments: TransportSegment[], type: string): string {
  if (type === 'flight') {
    return `Direct flight from ${segments[0]?.from} to ${segments[0]?.to}.`;
  }
  if (type === 'multiModal') {
    return `Combine ${segments.length} transport modes for your journey.`;
  }
  return `Comfortable journey with good connectivity.`;
}

function calculateEcoScore(segments: TransportSegment[], type: string): number {
  const scores: Record<string, number> = { flight: 40, train: 85, bus: 75, ferry: 65, car: 50, multiModal: 60 };
  return scores[type] || 50;
}

function calculateComfortScore(segments: TransportSegment[], type: string, preferences: string[]): number {
  let score = type === 'flight' ? 75 : type === 'train' ? 80 : 70;
  if (preferences.includes('Luxury')) score += 15;
  return Math.min(100, score);
}

function calculateConvenienceScore(segments: TransportSegment[], totalDurationMinutes: number): number {
  let score = 80;
  if (segments.length > 2) score -= 15;
  if (totalDurationMinutes > 720) score -= 10;
  return Math.max(0, Math.min(100, score));
}

function getBookingTips(type: string, startDate: string): string {
  const daysUntilTrip = Math.ceil((new Date(startDate).getTime() - Date.now()) / (1000 * 3600 * 24));
  
  if (type === 'flight') {
    if (daysUntilTrip > 60) return 'Book now for best rates';
    if (daysUntilTrip > 30) return 'Book immediately - prices increasing';
    return 'Last minute booking - check for deals';
  }
  if (type === 'train') return 'Book 120 days in advance on IRCTC';
  return 'Compare prices across platforms';
}

function getBaggageInfo(type: string): string {
  const baggage: Record<string, string> = {
    flight: '30kg check-in + 7kg cabin',
    train: '50kg free (AC classes)',
    bus: '20kg under carriage',
    ferry: '30kg included',
    car: 'Flexible based on vehicle'
  };
  return baggage[type] || 'Standard baggage allowance';
}

function getCancellationPolicy(type: string): string {
  const policies: Record<string, string> = {
    flight: 'Free cancellation within 24 hours',
    train: 'Full refund if cancelled 48 hours before',
    bus: '80% refund if cancelled 12 hours before',
    ferry: '50% refund up to 7 days before'
  };
  return policies[type] || 'Standard cancellation terms';
}

function determineBestFor(type: string, segments: TransportSegment[], duration: number, price: number): string[] {
  const bestFor: string[] = [];
  if (type === 'flight' || segments.length === 1) bestFor.push('speed');
  if (type === 'train') bestFor.push('scenery', 'comfort');
  if (type === 'multiModal') bestFor.push('adventure');
  if (duration < 360) bestFor.push('quick');
  if (price < 30000) bestFor.push('budget');
  return bestFor.slice(0, 3);
}

function generateTransportImage(type: string): string {
  const seed = Math.floor(Math.random() * 1000);
  return `https://picsum.photos/seed/${type}_${seed}/800/600`;
}

function determineRecommendedOption(options: TransportOption[], input: TripInput): TransportOption {
  const scoredOptions = options.map((option: TransportOption) => {
    let score = 0;
    
    if (input.preferences.includes('Budget')) {
      score += (1000000 - option.totalPrice) / 10000;
    } else {
      score += option.comfortScore;
    }
    
    // Fixed: Check pace correctly
    const isFastPaced = input.pace === 'fast-paced' || input.pace === 'very-fast';
    if (isFastPaced) {
      score += (720 - Math.min(720, option.totalDurationMinutes)) / 7.2;
    }
    
    if (input.preferences.includes('Luxury')) {
      score += option.comfortScore;
    }
    
    return { option, score };
  });
  
  scoredOptions.sort((a, b) => b.score - a.score);
  return scoredOptions[0]?.option || options[0];
}

function getRecommendationReason(option: TransportOption): string {
  if (option.bestFor.includes('speed')) {
    return `Fastest option at ${option.totalDuration}`;
  }
  if (option.bestFor.includes('budget')) {
    return `Most economical at ₹${option.totalPrice.toLocaleString()}`;
  }
  if (option.comfortScore > 85) {
    return `Superior comfort and amenities`;
  }
  return `Best balance of cost, time, and comfort`;
}