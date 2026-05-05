import DestinationCard from './DestinationCard';
import type { DestinationSuggestion, SearchContext } from '../../types/trip';

interface DestinationGridProps {
  destinations: DestinationSuggestion[];
  searchContext: SearchContext;
  onSelectDestination?: (destination: DestinationSuggestion) => void;
}

export default function DestinationGrid({ 
  destinations, 
  searchContext, 
  onSelectDestination 
}: DestinationGridProps) {
  return (
    <div>
      {/* Search Summary */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          🎯 Destinations Found for You
        </h2>
        <p className="text-gray-400">
          {searchContext.origin} • {searchContext.dates} • {searchContext.travelers} traveler(s) • ${searchContext.budget} budget
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-glass-light rounded-full px-4 py-2">
          <span className="text-primary-400 font-bold">{destinations.length}</span>
          <span className="text-gray-400 text-sm">destinations found</span>
        </div>
      </div>

      {/* Destination Cards Grid */}
      {destinations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((destination, index) => (
            <DestinationCard
              key={index}
              destination={destination}
              isRecommended={index === 0}
              onSelect={onSelectDestination}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">🔍</span>
          <p className="text-gray-400 text-lg">No destinations found. Try adjusting your search.</p>
        </div>
      )}
    </div>
  );
}