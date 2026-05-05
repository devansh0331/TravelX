import { useState } from 'react';
import type { DestinationSuggestion } from '../../types/trip';

interface DestinationCardProps {
  destination: DestinationSuggestion;
  isRecommended?: boolean;
  onSelect?: (destination: DestinationSuggestion) => void;
}

export default function DestinationCard({ destination, isRecommended, onSelect }: DestinationCardProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleSelect = () => {
    onSelect?.(destination);
  };

  return (
    <div className={`glass-card-hover relative overflow-hidden group transition-all duration-500 ${
      isRecommended 
        ? 'ring-2 ring-primary-500 shadow-xl shadow-primary-500/20 scale-[1.02]' 
        : 'border border-white/10'
    } bg-slate-900/40 rounded-3xl`}>
      
      {/* --- Image Header Section --- */}
      <div className="relative h-56 overflow-hidden bg-slate-800">
        {/* Loading Skeleton */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-slate-800 animate-pulse flex items-center justify-center">
            <span className="text-4xl">{getDestinationEmoji(destination.tags)}</span>
          </div>
        )}
        
        {/* Main Image */}
        <img 
          src={imageError ? getFallbackImage(destination.name) : destination.imageUrl} 
          alt={`${destination.name}, ${destination.country} travel destination`}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
        
        {/* Best Match Badge */}
        {isRecommended && (
          <div className="absolute top-4 right-4 bg-gradient-primary text-white text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full shadow-lg z-10 animate-fade-in">
            ⭐ Best Match
          </div>
        )}

        {/* Destination Name Overlay */}
        <div className="absolute bottom-4 left-6 z-10">
          <div className="flex items-center gap-2">
            <span className="text-2xl text-yellow-500 drop-shadow-md">{getCountryEmoji(destination.country)}</span>
            <div>
              <h3 className="text-xl font-bold text-white drop-shadow-md">{destination.name}</h3>
              <p className="text-gray-300 text-xs font-medium uppercase tracking-wider">{destination.country}</p>
            </div>
          </div>
        </div>
      </div>

      {/* --- Content Section --- */}
      <div className="p-6">
        {/* Match Score & Tags */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-wrap gap-2">
            {destination.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-primary-500/10 text-gray-300 text-[10px] font-bold uppercase rounded-md border border-primary-500/20"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-yellow-500 leading-none">{destination.matchScore}%</div>
            <div className="text-[10px] text-gray-500 uppercase font-bold">match</div>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-300 text-sm mb-6 line-clamp-2 leading-relaxed italic">
          "{destination.description}"
        </p>

        {/* Highlights */}
        <div className="mb-6">
          <div className="text-[10px] text-gray-500 uppercase font-bold mb-3 tracking-widest">✨ Top Highlights</div>
          <ul className="grid grid-cols-1 gap-2">
            {destination.highlights.map((highlight, index) => (
              <li key={index} className="text-xs text-gray-300 flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Scout's Take */}
        <div className="pt-4 border-t border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 flex items-center justify-center bg-primary-500/20 rounded-full">
              <span className="text-[10px]">💡</span>
            </div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">The Scout's Take</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed italic">
            {destination.reasonForMatch}
          </p>
        </div>
      </div>

      {/* Hover Overlay with CTA */}
      <div 
        className="absolute inset-0 bg-primary-900/40 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 cursor-pointer"
        onClick={handleSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleSelect()}
      >
        <button className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-full font-bold text-sm shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:scale-105">
          Select Destination
        </button>
      </div>
    </div>
  );
}

// Helper: Country Emoji
function getCountryEmoji(country: string): string {
  const emojiMap: Record<string, string> = {
    'Japan': '🇯🇵', 
    'Spain': '🇪🇸', 
    'Indonesia': '🇮🇩', 
    'France': '🇫🇷',
    'Italy': '🇮🇹', 
    'Thailand': '🇹🇭', 
    'Greece': '🇬🇷', 
    'Australia': '🇦🇺',
    'India': '🇮🇳', 
    'Mexico': '🇲🇽', 
    'Brazil': '🇧🇷', 
    'USA': '🇺🇸',
    'UK': '🇬🇧', 
    'Germany': '🇩🇪', 
    'Portugal': '🇵🇹', 
    'Switzerland': '🇨🇭', 
    'Canada': '🇨🇦',
    'Turkey': '🇹🇷',
    'Egypt': '🇪🇬',
    'Morocco': '🇲🇦',
    'Peru': '🇵🇪',
    'Argentina': '🇦🇷',
    'Colombia': '🇨🇴',
    'South Korea': '🇰🇷',
    'Vietnam': '🇻🇳',
    'Croatia': '🇭🇷',
    'Iceland': '🇮🇸',
    'Netherlands': '🇳🇱',
    'Sweden': '🇸🇪',
    'Norway': '🇳🇴',
    'Denmark': '🇩🇰',
    'Finland': '🇫🇮',
    'Ireland': '🇮🇪',
    'New Zealand': '🇳🇿',
    'South Africa': '🇿🇦',
    'Kenya': '🇰🇪',
    'Costa Rica': '🇨🇷',
    'Maldives': '🇲🇻',
    'Philippines': '🇵🇭',
    'Malaysia': '🇲🇾',
    'Singapore': '🇸🇬',
    'China': '🇨🇳',
    'UAE': '🇦🇪',
    'Nepal': '🇳🇵',
    'Sri Lanka': '🇱🇰',
    'Cambodia': '🇰🇭',
  };
  return emojiMap[country] || '🌍';
}

// Helper: Destination Emoji by Tags
function getDestinationEmoji(tags: string[]): string {
  const tagEmojiMap: Record<string, string> = {
    'Beach': '🏖️',
    'Mountain': '🏔️',
    'Nature': '🌿',
    'Culture': '🏛️',
    'History': '📜',
    'Food': '🍜',
    'Adventure': '🧗',
    'Relaxation': '💆',
    'Shopping': '🛍️',
    'Nightlife': '🌃',
    'Photography': '📸',
    'Romantic': '💑',
    'Family': '👨‍👩‍👧‍👦',
  };
  
  for (const [tag, emoji] of Object.entries(tagEmojiMap)) {
    if (tags.includes(tag)) return emoji;
  }
  return '🌍';
}

// Helper: Fallback Image
function getFallbackImage(destinationName: string): string {
  const seed = encodeURIComponent(destinationName);
  return `https://picsum.photos/seed/${seed}/800/600`;
}