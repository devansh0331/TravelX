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

export type TravelPace = 'relaxed' | 'moderate' | 'fast-paced' | 'very-fast';

// ============================================
// DESTINATION TYPES (Updated for Scout Agent)
// ============================================

export interface ScoutResponse {
  destinations: Destination[];
  searchContext: SearchContext;
}

export interface Destination {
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
  visaRequired: boolean;
  visaInfo: string;
  directFlightsFromIndia: boolean;
  indianTravelTips: string[];
  tags: string[];
  imageQuery: string;
  imageUrl?: string;
}

export interface WeatherBrief {
  season: string;
  temperature: string;
  conditions: string;
}

export interface CostEstimate {
  currency: string;
  costLevel: 'budget' | 'moderate' | 'luxury';
  dailyBudgetPerPerson: number;
  flightCostFromOrigin: number;
  note: string;
}

export interface SearchContext {
  origin: string;
  dates: string;
  duration: number;
  budget: number;
  travelers: number;
}

// ============================================
// TRANSPORT AGENT TYPES
// ============================================

export interface TransportResponse {
  options: TransportOption[];
  comparison: {
    fastest: string;
    cheapest: string;
    mostScenic: string;
    mostEcoFriendly: string;
  };
  summary: {
    recommendedOption: string;
    reason: string;
    averagePrice: number;
    averageDuration: string;
    currency: string;
  };
  searchContext: {
    origin: string;
    destination: string;
    dates: string;
    travelers: number;
    preferences: string[];
  };
}

export interface TransportOption {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'ferry' | 'car' | 'multiModal';
  name: string;
  description: string;
  totalDuration: string;
  totalDurationMinutes: number;
  totalDistance: string;
  segments: TransportSegment[];
  priceBreakdown: PriceBreakdown;
  totalPrice: number;
  pricePerPerson: number;
  bookingTips: string;
  baggageInfo: string;
  cancellationPolicy: string;
  ecoScore: number;
  comfortScore: number;
  convenienceScore: number;
  bestFor: string[];
  warnings: string[];
  imageQuery: string;
  imageUrl: string;
}

export interface TransportSegment {
  id: string;
  mode: 'flight' | 'train' | 'bus' | 'ferry' | 'car';
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  carrier: string;
  flightNumber?: string;
  trainNumber?: string;
  busNumber?: string;
  vesselName?: string;
  class: string;
  price: number;
  currency: string;
  notes: string;
}

export interface PriceBreakdown {
  basePrice: number;
  taxes: number;
  fees: number;
  baggageFees: number;
  totalPrice: number;
  currency: string;
  pricePerPerson: number;
}

// ============================================
// HOTEL AGENT TYPES
// ============================================

export interface HotelResponse {
  accommodations: Accommodation[];
  summary: HotelSummary;
  searchContext: {
    destination: string;
    dates: string;
    duration: number;
    budget: number;
    travelers: number;
    preferences: string[];
  };
}

export interface Accommodation {
  id: string;
  name: string;
  propertyType: string;
  matchScore: number;
  description: string;
  address: {
    street: string;
    city: string;
    country: string;
    nearbyLandmarks: string[];
    distanceToCenter: string;
  };
  starRating: number;
  guestRating: number;
  totalGuestRatingCount: number;
  priceBreakdown: {
    currency: string;
    pricePerNight: number;
    totalNights: number;
    basePrice: number;
    taxesAndFees: number;
    totalPrice: number;
    pricePerPerson: number;
  };
  deals: {
    hasDeal: boolean;
    dealType?: string;
    dealDescription?: string;
    savingsAmount?: number;
    savingsPercentage?: number;
    dealConditions?: string;
  };
  roomTypes: RoomType[];
  amenities: AmenityCategory[];
  policies: {
    checkIn: string;
    checkOut: string;
    cancellation: string;
    paymentMethods: string[];
    petPolicy: string;
    childPolicy: string;
  };
  uniqueSellingPoints: string[];
  recommendedFor: string[];
  imageQuery: string;
  imageUrl: string;
  bookingUrl: string;
  notes: string;
}

