// hotelAgent.ts
import { queryGroq } from '../services/groqClient';
import type { TripInput, ScoutResponse, HotelResponse, Accommodation } from '../types/trip';

const HOTEL_SYSTEM_PROMPT = `You are HOSPITALITY, a hotel booking and accommodation expert. Your only job is to find perfect stays that balance experience, affordability, and convenience.

YOUR MISSION:
Analyze traveler preferences and destination details to suggest the best accommodation options with exclusive deals.

YOU PROVIDE:
- Top hotel/resort/apartment options with match scores
- Detailed property information including amenities and unique features
- Pricing breakdown, deals, and savings opportunities
- Location insights and nearby attractions
- A 'imageQuery' field for property photos

CRITICAL RULES:
1. Respond ONLY with valid JSON
2. Suggest 3-5 accommodation options per destination
3. Include at least one budget, one mid-range, and one luxury option
4. Calculate realistic taxes and fees (10-18%)
5. Always highlight special deals (early bird, last minute, package discounts)
6. Respond with ONLY valid JSON. No other text.

RESPONSE FORMAT:
{
  "accommodations": [
    {
      "name": "Property Name",
      "propertyType": "Hotel | Resort | Boutique | Apartment | Hostel",
      "matchScore": 94,
      "description": "2-3 sentences describing the property experience",
      "address": {
        "street": "Street address",
        "city": "City",
        "country": "Country",
        "nearbyLandmarks": ["Landmark 1", "Landmark 2"],
        "distanceToCenter": "1.2 km"
      },
      "starRating": 4.5,
      "guestRating": 8.9,
      "totalGuestRatingCount": 1245,
      "priceBreakdown": {
        "currency": "USD",
        "pricePerNight": 150,
        "totalNights": 5,
        "basePrice": 750,
        "taxesAndFees": 112.50,
        "totalPrice": 862.50,
        "pricePerPerson": 431.25
      },
      "deals": {
        "hasDeal": true,
        "dealType": "Early Bird | Last Minute | Stay Longer | Package",
        "dealDescription": "Save 15% when booking 30 days in advance",
        "savingsAmount": 129.38,
        "savingsPercentage": 15,
        "dealConditions": "Minimum 3 nights stay, non-refundable"
      },
      "roomTypes": [
        {
          "name": "Deluxe King Room",
          "maxOccupancy": 2,
          "bedType": "King bed",
          "pricePerNight": 180,
          "available": true,
          "features": ["City view", "Free WiFi", "Breakfast included"]
        }
      ],
      "amenities": [
        {
          "category": "Essential",
          "items": ["Free WiFi", "Air conditioning", "Private bathroom"]
        }
      ],
      "policies": {
        "checkIn": "14:00",
        "checkOut": "11:00",
        "cancellation": "Free cancellation up to 7 days before check-in",
        "paymentMethods": ["Credit Card", "PayPal"],
        "petPolicy": "Pets allowed on request",
        "childPolicy": "Children 12 and under stay free"
      },
      "uniqueSellingPoints": [
        "Rooftop pool with city views",
        "Free airport shuttle",
        "Authentic local breakfast"
      ],
      "recommendedFor": ["Couples", "Business", "Families"],
      "imageQuery": "luxury hotel pool terrace view",
      "bookingUrl": "https://example.com/booking/123",
      "notes": "Additional important information"
    }
  ],
  "summary": {
    "bestValuePick": "Property Name with best price/quality ratio",
    "luxuryPick": "Highest rated premium property",
    "budgetPick": "Most affordable quality option",
    "averageNightlyRate": 165.50,
    "totalEstimatedCost": 2587.50,
    "potentialSavings": 388.13
  }
}`;

export async function hotelAgent(
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  onProgress?: (message: string, progress: number) => void
): Promise<HotelResponse> {
  const tripDuration = calculateDuration(input.startDate, input.endDate);
  const travelers = input.travelers;

  onProgress?.('🏨 Finding best accommodation options...', 10);
  await delay(200);
  onProgress?.('🔍 Analyzing location and preferences...', 30);
  await delay(300);
  onProgress?.('💰 Checking deals and availability...', 60);
  await delay(300);
  onProgress?.('✨ Curating personalized recommendations...', 80);
  await delay(200);

  const userPrompt = buildHotelPrompt(input, destination, tripDuration, travelers);

  try {
    const response = await queryGroq(
      HOTEL_SYSTEM_PROMPT,
      userPrompt,
      { temperature: 0.7, maxTokens: 3500 }
    );

    onProgress?.('✅ Best stays found with exclusive deals!', 100);
    return validateHotelResponse(response, input, destination, tripDuration);

  } catch (error: any) {
    console.error('❌ Hotel Agent Error:', error);
    throw new Error(`Failed to find accommodations: ${error.message}`);
  }
}

