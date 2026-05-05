// ============================================
// TRAVEL PREFERENCES DATA
// ============================================

export interface PreferenceOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export interface TripTypeOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export interface PaceOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

// ============================================
// INTEREST PREFERENCES
// ============================================

export const INTEREST_PREFERENCES: PreferenceOption[] = [
  {
    id: 'culture',
    label: 'Culture & History',
    emoji: '🏛️',
    description: 'Museums, historical sites, temples, and cultural experiences',
  },
  {
    id: 'adventure',
    label: 'Adventure',
    emoji: '🏔️',
    description: 'Hiking, water sports, extreme activities, and outdoor thrills',
  },
  {
    id: 'food',
    label: 'Food & Dining',
    emoji: '🍜',
    description: 'Local cuisine, street food, fine dining, and food tours',
  },
  {
    id: 'nature',
    label: 'Nature & Outdoors',
    emoji: '🌿',
    description: 'Parks, beaches, mountains, gardens, and natural wonders',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    emoji: '🛍️',
    description: 'Local markets, malls, boutiques, and unique souvenirs',
  },
  {
    id: 'nightlife',
    label: 'Nightlife',
    emoji: '🌃',
    description: 'Bars, clubs, live music, night markets, and evening entertainment',
  },
  {
    id: 'relaxation',
    label: 'Relaxation',
    emoji: '💆',
    description: 'Spas, beaches, wellness retreats, and peaceful getaways',
  },
  {
    id: 'photography',
    label: 'Photography',
    emoji: '📸',
    description: 'Scenic spots, architecture, street photography, and Instagram-worthy locations',
  },
  {
    id: 'art',
    label: 'Art & Architecture',
    emoji: '🎨',
    description: 'Art galleries, street art, architectural marvels, and design districts',
  },
  {
    id: 'local-experience',
    label: 'Local Experiences',
    emoji: '🤝',
    description: 'Meet locals, cooking classes, homestays, and authentic cultural immersion',
  },
  {
    id: 'romantic',
    label: 'Romantic Spots',
    emoji: '💑',
    description: 'Sunset views, romantic dinners, couple activities, and scenic walks',
  },
  {
    id: 'family-friendly',
    label: 'Family Friendly',
    emoji: '👨‍👩‍👧‍👦',
    description: 'Theme parks, kid-friendly activities, zoos, and family attractions',
  },
];

// ============================================
// TRIP TYPES
// ============================================

export const TRIP_TYPES: TripTypeOption[] = [
  {
    id: 'leisure',
    label: 'Leisure',
    emoji: '😎',
    description: 'Relaxed vacation with a mix of sightseeing and downtime',
  },
  {
    id: 'adventure',
    label: 'Adventure',
    emoji: '🧗',
    description: 'Action-packed trip with outdoor activities and thrills',
  },
  {
    id: 'cultural',
    label: 'Cultural',
    emoji: '🎭',
    description: 'Deep dive into local culture, history, and traditions',
  },
  {
    id: 'romantic',
    label: 'Romantic',
    emoji: '💕',
    description: 'Couples getaway with romantic experiences and intimate settings',
  },
  {
    id: 'family',
    label: 'Family',
    emoji: '👨‍👩‍👧‍👦',
    description: 'Family-friendly activities and accommodations for all ages',
  },
  {
    id: 'business',
    label: 'Business',
    emoji: '💼',
    description: 'Work trip with opportunities for local exploration',
  },
];

// ============================================
// TRAVEL PACE
// ============================================

export const TRAVEL_PACES: PaceOption[] = [
  {
    id: 'relaxed',
    label: 'Relaxed',
    emoji: '🦥',
    description: 'Take it easy - Few activities, lots of free time and spontaneity',
  },
  {
    id: 'moderate',
    label: 'Moderate',
    emoji: '🚶',
    description: 'Balanced - Good mix of activities and relaxation time',
  },
  {
    id: 'packed',
    label: 'Packed',
    emoji: '🏃',
    description: 'See it all - Maximum activities and sights, early starts',
  },
];

// ============================================
// BUDGET RANGES
// ============================================

export const BUDGET_RANGES = [
  { min: 500, max: 1000, label: '$500 - $1,000', tier: 'budget' },
  { min: 1000, max: 3000, label: '$1,000 - $3,000', tier: 'moderate' },
  { min: 3000, max: 5000, label: '$3,000 - $5,000', tier: 'comfortable' },
  { min: 5000, max: 10000, label: '$5,000 - $10,000', tier: 'premium' },
  { min: 10000, max: 50000, label: '$10,000+', tier: 'luxury' },
];

// ============================================
// TRAVELER OPTIONS
// ============================================

export const TRAVELER_OPTIONS = [
  { value: 1, label: 'Solo Traveler', emoji: '🧑' },
  { value: 2, label: 'Couple', emoji: '👫' },
  { value: 3, label: 'Small Group', emoji: '👥' },
  { value: 4, label: 'Family of 4', emoji: '👨‍👩‍👧‍👦' },
  { value: 5, label: 'Group of 5', emoji: '👨‍👩‍👧‍👦' },
];

// ============================================
// POPULAR ORIGINS
// ============================================

export const POPULAR_ORIGINS = [
  'New York, USA',
  'Los Angeles, USA',
  'London, UK',
  'Tokyo, Japan',
  'Sydney, Australia',
  'Dubai, UAE',
  'Singapore',
  'Paris, France',
  'Toronto, Canada',
  'Mumbai, India',
  'Berlin, Germany',
  'Amsterdam, Netherlands',
];

// ============================================
// SEASON TAGS
// ============================================

export const SEASONS = [
  { id: 'spring', label: 'Spring', months: 'March - May', emoji: '🌸' },
  { id: 'summer', label: 'Summer', months: 'June - August', emoji: '☀️' },
  { id: 'fall', label: 'Fall', months: 'September - November', emoji: '🍂' },
  { id: 'winter', label: 'Winter', months: 'December - February', emoji: '❄️' },
];

// ============================================
// DEFAULT FORM VALUES
// ============================================

export const DEFAULT_TRIP_INPUT = {
  origin: '',
  destination: '',
  startDate: '',
  endDate: '',
  budget: 2000,
  travelers: 1,
  tripType: 'leisure' as const,
  preferences: [] as string[],
  pace: 'moderate' as const,
  specialNeeds: '',
};

// ============================================
// PLACEHOLDER SUGGESTIONS
// ============================================

export const DESTINATION_PLACEHOLDERS = [
  'Tokyo, Japan',
  'Paris, France',
  'Bali, Indonesia',
  'Barcelona, Spain',
  'New York, USA',
  'Leave blank for AI suggestions ✨',
];

export const ORIGIN_PLACEHOLDERS = [
  'New York, USA',
  'London, UK',
  'Mumbai, India',
  'Sydney, Australia',
  'Your current city',
];

// ============================================
// VALIDATION RULES
// ============================================

export const VALIDATION_RULES = {
  origin: {
    required: true,
    minLength: 2,
    message: 'Please enter your departure city',
  },
  startDate: {
    required: true,
    message: 'Please select a start date',
  },
  endDate: {
    required: true,
    message: 'Please select an end date',
  },
  budget: {
    required: true,
    min: 100,
    max: 100000,
    message: 'Budget must be between $100 and $100,000',
  },
  travelers: {
    required: true,
    min: 1,
    max: 20,
    message: 'Travelers must be between 1 and 20',
  },
};