export interface RoomType {
  name: string;
  maxOccupancy: number;
  bedType: string;
  pricePerNight: number;
  available: boolean;
  features: string[];
}

export interface AmenityCategory {
  category: string;
  items: string[];
}

export interface HotelSummary {
  bestValuePick: string;
  luxuryPick: string;
  budgetPick: string;
  averageNightlyRate: number;
  totalEstimatedCost: number;
  potentialSavings: number;
}

// ============================================
// BUDGET AGENT TYPES
// ============================================

export interface BudgetResponse {
  totalBudget: {
    currency: string;
    currencySymbol: string;
    totalEstimated: number;
    totalOptimized: number;
    potentialSavings: number;
    savingsPercentage: number;
    budgetBuffer: number;
    finalRecommended: number;
  };
  breakdown: BudgetBreakdown;
  dailyBudget: {
    averagePerDay: number;
    optimizedPerDay: number;
    breakdown: {
      accommodation: number;
      food: number;
      transportation: number;
      activities: number;
      misc: number;
    };
    currency: string;
  };
  expenseCategories: ExpenseCategory[];
  savingOpportunities: SavingOpportunity[];
  financialTips: {
    currencyExchange: string[];
    paymentMethods: string[];
    hiddenCosts: string[];
    tippingGuide: {
      restaurants: string;
      hotels: string;
      tours: string;
      taxis: string;
      spas?: string;
    };
  };
  gstAndTaxes: {
    gstOnPackages: string;
    tcsOnInternationalSpends: string;
    travelInsuranceGst: string;
    forexGst: string;
    note?: string;
  };
  searchContext: {
    destination: string;
    dates: string;
    duration: number;
    budget: number;
    travelers: number;
    currency: string;
  };
}

export interface BudgetBreakdown {
  preTrip: BudgetCategory;
  duringTrip: BudgetCategory;
  postTrip: BudgetCategory;
  emergency: BudgetCategory;
}

export interface BudgetCategory {
  category: string;
  percentage: number;
  items: BudgetItem[];
  subtotal: number;
  optimizedSubtotal: number;
}

export interface BudgetItem {
  name: string;
  estimatedCost: number;
  optimizedCost: number;
  notes: string;
}

export interface ExpenseCategory {
  category: string;
  allocated: number;
  actual: number;
  remaining: number;
  items: string[];
  tips: string;
}

export interface SavingOpportunity {
  title: string;
  description: string;
  potentialSavings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
}

// ============================================
// NAVIGATOR AGENT TYPES (Legacy - Keep for compatibility)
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
  | 'transport-planning'
  | 'transport-results'
  | 'hotel-planning'
  | 'hotel-results'
  | 'budget-planning'
  | 'budget-results'
  | 'complete';

export interface TripPlanningState {
  currentStep: PlanningStep;
  tripInput: TripInput | null;
  selectedDestination: Destination | null;
  scoutResponse: ScoutResponse | null;
  transportResponse: TransportResponse | null;
  hotelResponse: HotelResponse | null;
  budgetResponse: BudgetResponse | null;
  activeAgents: string[];
  messages: string[];
  errors: string[];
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

export interface TransportState {
  isThinking: boolean;
  progress: number;
  statusMessage: string;
  error: string | null;
  response: TransportResponse | null;
}

export interface HotelState {
  isThinking: boolean;
  progress: number;
  statusMessage: string;
  error: string | null;
  response: HotelResponse | null;
}

export interface BudgetState {
  isThinking: boolean;
  progress: number;
  statusMessage: string;
  error: string | null;
  response: BudgetResponse | null;
}

// ============================================
// UTILITY TYPES
// ============================================

export type AgentType = 'scout' | 'transport' | 'hotel' | 'budget';

export interface AgentResponse {
  scout?: ScoutResponse;
  transport?: TransportResponse;
  hotel?: HotelResponse;
  budget?: BudgetResponse;
}

export interface AgentError {
  agent: AgentType;
  error: string;
  timestamp: Date;
}

export interface TripSummary {
  destination: Destination;
  transport: TransportOption;
  accommodation: Accommodation;
  budget: BudgetResponse;
  totalCost: number;
  totalSavings: number;
  duration: number;
  travelers: number;
}