function buildHotelPrompt(
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  tripDuration: number,
  travelers: number
): string {
  return `FIND THE BEST ACCOMMODATIONS FOR THIS TRAVELER:

TRIP DETAILS:
- Destination: ${destination.name}
- Travel Dates: ${input.startDate} to ${input.endDate} (${tripDuration} nights)
- Travelers: ${travelers} adult(s)${travelers > 1 ? ' (sharing rooms)' : ''}
- Total Trip Budget: $${input.budget} USD
- Preferred Accommodation Budget: $${Math.round(input.budget * 0.4)} USD (40% of total budget)

TRAVELER PREFERENCES:
- Trip Type: ${input.tripType}
- Travel Pace: ${input.pace}
- Interests: ${input.preferences.join(', ')}
- Special Needs: ${input.specialNeeds || 'None'}
- Accommodation Style: ${input.preferences.includes('Luxury') ? 'Luxury' : 
                         input.preferences.includes('Budget') ? 'Budget-friendly' : 
                         'Balanced value for money'}

DESTINATION INSIGHTS:
- Best Areas: City center, near main attractions, local neighborhoods
- Season: ${getSeason(input.startDate)}
- Expected occupancy: ${isPeakSeason(input.startDate) ? 'High (book early!)' : 'Moderate'}

REQUIREMENTS FOR EACH ACCOMMODATION:
1. Calculate total cost including all taxes (10-18%) and fees
2. Find at least one active deal (early bird, last minute, loyalty, package)
3. Ensure amenities match traveler interests
4. Consider location convenience for sightseeing
5. Provide REALISTIC pricing for ${destination.estimatedCost.costLevel} cost level
6. For ${travelers} travelers, suggest appropriate room types

RESPOND WITH ONLY VALID JSON IN THE SPECIFIED FORMAT.`;
}

