// ============================================
// LANDING PAGE CONSTANTS
// ============================================

export const PLACEHOLDER_TEXTS = {
  origin: 'e.g., New York, USA',
  destination: 'Leave blank for AI suggestions ✨',
  specialNeeds: 'Dietary restrictions, accessibility needs, or anything else...',
} as const;

export const SECTION_TITLES = {
  main: 'Where to Next?',
  interests: 'Your Interests',
  special: 'Special Requirements',
} as const;

export const BUTTON_TEXTS = {
  submit: '🔍 Discover Destinations',
  reset: '🔄 Search Again',
  loading: 'Scout is searching...',
} as const;

export const STATUS_MESSAGES = {
  analyzing: 'Analyzing your preferences...',
  searching: 'Searching destinations...',
  gathering: 'Gathering destination details...',
  found: 'Destinations found! 🎉',
  error: 'Something went wrong. Please try again.',
} as const;

export const MINIMUM_BUDGET = 100;
export const MAXIMUM_BUDGET = 100000;
export const MINIMUM_TRAVELERS = 1;
export const MAXIMUM_TRAVELERS = 20;
export const MAXIMUM_TRIP_DAYS = 365;