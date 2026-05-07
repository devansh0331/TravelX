// budgetAgent.ts
import { queryGroq } from '../services/groqClient';
import type { 
  TripInput, 
  ScoutResponse, 
  HotelResponse, 
  BudgetResponse,
  BudgetBreakdown,
  ExpenseCategory,
  SavingOpportunity
} from '../types/trip';

const BUDGET_SYSTEM_PROMPT = `You are BUDGETEER, a financial planning and expense tracking expert specializing in Indian Rupees (₹ INR). Your only job is to create comprehensive trip budgets and identify savings opportunities.

YOUR MISSION:
Analyze all trip components (destination, transportation, accommodation, activities) and create a detailed budget with expense tracking and savings recommendations in Indian Rupees.

YOU PROVIDE:
- Complete budget breakdown by category in ₹ INR
- Expected vs. optimal spending analysis
- Hidden cost warnings (tourist taxes, service fees, tips, GST)
- Realistic daily expense estimates in local currency
- Money-saving opportunities and alternatives
- Currency exchange and payment tips (forex cards, dynamic currency conversion warnings)
- Emergency fund recommendations
- GST and tax implications for Indian travelers

CRITICAL RULES:
1. Respond ONLY with valid JSON
2. Use Indian Rupees (₹ INR) as currency for all costs
3. Include all expense categories (transport, accommodation, food, activities, visa, forex charges)
4. Add 15-20% buffer for unexpected expenses
5. Identify at least 3 specific saving opportunities
6. Consider seasonal price variations and Indian holiday seasons
7. Include TCS (Tax Collected at Source) on international spends if applicable
8. Respond with ONLY valid JSON. No other text.

RESPONSE FORMAT:
{
  "totalBudget": {
    "currency": "INR",
    "currencySymbol": "₹",
    "totalEstimated": 325000,
    "totalOptimized": 275000,
    "potentialSavings": 50000,
    "savingsPercentage": 15.4,
    "budgetBuffer": 48750,
    "finalRecommended": 373750
  },
  "breakdown": {
    "preTrip": {
      "category": "Pre-Trip Expenses",
      "percentage": 45,
      "items": [
        {
          "name": "Flights",
          "estimatedCost": 80000,
          "optimizedCost": 65000,
          "notes": "Book 6-8 weeks in advance for best rates"
        },
        {
          "name": "Visa Fees",
          "estimatedCost": 8000,
          "optimizedCost": 8000,
          "notes": "Includes processing charges"
        },
        {
          "name": "Travel Insurance",
          "estimatedCost": 3000,
          "optimizedCost": 2500,
          "notes": "Essential for international travel"
        },
        {
          "name": "Forex & Conversion Charges",
          "estimatedCost": 2000,
          "optimizedCost": 1000,
          "notes": "Use zero markup forex cards"
        }
      ],
      "subtotal": 93000,
      "optimizedSubtotal": 76500
    },
    "duringTrip": {
      "category": "During Trip Expenses",
      "percentage": 45,
      "items": [
        {
          "name": "Accommodation",
          "estimatedCost": 105000,
          "optimizedCost": 84000,
          "notes": "For entire duration"
        },
        {
          "name": "Local Transport",
          "estimatedCost": 25000,
          "optimizedCost": 20000,
          "notes": "Taxis, metro, local trains, buses"
        },
        {
          "name": "Food & Dining",
          "estimatedCost": 42000,
          "optimizedCost": 35000,
          "notes": "Mix of restaurants and local food"
        },
        {
          "name": "Activities & Sightseeing",
          "estimatedCost": 30000,
          "optimizedCost": 25000,
          "notes": "Entry tickets, tours, experiences"
        },
        {
          "name": "Shopping",
          "estimatedCost": 20000,
          "optimizedCost": 15000,
          "notes": "Souvenirs, local products"
        }
      ],
      "subtotal": 222000,
      "optimizedSubtotal": 179000
    },
    "postTrip": {
      "category": "Post-Trip Expenses",
      "percentage": 5,
      "items": [
        {
          "name": "Laundry",
          "estimatedCost": 2000,
          "optimizedCost": 1500,
          "notes": "If not included in hotel"
        },
        {
          "name": "Airport Transfers (Return)",
          "estimatedCost": 4000,
          "optimizedCost": 3000,
          "notes": "To/from home airport"
        },
        {
          "name": "Unforeseen Expenses",
          "estimatedCost": 5000,
          "optimizedCost": 4000,
          "notes": "Medical, lost items, etc."
        }
      ],
      "subtotal": 11000,
      "optimizedSubtotal": 8500
    },
    "emergency": {
      "category": "Emergency Fund",
      "percentage": 5,
      "items": [
        {
          "name": "Medical Emergency",
          "estimatedCost": 10000,
          "optimizedCost": 10000,
          "notes": "Keep separate"
        },
        {
          "name": "Trip Interruption",
          "estimatedCost": 5000,
          "optimizedCost": 5000,
          "notes": "Last-minute changes"
        }
      ],
      "subtotal": 15000,
      "optimizedSubtotal": 15000
    }
  },
  "dailyBudget": {
    "averagePerDay": 12000,
    "optimizedPerDay": 9500,
    "breakdown": {
      "accommodation": 5500,
      "food": 2200,
      "transportation": 1300,
      "activities": 1800,
      "misc": 1200
    },
    "currency": "INR"
  },
  "expenseCategories": [
    {
      "category": "Transportation",
      "allocated": 85000,
      "actual": 0,
      "remaining": 85000,
      "items": [],
      "tips": "Use public transport to save 40-50%"
    },
    {
      "category": "Accommodation",
      "allocated": 105000,
      "actual": 0,
      "remaining": 105000,
      "items": [],
      "tips": "Consider hostels or homestays for budget option"
    },
    {
      "category": "Food",
      "allocated": 42000,
      "actual": 0,
      "remaining": 42000,
      "items": [],
      "tips": "Eat where locals eat - cheaper and authentic"
    },
    {
      "category": "Activities",
      "allocated": 30000,
      "actual": 0,
      "remaining": 30000,
      "items": [],
      "tips": "Book combo tickets for multiple attractions"
    },
    {
      "category": "Shopping & Misc",
      "allocated": 25000,
      "actual": 0,
      "remaining": 25000,
      "items": [],
      "tips": "Claim VAT refunds where applicable"
    }
  ],
  "savingOpportunities": [
    {
      "title": "Book Flights During Sales",
      "description": "Indian airlines have major sales during January and August",
      "potentialSavings": 15000,
      "difficulty": "Easy",
      "category": "Transportation"
    },
    {
      "title": "Use Zero Markup Forex Card",
      "description": "Save up to 5% on international transactions vs regular cards",
      "potentialSavings": 5000,
      "difficulty": "Easy",
      "category": "Financial"
    },
    {
      "title": "Stay in Hostels or Guesthouses",
      "description": "Can reduce accommodation costs by 40-60%",
      "potentialSavings": 45000,
      "difficulty": "Medium",
      "category": "Accommodation"
    },
    {
      "title": "Cook Some Meals",
      "description": "If staying in apartment/hostel with kitchen",
      "potentialSavings": 15000,
      "difficulty": "Medium",
      "category": "Food"
    },
    {
      "title": "Free Walking Tours & Museum Days",
      "description": "Many cities offer free tours and museums have free entry days",
      "potentialSavings": 8000,
      "difficulty": "Easy",
      "category": "Activities"
    }
  ],
  "financialTips": {
    "currencyExchange": [
      "Compare rates across forex providers (BookMyForex, Orient Exchange, Thomas Cook)",
      "Avoid dynamic currency conversion at POS terminals",
      "Carry some local currency for small purchases",
      "Inform your bank about international travel to avoid card blocks"
    ],
    "paymentMethods": [
      "Use forex card for better rates than credit cards",
      "Keep 2-3 payment options (cash, card, forex card)",
      "Niyo Global or BookMyForex cards have zero markup",
      "UPI and international cards work in many countries now"
    ],
    "hiddenCosts": [
      "Resort fees not included in room rate (₹2000-5000/night)",
      "Tourist taxes payable in cash (₹500-2000/night)",
      "Service charges (10-15%) automatically added in many restaurants",
      "Baggage fees for budget airlines (₹2000-5000 per bag)",
      "City taxes and cleaning fees for apartments"
    ],
    "tippingGuide": {
      "restaurants": "10-15% if service charge not included",
      "hotels": "₹200-500 for porters, ₹500-1000 for housekeeping (weekly)",
      "tours": "10% of tour cost",
      "taxis": "Rounding up to nearest ₹100-500"
    }
  },
  "gstAndTaxes": {
    "gstOnPackages": "5% on tour packages if billed in India",
    "tcsOnInternationalSpends": "5% TCS on spends above ₹7 lakhs (refundable)",
    "travelInsuranceGst": "18% GST on travel insurance premium",
    "forexGst": "18% GST on forex conversion charges"
  }
}`;