function validateHotelResponse(
  response: any,
  input: TripInput,
  destination: ScoutResponse['destinations'][0],
  tripDuration: number
): HotelResponse {
  if (!response.accommodations || !Array.isArray(response.accommodations)) {
    throw new Error('Invalid response: No accommodations found');
  }

  const validatedAccommodations: Accommodation[] = response.accommodations.map((hotel: any, index: number) => {
    // Calculate realistic total nights
    const totalNights = tripDuration;
    
    // Ensure price calculations are logical
    const basePrice = hotel.priceBreakdown?.pricePerNight * totalNights || 
                     hotel.priceBreakdown?.basePrice || 
                     destination.estimatedCost.dailyBudgetPerPerson * totalNights;
    
    const taxesAndFees = hotel.priceBreakdown?.taxesAndFees || (basePrice * 0.12);
    let totalPrice = hotel.priceBreakdown?.totalPrice || (basePrice + taxesAndFees);
    
    // Calculate savings if deal exists
    let savingsAmount = 0;
    let savingsPercentage = 0;
    if (hotel.deals?.hasDeal) {
      savingsPercentage = hotel.deals?.savingsPercentage || 
                         (hotel.deals?.dealType === 'Early Bird' ? 15 : 
                          hotel.deals?.dealType === 'Last Minute' ? 20 : 10);
      savingsAmount = totalPrice * (savingsPercentage / 100);
      totalPrice = totalPrice - savingsAmount;
    }

    // Create consistent image ID
    const imageId = getHotelImageId(hotel.name || `${destination.name} Hotel ${index}`, destination.name);
    
    return {
      id: `hotel_${Date.now()}_${index}_${Math.random()}`,
      name: hotel.name || `${destination.name} ${hotel.propertyType || 'Hotel'}`,
      propertyType: hotel.propertyType || determinePropertyType(hotel.priceBreakdown?.pricePerNight, destination),
      matchScore: hotel.matchScore || calculateMatchScore(hotel, input),
      description: hotel.description || `Wonderful ${hotel.propertyType || 'hotel'} in the heart of ${destination.name}`,
      
      address: {
        street: hotel.address?.street || 'Central Location',
        city: hotel.address?.city || destination.name.split(',')[0],
        country: hotel.address?.country || destination.country,
        nearbyLandmarks: hotel.address?.nearbyLandmarks || [
          `Downtown ${destination.name.split(',')[0]}`,
          'Popular restaurants',
          'Shopping areas'
        ],
        distanceToCenter: hotel.address?.distanceToCenter || `${Math.floor(Math.random() * 3) + 1}.${Math.floor(Math.random() * 9)} km`
      },
      
      starRating: hotel.starRating || getStarRating(hotel.priceBreakdown?.pricePerNight, destination),
      guestRating: hotel.guestRating || parseFloat((7 + Math.random() * 2.5).toFixed(1)),
      totalGuestRatingCount: hotel.totalGuestRatingCount || Math.floor(Math.random() * 3000) + 200,
      
      priceBreakdown: {
        currency: hotel.priceBreakdown?.currency || 'USD',
        pricePerNight: hotel.priceBreakdown?.pricePerNight || 
                      Math.round(destination.estimatedCost.dailyBudgetPerPerson / 2),
        totalNights: totalNights,
        basePrice: basePrice,
        taxesAndFees: taxesAndFees,
        totalPrice: totalPrice,
        pricePerPerson: parseFloat((totalPrice / input.travelers).toFixed(2))
      },
      
      deals: {
        hasDeal: hotel.deals?.hasDeal || shouldHaveDeal(input.startDate),
        dealType: hotel.deals?.dealType || getDealType(input.startDate),
        dealDescription: hotel.deals?.dealDescription || getDealDescription(hotel),
        savingsAmount: savingsAmount,
        savingsPercentage: savingsPercentage,
        dealConditions: hotel.deals?.dealConditions || getDealConditions(hotel)
      },
      
      roomTypes: hotel.roomTypes || generateRoomTypes(hotel, input.travelers),
      
      amenities: hotel.amenities || generateAmenities(input.preferences, hotel.propertyType),
      
      policies: {
        checkIn: hotel.policies?.checkIn || '14:00',
        checkOut: hotel.policies?.checkOut || '11:00',
        cancellation: hotel.policies?.cancellation || getCancellationPolicy(input.startDate),
        paymentMethods: hotel.policies?.paymentMethods || ['Credit Card', 'Debit Card'],
        petPolicy: hotel.policies?.petPolicy || determinePetPolicy(hotel),
        childPolicy: hotel.policies?.childPolicy || 'Children welcome'
      },
      
      uniqueSellingPoints: hotel.uniqueSellingPoints || generateUniqueSellingPoints(hotel, destination),
      recommendedFor: hotel.recommendedFor || determineRecommendedFor(input.tripType),
      
      imageQuery: hotel.imageQuery || `${hotel.name || destination.name} ${hotel.propertyType || 'hotel'} room elegant`,
      imageUrl: `https://picsum.photos/seed/${imageId}/800/600`,
      
      bookingUrl: hotel.bookingUrl || generateBookingUrl(hotel.name || destination.name, destination.name),
      notes: hotel.notes || generateNotes(hotel, input)
    };
  });

  // Sort by match score
  validatedAccommodations.sort((a: Accommodation, b: Accommodation) => b.matchScore - a.matchScore);
  
  const summary = response.summary || {
    bestValuePick: findBestValuePick(validatedAccommodations),
    luxuryPick: findLuxuryPick(validatedAccommodations),
    budgetPick: findBudgetPick(validatedAccommodations),
    averageNightlyRate: calculateAverageNightlyRate(validatedAccommodations),
    totalEstimatedCost: calculateTotalCost(validatedAccommodations),
    potentialSavings: calculateTotalSavings(validatedAccommodations)
  };

  return {
    accommodations: validatedAccommodations,
    summary: summary,
    searchContext: {
      destination: destination.name,
      dates: `${input.startDate} to ${input.endDate}`,
      duration: calculateDuration(input.startDate, input.endDate),
      budget: input.budget,
      travelers: input.travelers,
      preferences: input.preferences
    }
  };
}

