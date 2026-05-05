// ============================================
// HELPER FUNCTIONS FOR LANDING PAGE
// ============================================

/**
 * Calculate trip duration in days
 */
export function calculateTripDuration(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Format date to readable string
 */
export function formatDate(dateString: string): string {
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'short', 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

/**
 * Format currency
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Get budget level label
 */
export function getBudgetLabel(budget: number): string {
  if (budget < 1000) return 'Budget';
  if (budget < 3000) return 'Moderate';
  if (budget < 5000) return 'Comfortable';
  if (budget < 10000) return 'Premium';
  return 'Luxury';
}

/**
 * Get trip duration label
 */
export function getDurationLabel(days: number): string {
  if (days <= 1) return 'Day trip';
  if (days <= 3) return 'Weekend getaway';
  if (days <= 5) return 'Short break';
  if (days <= 7) return 'Week trip';
  if (days <= 14) return 'Two-week vacation';
  return 'Extended trip';
}

/**
 * Get traveler label
 */
export function getTravelerLabel(count: number): string {
  if (count === 1) return 'Solo traveler';
  if (count === 2) return 'Couple';
  if (count <= 4) return 'Small group';
  if (count <= 8) return 'Group';
  return 'Large group';
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Get season emoji based on month
 */
export function getSeasonEmoji(dateString: string): string {
  const month = new Date(dateString).getMonth();
  
  if (month >= 2 && month <= 4) return '🌸'; // Spring
  if (month >= 5 && month <= 7) return '☀️'; // Summer
  if (month >= 8 && month <= 10) return '🍂'; // Fall
  return '❄️'; // Winter
}

/**
 * Get weather icon based on conditions
 */
export function getWeatherIcon(conditions: string): string {
  const lower = conditions.toLowerCase();
  if (lower.includes('sunny') || lower.includes('clear')) return '☀️';
  if (lower.includes('cloud')) return '⛅';
  if (lower.includes('rain')) return '🌧️';
  if (lower.includes('snow')) return '❄️';
  if (lower.includes('storm')) return '⛈️';
  if (lower.includes('wind')) return '💨';
  if (lower.includes('fog') || lower.includes('mist')) return '🌫️';
  return '🌤️';
}

/**
 * Get cost level emoji
 */
export function getCostLevelEmoji(costLevel: string): string {
  const map: Record<string, string> = {
    'budget': '💰',
    'moderate': '💰💰',
    'expensive': '💰💰💰',
    'luxury': '💎',
  };
  return map[costLevel.toLowerCase()] || '💰';
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Get random item from array
 */
export function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Sort destinations by match score
 */
export function sortByMatchScore(destinations: any[]): any[] {
  return [...destinations].sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Filter destinations by minimum match score
 */
export function filterByMinScore(destinations: any[], minScore: number): any[] {
  return destinations.filter(d => d.matchScore >= minScore);
}

/**
 * Get greeting based on time of day
 */
export function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Get random inspirational travel quote
 */
export function getTravelQuote(): string {
  const quotes = [
    '"Travel is the only thing you buy that makes you richer."',
    '"The world is a book, and those who do not travel read only one page."',
    '"Adventure is worthwhile."',
    '"To travel is to live."',
    '"Not all who wander are lost."',
    '"Travel far, travel wide, travel often."',
  ];
  return getRandomItem(quotes);
}

/**
 * Calculate percentage
 */
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Group destinations by country
 */
export function groupByCountry(destinations: any[]): Record<string, any[]> {
  return destinations.reduce((groups: Record<string, any[]>, dest: any) => {
    const country = dest.country || 'Other';
    if (!groups[country]) groups[country] = [];
    groups[country].push(dest);
    return groups;
  }, {});
}

/**
 * Get destination tags count
 */
export function getTagCounts(destinations: any[]): Record<string, number> {
  const counts: Record<string, number> = {};
  destinations.forEach(dest => {
    dest.tags?.forEach((tag: string) => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
  });
  return counts;
}

/**
 * Format search summary text
 */
export function getSearchSummary(
  origin: string,
  destination: string,
  duration: number,
  travelers: number,
  budget: number
): string {
  const parts = [];
  if (origin) parts.push(`From ${origin}`);
  if (destination) parts.push(`to ${destination}`);
  parts.push(`for ${duration} days`);
  parts.push(`with ${getTravelerLabel(travelers)}`);
  parts.push(`on a ${getBudgetLabel(budget).toLowerCase()} budget`);
  return parts.join(' ');
}