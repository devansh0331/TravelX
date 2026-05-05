import { queryGroq } from '../services/groqClient';
import type { TripInput, DestinationSuggestion, TransportPlan } from '../types/trip';

// ============================================
// NAVIGATOR SYSTEM PROMPT
// ============================================

const NAVIGATOR_SYSTEM_PROMPT = `You are NAVIGATOR, a transportation and logistics expert. Your job is to create comprehensive transportation plans for selected destinations.

YOUR EXPERTISE:
- Flight search and comparison
- Local transportation planning
- Multi-city route optimization
- Airport transfers and logistics
- Travel time calculations

YOU PROVIDE:
1. Flight options (roundtrip)
2. Airport transfer details
3. Daily local transportation plan
4. Inter-city transport (if multiple cities)
5. Transport budget breakdown

CRITICAL RULES:
1. Respond ONLY with valid JSON
2. Provide REALISTIC flight prices and times
3. Calculate actual travel durations between locations
4. Include specific transport methods (bus numbers, metro lines, etc.)
5. Consider the number of travelers in all costs
6. All times in 24-hour format (HH:MM)
7. All costs in USD

RESPONSE FORMAT:
{
  "transportPlan": {
    "flights": {
      "outbound": {
        "airline": "Airline Name",
        "flightNumber": "AB123",
        "departure": {
          "airport": "Origin Airport (CODE)",
          "city": "City",
          "terminal": "T3",
          "time": "2026-06-01T08:00:00"
        },
        "arrival": {
          "airport": "Destination Airport (CODE)",
          "city": "City", 
          "terminal": "T1",
          "time": "2026-06-01T18:00:00"
        },
        "duration": "10h 30m",
        "stops": 0,
        "pricePerPerson": 850,
        "totalPrice": 1700,
        "baggage": "2 checked bags included",
        "bookingUrl": "https://www.google.com/flights"
      },
      "return": {
        "airline": "Airline Name",
        "flightNumber": "AB456",
        "departure": {
          "airport": "Destination Airport (CODE)",
          "city": "City",
          "terminal": "T1",
          "time": "2026-06-07T20:00:00"
        },
        "arrival": {
          "airport": "Origin Airport (CODE)",
          "city": "City",
          "terminal": "T3",
          "time": "2026-06-08T06:00:00"
        },
        "duration": "10h 30m",
        "stops": 0,
        "pricePerPerson": 800,
        "totalPrice": 1600,
        "baggage": "2 checked bags included",
        "bookingUrl": "https://www.google.com/flights"
      }
    },
    "airportTransfers": {
      "arrival": {
        "from": "Destination Airport",
        "to": "Hotel/City Center",
        "options": [
          {
            "method": "Airport Express Train",
            "duration": "45 mins",
            "cost": 25,
            "frequency": "Every 15 mins",
            "details": "Take the Blue Line to Central Station"
          },
          {
            "method": "Taxi",
            "duration": "30 mins",
            "cost": 60,
            "details": "Available at Terminal 1 & 3 taxi stands"
          }
        ],
        "recommended": "Airport Express Train"
      },
      "departure": {
        "from": "Hotel/City Center",
        "to": "Destination Airport",
        "options": [
          {
            "method": "Airport Express Train",
            "duration": "45 mins",
            "cost": 25,
            "frequency": "Every 15 mins",
            "details": "Take from Central Station to Airport"
          }
        ],
        "recommended": "Airport Express Train"
      }
    },
    "dailyTransport": [
      {
        "day": 1,
        "date": "2026-06-01",
        "type": "Arrival Day",
        "routes": [
          {
            "from": "Airport",
            "to": "Hotel",
            "method": "Airport Express Train",
            "duration": "45 mins",
            "cost": 25,
            "details": "Blue Line from Airport Terminal 1 to Central Station"
          }
        ],
        "totalCost": 25
      },
      {
        "day": 2,
        "date": "2026-06-02",
        "type": "Sightseeing",
        "routes": [
          {
            "from": "Hotel",
            "to": "City Center Attractions",
            "method": "Metro Line 1",
            "duration": "15 mins",
            "cost": 2,
            "details": "Take Line 1 from Central Station to Museum District"
          },
          {
            "from": "Museum District",
            "to": "Old Town",
            "method": "Walking",
            "duration": "20 mins",
            "cost": 0,
            "details": "Scenic walk through the historic district"
          }
        ],
        "totalCost": 2
      }
    ],
    "transportPasses": [
      {
        "name": "7-Day City Pass",
        "coverage": "Unlimited metro, bus, and tram",
        "price": 35,
        "validity": "7 days",
        "whereToBuy": "Any metro station or airport",
        "savings": "Save 40% vs single tickets"
      }
    ],
    "transportTips": [
      "Download the city's official transit app for real-time updates",
      "Validate your ticket before boarding to avoid fines",
      "Avoid rush hour (8-9 AM, 5-7 PM) for less crowded rides"
    ],
    "totalTransportBudget": {
      "flights": 3300,
      "airportTransfers": 50,
      "dailyTransport": 100,
      "passes": 70,
      "total": 3520
    }
  }
}`;