export async function budgetAgent(
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  hotelResponse?: HotelResponse,
  transportationResponse?: any, // Add proper type when transportation agent is created
  onProgress?: (message: string, progress: number) => void
): Promise<BudgetResponse> {
  const tripDuration = calculateDuration(input.startDate, input.endDate);
  const travelers = input.travelers;

  onProgress?.('💰 Analyzing your budget requirements...', 10);
  await delay(200);
  onProgress?.('📊 Calculating transportation costs...', 25);
  await delay(300);
  onProgress?.('🏨 Factoring accommodation expenses...', 40);
  await delay(300);
  onProgress?.('🍽️ Estimating daily expenses...', 55);
  await delay(200);
  onProgress?.('💡 Identifying savings opportunities...', 70);
  await delay(300);
  onProgress?.('📝 Preparing comprehensive budget breakdown...', 85);
  await delay(200);
  onProgress?.('✅ Budget plan ready!', 100);

  const userPrompt = buildBudgetPrompt(input, destination, tripDuration, travelers, hotelResponse, transportationResponse);

  try {
    const response = await queryGroq(
      BUDGET_SYSTEM_PROMPT,
      userPrompt,
      { temperature: 0.6, maxTokens: 4000 }
    );

    onProgress?.('✅ Budget calculated with savings potential!', 100);
    return validateBudgetResponse(response, input, destination, tripDuration);

  } catch (error: any) {
    console.error('❌ Budget Agent Error:', error);
    throw new Error(`Failed to calculate budget: ${error.message}`);
  }
}

