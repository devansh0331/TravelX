// ============================================
// USER INPUT
// ============================================

export interface TripInput {
  origin: string;
  destination?: string;
  startDate: string;
  endDate: string;
  budget: number;
  travelers: number;
  tripType: TripType;
  preferences: string[];
  pace: TravelPace;
  specialNeeds: string;
}

export type TripType = 
  | 'leisure' 
  | 'adventure' 
  | 'cultural' 
  | 'romantic' 
  | 'family' 
  | 'business';

export type TravelPace = 
  | 'relaxed' 
  | 'moderate' 
  | 'packed';

// ============================================
// SCOUT RESPONSE - Destination Suggestions Only
// ============================================

export interface ScoutResponse {
  destinations: DestinationSuggestion[];
  searchContext: SearchContext;
}

export interface DestinationSuggestion {
  name: string;
  country: string;
  matchScore: number;
  description: string;
  reasonForMatch: string;
  bestTimeToVisit: string;
  weather: WeatherBrief;
  highlights: string[];
  estimatedCost: CostEstimate;
  idealDuration: string;
  tags: string[];
  imageQuery: string; // Add this for the AI to provide search terms
  imageUrl?: string;  // Add this for the frontend to render
}

export interface WeatherBrief {
  season: string;
  temperature: string;
  conditions: string;
}

export interface CostEstimate {
  currency: string;
  costLevel: CostLevel;
  dailyBudgetPerPerson: number;
  flightCostFromOrigin: number;
  note: string;
}

export type CostLevel = 'budget' | 'moderate' | 'expensive' | 'luxury';

export interface SearchContext {
  origin: string;
  dates: string;
  duration: number;
  budget: number;
  travelers: number;
}

// ============================================
// COMPONENT STATE
// ============================================

export interface ScoutState {
  isThinking: boolean;
  progress: number;
  statusMessage: string;
  error: string | null;
  tripInput: TripInput | null;
  response: ScoutResponse | null;
}

// Add after existing types in trip.ts

// ============================================
// NAVIGATOR AGENT TYPES
// ============================================

export interface TransportPlan {
  flights: {
    outbound: FlightDetails;
    return: FlightDetails;
  };
  airportTransfers: {
    arrival: TransferOption;
    departure: TransferOption;
  };
  dailyTransport: DailyTransport[];
  transportPasses: TransportPass[];
  transportTips: string[];
  totalTransportBudget: TransportBudget;
}

export interface FlightDetails {
  airline: string;
  flightNumber: string;
  departure: {
    airport: string;
    city: string;
    terminal: string;
    time: string;
  };
  arrival: {
    airport: string;
    city: string;
    terminal: string;
    time: string;
  };
  duration: string;
  stops: number;
  pricePerPerson: number;
  totalPrice: number;
  baggage: string;
  bookingUrl: string;
}

export interface TransferOption {
  from: string;
  to: string;
  options: TransportMethod[];
  recommended: string;
}

export interface TransportMethod {
  method: string;
  duration: string;
  cost: number;
  frequency?: string;
  details: string;
}

export interface DailyTransport {
  day: number;
  date: string;
  type: string;
  routes: TransportRoute[];
  totalCost: number;
}

export interface TransportRoute {
  from: string;
  to: string;
  method: string;
  duration: string;
  cost: number;
  details: string;
}

export interface TransportPass {
  name: string;
  coverage: string;
  price: number;
  validity: string;
  whereToBuy: string;
  savings: string;
}

export interface TransportBudget {
  flights: number;
  airportTransfers: number;
  dailyTransport: number;
  passes: number;
  total: number;
}

// ============================================
// TRIP PLANNING STATE
// ============================================

export type PlanningStep = 
  | 'input' 
  | 'scout-results' 
  | 'navigator-planning' 
  | 'navigator-results' 
  | 'concierge-planning'
  | 'concierge-results'
  | 'accountant-planning'
  | 'accountant-results'
  | 'quartermaster-planning'
  | 'complete';

export interface TripPlanningState {
  currentStep: PlanningStep;
  tripInput: TripInput | null;
  selectedDestination: DestinationSuggestion | null;
  scoutResponse: ScoutResponse | null;
  transportPlan: TransportPlan | null;
  activeAgents: string[];
  messages: string[];
}