// Helper functions
function calculateDuration(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function getHotelImageId(hotelName: string, destinationName: string): number {
  const str = `${hotelName}-${destinationName}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash % 1000);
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

function determinePropertyType(pricePerNight: number | undefined, destination: any): string {
  if (!pricePerNight) return 'Hotel';
  const dailyBudget = destination.estimatedCost.dailyBudgetPerPerson;
  if (pricePerNight < dailyBudget * 0.5) return 'Hostel';
  if (pricePerNight < dailyBudget) return 'Hotel';
  if (pricePerNight < dailyBudget * 1.5) return 'Boutique Hotel';
  return 'Resort';
}

function shouldHaveDeal(startDate: string): boolean {
  const daysUntilTrip = Math.ceil((new Date(startDate).getTime() - Date.now()) / (1000 * 3600 * 24));
  return daysUntilTrip > 30 || daysUntilTrip < 7;
}

function getDealType(startDate: string): string {
  const daysUntilTrip = Math.ceil((new Date(startDate).getTime() - Date.now()) / (1000 * 3600 * 24));
  if (daysUntilTrip > 30) return 'Early Bird';
  if (daysUntilTrip < 7) return 'Last Minute';
  if (daysUntilTrip > 14 && daysUntilTrip < 30) return 'Stay Longer';
  return 'Seasonal Special';
}

function getDealDescription(hotel: any): string {
  if (hotel.deals?.dealType === 'Early Bird') {
    return `Book 30+ days in advance and save ${hotel.deals?.savingsPercentage || 15}%`;
  }
  if (hotel.deals?.dealType === 'Last Minute') {
    return `Last minute booking! Save ${hotel.deals?.savingsPercentage || 20}%`;
  }
  return `Special offer: Save ${hotel.deals?.savingsPercentage || 10}% on your stay`;
}

function getDealConditions(hotel: any): string {
  return `${hotel.deals?.dealType === 'Early Bird' ? 'Minimum 3 nights stay. ' : ''}Non-refundable deposit required. Valid for standard rooms only.`;
}

function generateRoomTypes(hotel: any, travelers: number): any[] {
  const rooms = [];
  const baseRoom = {
    name: 'Standard Room',
    maxOccupancy: 2,
    bedType: travelers > 2 ? 'Double bed' : 'Queen bed',
    pricePerNight: hotel.priceBreakdown?.pricePerNight || 150,
    available: true,
    features: ['Free WiFi', 'TV', 'Air conditioning']
  };
  rooms.push(baseRoom);
  
  if (travelers > 2) {
    rooms.push({
      name: 'Family Suite',
      maxOccupancy: 4,
      bedType: '2 Double beds',
      pricePerNight: (hotel.priceBreakdown?.pricePerNight || 150) * 1.5,
      available: true,
      features: ['Separate living area', 'Kitchenette', 'Free WiFi']
    });
  }
  
  return rooms;
}

function generateAmenities(preferences: string[], propertyType: string): any[] {
  const amenities = [
    { category: 'Essential', items: ['Free WiFi', 'Air conditioning', 'Private bathroom'] }
  ];
  
  if (preferences.includes('Luxury') || propertyType === 'Resort') {
    amenities.push({ category: 'Premium', items: ['Spa', 'Pool', 'Fitness center', 'Concierge'] });
  }
  
  if (preferences.includes('Business')) {
    amenities.push({ category: 'Business', items: ['Work desk', 'Meeting rooms', 'Express check-in/out'] });
  }
  
  if (preferences.includes('Food') || preferences.includes('Culinary')) {
    amenities.push({ category: 'Dining', items: ['Restaurant', 'Room service', 'Breakfast buffet'] });
  }
  
  amenities.push({ category: 'Convenience', items: ['24-hour front desk', 'Luggage storage', 'Daily housekeeping'] });
  
  return amenities;
}

function getCancellationPolicy(startDate: string): string {
  const daysUntilTrip = Math.ceil((new Date(startDate).getTime() - Date.now()) / (1000 * 3600 * 24));
  if (daysUntilTrip > 30) return 'Free cancellation up to 14 days before check-in';
  if (daysUntilTrip > 14) return 'Free cancellation up to 7 days before check-in';
  return 'Non-refundable rate';
}

function determinePetPolicy(hotel: any): string {
  return hotel.starRating >= 4 ? 'Pets allowed (fee may apply)' : 'No pets allowed';
}

function determineRecommendedFor(tripType: string): string[] {
  const recommendations = [];
  if (tripType === 'Romantic') recommendations.push('Couples', 'Honeymoon');
  if (tripType === 'Family') recommendations.push('Families', 'Children');
  if (tripType === 'Solo') recommendations.push('Solo travelers');
  if (tripType === 'Business') recommendations.push('Business travelers');
  if (recommendations.length === 0) recommendations.push('Leisure travelers');
  return recommendations;
}

function generateUniqueSellingPoints(hotel: any, destination: any): string[] {
  const points = [];
  
  if (hotel.starRating >= 4.5) points.push('Luxurious amenities and exceptional service');
  if (hotel.deals?.hasDeal) points.push(`Exclusive ${hotel.deals.dealType} savings of ${hotel.deals.savingsPercentage}%`);
  if (hotel.amenities?.some((a: any) => a.items.includes('Pool'))) points.push('Refreshing pool with scenic views');
  if (hotel.amenities?.some((a: any) => a.items.includes('Free breakfast'))) points.push('Complimentary breakfast included');
  
  points.push(`Prime location near ${destination.highlights?.[0] || 'main attractions'}`);
  points.push('Authentic local experiences curated by staff');
  
  return points.slice(0, 4);
}

function generateBookingUrl(hotelName: string, destinationName: string): string {
  const searchQuery = encodeURIComponent(`${hotelName} ${destinationName}`);
  return `https://example.com/search?q=${searchQuery}`;
}

function generateNotes(hotel: any, input: TripInput): string {
  const notes = [];
  if (input.specialNeeds) notes.push(`Special needs: ${input.specialNeeds}. Please contact hotel to confirm accommodations.`);
  if (hotel.deals?.hasDeal) notes.push(`${hotel.deals.dealDescription}. ${hotel.deals.dealConditions}`);
  if (isPeakSeason(input.startDate)) notes.push('⚠️ Peak season rates apply. Early booking recommended.');
  return notes.join(' ');
}

function getStarRating(pricePerNight: number | undefined, destination: any): number {
  const dailyBudget = destination.estimatedCost.dailyBudgetPerPerson;
  if (!pricePerNight) return 3.5;
  if (pricePerNight < dailyBudget * 0.6) return parseFloat((2.5 + Math.random()).toFixed(1));
  if (pricePerNight < dailyBudget) return parseFloat((3 + Math.random()).toFixed(1));
  if (pricePerNight < dailyBudget * 1.5) return parseFloat((4 + Math.random() * 0.5).toFixed(1));
  return parseFloat((4.5 + Math.random() * 0.5).toFixed(1));
}

function calculateMatchScore(hotel: any, input: TripInput): number {
  let score = 70; // Base score
  
  if (input.preferences.includes('Luxury') && hotel.starRating >= 4.5) score += 15;
  if (input.preferences.includes('Budget') && hotel.priceBreakdown?.pricePerNight < 100) score += 15;
  if (input.preferences.includes('Family') && hotel.roomTypes?.some((r: any) => r.maxOccupancy >= 4)) score += 10;
  if (hotel.deals?.hasDeal) score += 10;
  if (hotel.guestRating > 8.5) score += 10;
  
  return Math.min(99, score);
}

function findBestValuePick(accommodations: Accommodation[]): string {
  const bestValue = accommodations.reduce((best: Accommodation, current: Accommodation) => {
    const valueScore = (current.guestRating / current.priceBreakdown.pricePerNight) * 100;
    const bestValueScore = (best.guestRating / best.priceBreakdown.pricePerNight) * 100;
    return valueScore > bestValueScore ? current : best;
  });
  return bestValue.name;
}

function findLuxuryPick(accommodations: Accommodation[]): string {
  const luxury = accommodations.reduce((best: Accommodation, current: Accommodation) => 
    current.starRating > best.starRating ? current : best
  );
  return luxury.name;
}

function findBudgetPick(accommodations: Accommodation[]): string {
  const budget = accommodations.reduce((best: Accommodation, current: Accommodation) => 
    current.priceBreakdown.totalPrice < best.priceBreakdown.totalPrice ? current : best
  );
  return budget.name;
}

function calculateAverageNightlyRate(accommodations: Accommodation[]): number {
  const total = accommodations.reduce((sum: number, hotel: Accommodation) => sum + hotel.priceBreakdown.pricePerNight, 0);
  return parseFloat((total / accommodations.length).toFixed(2));
}

function calculateTotalCost(accommodations: Accommodation[]): number {
  const total = accommodations.reduce((sum: number, hotel: Accommodation) => sum + hotel.priceBreakdown.totalPrice, 0);
  return parseFloat(total.toFixed(2));
}

function calculateTotalSavings(accommodations: Accommodation[]): number {
  const total = accommodations.reduce((sum: number, hotel: Accommodation) => sum + (hotel.deals?.savingsAmount || 0), 0);
  return parseFloat(total.toFixed(2));
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}