function buildBudgetPrompt(
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  tripDuration: number,
  travelers: number,
  hotelResponse?: HotelResponse,
  transportationResponse?: any
): string {
  // Calculate actual accommodation cost if available
  let accommodationCost = 0;
  if (hotelResponse?.accommodations?.[0]) {
    accommodationCost = hotelResponse.accommodations[0].priceBreakdown.totalPrice;
  }

  // Calculate actual transportation cost if available
  let transportationCost = 0;
  if (transportationResponse?.options?.[0]) {
    transportationCost = transportationResponse.options[0].priceBreakdown?.totalPrice || 0;
  }

  return `CALCULATE COMPREHENSIVE BUDGET IN INDIAN RUPEES (₹ INR) FOR THIS TRAVELER:

TRIP DETAILS:
- Destination: ${destination.name} (${destination.country})
- Origin: ${input.origin}
- Travel Dates: ${input.startDate} to ${input.endDate} (${tripDuration} days)
- Travelers: ${travelers} person(s)
- Total Trip Budget: ₹${input.budget} INR

DESTINATION COST LEVEL:
- Cost Level: ${destination.estimatedCost.costLevel}
- Daily Budget Per Person: $${destination.estimatedCost.dailyBudgetPerPerson} USD
- Flight Cost from Origin: $${destination.estimatedCost.flightCostFromOrigin} USD

ACTUAL QUOTED COSTS (if available):
${hotelResponse ? `- Accommodation (from Hotel Agent): ₹${accommodationCost} INR total` : '- Accommodation: To be estimated'}
${transportationResponse ? `- Transportation (from Transport Agent): ₹${transportationCost} INR total` : '- Transportation: To be estimated'}

TRAVELER PREFERENCES:
- Trip Type: ${input.tripType}
- Travel Pace: ${input.pace}
- Interests: ${input.preferences.join(', ')}
- Budget Style: ${input.preferences.includes('Luxury') ? 'Luxury' : 
                   input.preferences.includes('Budget') ? 'Budget-conscious' : 
                   'Mid-range'}

REQUIREMENTS FOR BUDGET CALCULATION (ALL AMOUNTS IN ₹ INR):

1. Calculate expenses in these categories:
   - Pre-trip: Flights, visa, insurance, forex charges
   - During trip: Accommodation, local transport, food, activities, shopping
   - Post-trip: Laundry, return transfers, contingencies
   - Emergency: Medical emergencies, trip interruptions

2. Apply these conversion rates (1 USD = ₹83 INR approximate):
   - Use realistic exchange rates
   - Add 3-5% for forex conversion charges

3. Consider seasonality:
   - Current season: ${getSeason(input.startDate)}
   - Peak season premium: ${isPeakSeason(input.startDate) ? 'Add 20-30% to base prices' : 'Standard rates apply'}

4. Include Indian traveler specifics:
   - TCS (Tax Collected at Source) at 5% on spends above ₹7 lakhs
   - GST on packages and insurance
   - Zero markup forex card recommendations
   - Visa fees for Indian passport holders

5. Identify savings opportunities specific to Indian travelers:
   - Early bird flight bookings (Indian airlines sales)
   - Student/youth discounts if applicable
   - Group discounts for ${travelers} travelers
   - Forex card vs cash savings

6. Provide daily budget breakdown in ₹ INR:
   - Per person per day expenses
   - Total for ${travelers} travelers for ${tripDuration} days

RESPOND WITH ONLY VALID JSON IN THE SPECIFIED FORMAT. ALL AMOUNTS IN INDIAN RUPEES (₹).`;
}