// ============================================
// NAVIGATOR AGENT FUNCTION
// ============================================

export async function navigatorAgent(
  input: TripInput,
  selectedDestination: DestinationSuggestion,
  onProgress?: (message: string, progress: number) => void
): Promise<TransportPlan> {
  
  onProgress?.('Navigator: Planning flights...', 25);
  await delay(400);
  
  onProgress?.('Navigator: Finding best routes...', 50);
  await delay(400);
  
  onProgress?.('Navigator: Calculating transport costs...', 75);
  await delay(400);

  const userPrompt = buildNavigatorPrompt(input, selectedDestination);

  try {
    console.log('🧭 Navigator Agent: Planning transportation...');

    const response = await queryGroq(
      NAVIGATOR_SYSTEM_PROMPT,
      userPrompt,
      { temperature: 0.5, maxTokens: 2500 }
    );

    onProgress?.('Navigator: Transport plan ready! ✅', 100);

    return validateTransportPlan(response, input);

  } catch (error: any) {
    console.error('❌ Navigator Error:', error);
    throw new Error(`Transport planning failed: ${error.message}`);
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function buildNavigatorPrompt(
  input: TripInput, // Scout's response
  destination: DestinationSuggestion
): string {
  return `
PLAN TRANSPORTATION FOR THIS TRIP:

DESTINATION: ${destination.name}, ${destination.country}
ROUTE: ${input.origin} ↔ ${destination.name}
DATES: ${input.startDate} to ${input.endDate}
TRAVELERS: ${input.travelers} ${input.travelers > 1 ? 'people' : 'person'}
BUDGET: $${input.budget} total

REQUIREMENTS:
1. Find roundtrip flights from ${input.origin} to ${destination.name}
2. Provide airport transfer options (train, taxi, shuttle)
3. Plan daily local transportation for ALL days
4. Suggest transport passes if available
5. All costs must be realistic for ${destination.country}
6. Consider ${input.travelers} traveler(s) in pricing
7. Total transport budget should fit within overall budget

Respond with ONLY valid JSON. No other text.
`;
}

function validateTransportPlan(response: any, input: TripInput): TransportPlan {
  return {
    flights: {
      outbound: response.transportPlan?.flights?.outbound || {
        airline: 'To be determined',
        flightNumber: 'TBD',
        departure: { airport: '', city: '', terminal: '', time: '' },
        arrival: { airport: '', city: '', terminal: '', time: '' },
        duration: '',
        stops: 0,
        pricePerPerson: 0,
        totalPrice: 0,
        baggage: '',
        bookingUrl: '',
      },
      return: response.transportPlan?.flights?.return || {
        airline: 'To be determined',
        flightNumber: 'TBD',
        departure: { airport: '', city: '', terminal: '', time: '' },
        arrival: { airport: '', city: '', terminal: '', time: '' },
        duration: '',
        stops: 0,
        pricePerPerson: 0,
        totalPrice: 0,
        baggage: '',
        bookingUrl: '',
      },
    },
    airportTransfers: response.transportPlan?.airportTransfers || {
      arrival: { from: '', to: '', options: [], recommended: '' },
      departure: { from: '', to: '', options: [], recommended: '' },
    },
    dailyTransport: response.transportPlan?.dailyTransport || [],
    transportPasses: response.transportPlan?.transportPasses || [],
    transportTips: response.transportPlan?.transportTips || [],
    totalTransportBudget: response.transportPlan?.totalTransportBudget || {
      flights: 0,
      airportTransfers: 0,
      dailyTransport: 0,
      passes: 0,
      total: 0,
    },
  };
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}