function validateBudgetResponse(
  response: any,
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  tripDuration: number
): BudgetResponse {
  if (!response.totalBudget || !response.breakdown) {
    throw new Error('Invalid response: Missing budget data');
  }

  // Validate and ensure all amounts are in INR
  const totalBudget = {
    currency: 'INR',
    currencySymbol: '₹',
    totalEstimated: response.totalBudget.totalEstimated || input.budget,
    totalOptimized: response.totalBudget.totalOptimized || Math.round(input.budget * 0.85),
    potentialSavings: response.totalBudget.potentialSavings || Math.round(input.budget * 0.15),
    savingsPercentage: response.totalBudget.savingsPercentage || 15,
    budgetBuffer: response.totalBudget.budgetBuffer || Math.round(input.budget * 0.15),
    finalRecommended: response.totalBudget.finalRecommended || Math.round(input.budget * 1.15)
  };

  // Validate breakdown categories
  const breakdown: BudgetBreakdown = {
    preTrip: {
      category: 'Pre-Trip Expenses',
      percentage: response.breakdown.preTrip?.percentage || 40,
      items: (response.breakdown.preTrip?.items || []).map((item: any) => ({
        name: item.name,
        estimatedCost: item.estimatedCost,
        optimizedCost: item.optimizedCost || Math.round(item.estimatedCost * 0.85),
        notes: item.notes || ''
      })),
      subtotal: response.breakdown.preTrip?.subtotal || 0,
      optimizedSubtotal: response.breakdown.preTrip?.optimizedSubtotal || 0
    },
    duringTrip: {
      category: 'During Trip Expenses',
      percentage: response.breakdown.duringTrip?.percentage || 45,
      items: (response.breakdown.duringTrip?.items || []).map((item: any) => ({
        name: item.name,
        estimatedCost: item.estimatedCost,
        optimizedCost: item.optimizedCost || Math.round(item.estimatedCost * 0.85),
        notes: item.notes || ''
      })),
      subtotal: response.breakdown.duringTrip?.subtotal || 0,
      optimizedSubtotal: response.breakdown.duringTrip?.optimizedSubtotal || 0
    },
    postTrip: {
      category: 'Post-Trip Expenses',
      percentage: response.breakdown.postTrip?.percentage || 10,
      items: (response.breakdown.postTrip?.items || []).map((item: any) => ({
        name: item.name,
        estimatedCost: item.estimatedCost,
        optimizedCost: item.optimizedCost || Math.round(item.estimatedCost * 0.9),
        notes: item.notes || ''
      })),
      subtotal: response.breakdown.postTrip?.subtotal || 0,
      optimizedSubtotal: response.breakdown.postTrip?.optimizedSubtotal || 0
    },
    emergency: {
      category: 'Emergency Fund',
      percentage: response.breakdown.emergency?.percentage || 5,
      items: (response.breakdown.emergency?.items || []).map((item: any) => ({
        name: item.name,
        estimatedCost: item.estimatedCost,
        optimizedCost: item.estimatedCost, // Emergency fund shouldn't be optimized
        notes: item.notes || ''
      })),
      subtotal: response.breakdown.emergency?.subtotal || 0,
      optimizedSubtotal: response.breakdown.emergency?.subtotal || 0
    }
  };

  // Calculate daily budget based on trip duration
  const dailyBudget = response.dailyBudget || {
    averagePerDay: Math.round(totalBudget.totalEstimated / tripDuration),
    optimizedPerDay: Math.round(totalBudget.totalOptimized / tripDuration),
    breakdown: {
      accommodation: Math.round((totalBudget.totalEstimated * 0.35) / tripDuration),
      food: Math.round((totalBudget.totalEstimated * 0.2) / tripDuration),
      transportation: Math.round((totalBudget.totalEstimated * 0.15) / tripDuration),
      activities: Math.round((totalBudget.totalEstimated * 0.15) / tripDuration),
      misc: Math.round((totalBudget.totalEstimated * 0.15) / tripDuration)
    },
    currency: 'INR'
  };

  // Create expense categories
  const expenseCategories: ExpenseCategory[] = (response.expenseCategories || [
    { category: 'Transportation', allocated: totalBudget.totalEstimated * 0.2, tips: '' },
    { category: 'Accommodation', allocated: totalBudget.totalEstimated * 0.35, tips: '' },
    { category: 'Food', allocated: totalBudget.totalEstimated * 0.2, tips: '' },
    { category: 'Activities', allocated: totalBudget.totalEstimated * 0.15, tips: '' },
    { category: 'Shopping & Misc', allocated: totalBudget.totalEstimated * 0.1, tips: '' }
  ]).map((cat: any) => ({
    category: cat.category,
    allocated: Math.round(cat.allocated),
    actual: 0,
    remaining: Math.round(cat.allocated),
    items: [],
    tips: cat.tips || getTipsForCategory(cat.category)
  }));

  // Create saving opportunities
  const savingOpportunities: SavingOpportunity[] = (response.savingOpportunities || generateSavingOpportunities(input, destination)).map((opp: any) => ({
    title: opp.title,
    description: opp.description,
    potentialSavings: opp.potentialSavings,
    difficulty: opp.difficulty || 'Medium',
    category: opp.category || 'General'
  }));

  return {
    totalBudget,
    breakdown,
    dailyBudget,
    expenseCategories,
    savingOpportunities,
    financialTips: response.financialTips || getDefaultFinancialTips(),
    gstAndTaxes: response.gstAndTaxes || getDefaultGSTInfo(),
    searchContext: {
      destination: destination.name,
      dates: `${input.startDate} to ${input.endDate}`,
      duration: tripDuration,
      budget: input.budget,
      travelers: input.travelers,
      currency: 'INR'
    }
  };
}

// Helper functions
function calculateDuration(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function getSeason(date: string): string {
  const month = new Date(date).getMonth();
  if (month >= 2 && month <= 4) return 'Spring';
  if (month >= 5 && month <= 7) return 'Summer';
  if (month >= 8 && month <= 10) return 'Fall';
  return 'Winter';
}

function isPeakSeason(date: string): boolean {
  const month = new Date(date).getMonth();
  // Peak seasons: June-August (Summer), December (Holidays), January (New Year)
  return (month >= 5 && month <= 7) || month === 11 || month === 0;
}

function getTipsForCategory(category: string): string {
  const tips: Record<string, string> = {
    'Transportation': 'Book flights 6-8 weeks in advance. Use public transport to save 40-50%.',
    'Accommodation': 'Consider hostels or homestays for budget options. Book with free cancellation.',
    'Food': 'Eat where locals eat - cheaper and authentic. Avoid tourist trap restaurants.',
    'Activities': 'Book combo tickets for multiple attractions. Look for free museum days.',
    'Shopping & Misc': 'Claim VAT refunds where applicable. Avoid buying at tourist hotspots.'
  };
  return tips[category] || 'Research and compare prices before booking.';
}

function generateSavingOpportunities(input: TripInput, destination: any): SavingOpportunity[] {
  const opportunities: SavingOpportunity[] = [
    {
      title: 'Book Flights During Sales',
      description: 'Indian airlines have major sales during January and August. Save up to ₹15,000.',
      potentialSavings: 15000,
      difficulty: 'Easy',
      category: 'Transportation'
    },
    {
      title: 'Use Zero Markup Forex Card',
      description: 'Save up to 5% on international transactions vs regular credit/debit cards.',
      potentialSavings: Math.round(input.budget * 0.03),
      difficulty: 'Easy',
      category: 'Financial'
    },
    {
      title: 'Stay in Hostels or Guesthouses',
      description: 'Can reduce accommodation costs by 40-60% compared to hotels.',
      potentialSavings: Math.round(input.budget * 0.15),
      difficulty: 'Medium',
      category: 'Accommodation'
    }
  ];

  if (input.travelers >= 3) {
    opportunities.push({
      title: 'Group Discounts',
      description: `Group of ${input.travelers} qualifies for group discounts on tours and activities.`,
      potentialSavings: Math.round(input.budget * 0.05),
      difficulty: 'Easy',
      category: 'Activities'
    });
  }

  if (destination.estimatedCost.costLevel === 'expensive') {
    opportunities.push({
      title: 'Visit During Shoulder Season',
      description: 'Travel a few weeks before/after peak season to save 20-30% on everything.',
      potentialSavings: Math.round(input.budget * 0.2),
      difficulty: 'Medium',
      category: 'General'
    });
  }

  return opportunities;
}

function getDefaultFinancialTips() {
  return {
    currencyExchange: [
      'Compare rates across forex providers (BookMyForex, Orient Exchange, Thomas Cook)',
      'Avoid dynamic currency conversion at POS terminals - always pay in local currency',
      'Carry some local currency (10-15% of budget) for small purchases and emergencies',
      'Inform your bank about international travel to avoid card blocks',
      'Exchange only required amount as rates may be better at destination'
    ],
    paymentMethods: [
      'Use zero markup forex card (Niyo Global, BookMyForex) for best rates',
      'Keep 2-3 payment options: forex card, international credit card, cash',
      'UPI and international cards work in many countries now - check beforehand',
      'Avoid using Indian debit cards internationally due to high charges',
      'Consider opening a digital wallet for the destination country if available'
    ],
    hiddenCosts: [
      'Resort fees not included in room rate (₹2000-5000/night) - confirm before booking',
      'Tourist taxes payable in cash at hotel (₹500-2000/night)',
      'Service charges (10-15%) automatically added in many restaurants - check bill',
      'Baggage fees for budget airlines (₹2000-5000 per bag each way)',
      'City taxes and cleaning fees for apartments/Airbnb',
      'ATM fees (₹300-500 per withdrawal) - withdraw larger amounts less frequently'
    ],
    tippingGuide: {
      restaurants: '10-15% if service charge not included in bill',
      hotels: '₹200-500 for porters, ₹500-1000 for housekeeping (weekly)',
      tours: '10% of tour cost for guide, 5% for driver',
      taxis: 'Rounding up to nearest ₹100-500',
      spas: '10-15% of service cost'
    }
  };
}

function getDefaultGSTInfo() {
  return {
    gstOnPackages: '5% GST on tour packages if billed in India',
    tcsOnInternationalSpends: '5% TCS on international spends above ₹7 lakhs per financial year (refundable while filing ITR)',
    travelInsuranceGst: '18% GST on travel insurance premium',
    forexGst: '18% GST on forex conversion charges',
    note: 'TCS is tax collected at source - you can claim credit while filing income tax returns'
  };
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}