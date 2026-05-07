// pages/SuggestionsPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { scoutAgent } from '../agents/scoutAgent';
import type { TripInput, Destination } from '../types/trip';

interface FormData {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  travelers: number;
  tripType: string;
  preferences: string[];
  pace: string;
  specialNeeds: string;
}

export default function SuggestionsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [tripInput, setTripInput] = useState<TripInput | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'budget' | 'moderate' | 'luxury'>('all');
  const [sortBy, setSortBy] = useState<'match' | 'price' | 'duration'>('match');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Retrieve form data from localStorage
    const storedData = localStorage.getItem('tripPlanningData');
    if (!storedData) {
      navigate('/plan');
      return;
    }

    const formData: FormData = JSON.parse(storedData);
    
    // Convert form data to TripInput format
    const tripInputData: TripInput = {
      origin: formData.origin,
      destination: formData.destination || undefined,
      startDate: formData.startDate,
      endDate: formData.endDate,
      budget: formData.budget,
      travelers: formData.travelers,
      tripType: formData.tripType as any,
      preferences: formData.preferences,
      pace: formData.pace as any,
      specialNeeds: formData.specialNeeds
    };
    
    setTripInput(tripInputData);
    fetchDestinations(tripInputData);
  }, [navigate]);

  const fetchDestinations = async (input: TripInput) => {
    try {
      const response = await scoutAgent(input, (message, progressValue) => {
        setStatusMessage(message);
        setProgress(progressValue);
      });
      
      setDestinations(response.destinations);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to find destinations');
      setLoading(false);
    }
  };

  const handleDestinationSelect = (destination: Destination) => {
    setSelectedDestinationId(destination.name);
    
    // Store selected destination for the trip details page
    localStorage.setItem('selectedDestination', JSON.stringify(destination));
    localStorage.setItem('tripInput', JSON.stringify(tripInput));
    
    // Navigate to trip details page after a short delay for animation
    setTimeout(() => {
      navigate(`/tripdetails/${encodeURIComponent(destination.name)}`);
    }, 500);
  };

  const getCostLevelColor = (costLevel: string) => {
    switch (costLevel) {
      case 'budget': return 'from-green-500 to-emerald-500';
      case 'moderate': return 'from-blue-500 to-cyan-500';
      case 'luxury': return 'from-purple-500 to-pink-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-400';
    if (score >= 70) return 'text-yellow-400';
    return 'text-orange-400';
  };

  const filteredDestinations = destinations.filter(dest => {
    if (filter === 'all') return true;
    return dest.estimatedCost.costLevel === filter;
  });

  const sortedDestinations = [...filteredDestinations].sort((a, b) => {
    if (sortBy === 'match') return b.matchScore - a.matchScore;
    if (sortBy === 'price') return a.estimatedCost.dailyBudgetPerPerson - b.estimatedCost.dailyBudgetPerPerson;
    if (sortBy === 'duration') {
      const aDuration = parseInt(a.idealDuration.split('-')[0]);
      const bDuration = parseInt(b.idealDuration.split('-')[0]);
      return aDuration - bDuration;
    }
    return 0;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 py-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <span className="text-2xl animate-spin">🔍</span>
              <span className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                Scout Agent at Work
              </span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-4">
              Finding Your Perfect Destinations
            </h1>
            <p className="text-gray-400">{statusMessage}</p>
          </div>

          {/* Progress Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-center text-gray-500 text-sm mt-2">{progress}% Complete</p>
          </div>

          {/* Animated Agent Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 max-w-md mx-auto"
          >
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl animate-bounce">🤖</div>
                <div>
                  <h3 className="text-white font-semibold">Scout Agent</h3>
                  <p className="text-gray-400 text-sm">Destination Discovery Expert</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-green-400">✓</span> Analyzing preferences
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-green-400">✓</span> Checking weather patterns
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-green-400">✓</span> Calculating costs in INR
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-blue-400 animate-pulse">⟳</span> Finding top matches
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-white mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate('/plan')}
            className="mb-4 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            ← Back to Plan
          </button>
          
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                  Your Perfect Destinations
                </span>
              </h1>
              <p className="text-gray-400">
                Based on your preferences, we found {destinations.length} amazing destinations
              </p>
            </div>
            
            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-white/10 rounded-xl text-white hover:bg-white/20 transition-all flex items-center gap-2"
            >
              <span>🔍</span>
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
        </motion.div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Budget Filter */}
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Budget Level</label>
                    <div className="flex gap-2">
                      {(['all', 'budget', 'moderate', 'luxury'] as const).map((option) => (
                        <button
                          key={option}
                          onClick={() => setFilter(option)}
                          className={`px-4 py-2 rounded-lg capitalize transition-all ${
                            filter === option
                              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                              : 'bg-white/10 text-gray-300 hover:bg-white/20'
                          }`}
                        >
                          {option === 'all' ? 'All' : option}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort By */}
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Sort By</label>
                    <div className="flex gap-2">
                      {(['match', 'price', 'duration'] as const).map((option) => (
                        <button
                          key={option}
                          onClick={() => setSortBy(option)}
                          className={`px-4 py-2 rounded-lg capitalize transition-all ${
                            sortBy === option
                              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                              : 'bg-white/10 text-gray-300 hover:bg-white/20'
                          }`}
                        >
                          {option === 'match' ? 'Match Score' : option === 'price' ? 'Price' : 'Duration'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Destinations Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <AnimatePresence>
            {sortedDestinations.map((destination, index) => (
              <motion.div
                key={destination.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className={`cursor-pointer transition-all ${
                  selectedDestinationId === destination.name ? 'opacity-50' : ''
                }`}
                onClick={() => handleDestinationSelect(destination)}
              >
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 transition-all h-full">
                  {/* Image Section */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={destination.imageUrl || `https://picsum.photos/seed/${destination.name}/800/400`}
                      alt={destination.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    
                    {/* Match Score Badge */}
                    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className={`font-bold ${getMatchScoreColor(destination.matchScore)}`}>
                        {destination.matchScore}% Match
                      </span>
                    </div>
                    
                    {/* Cost Level Badge */}
                    <div className="absolute bottom-4 left-4">
                      <div className={`bg-gradient-to-r ${getCostLevelColor(destination.estimatedCost.costLevel)} rounded-full px-3 py-1 text-white text-sm capitalize font-semibold`}>
                        {destination.estimatedCost.costLevel}
                      </div>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h2 className="text-2xl font-bold text-white mb-1">{destination.name}</h2>
                        <p className="text-gray-400 text-sm">{destination.country}</p>
                      </div>
                      <div className="flex gap-1">
                        {destination.tags.slice(0, 2).map((tag, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-white/10 rounded-full text-gray-300">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-gray-300 mb-4 line-clamp-2">{destination.description}</p>

                    {/* Key Info Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-white/5 rounded-lg p-2">
                        <div className="text-xs text-gray-400">Daily Budget</div>
                        <div className="text-white font-semibold">
                          ₹{destination.estimatedCost.dailyBudgetPerPerson.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-white/5 rounded-lg p-2">
                        <div className="text-xs text-gray-400">Flight Cost</div>
                        <div className="text-white font-semibold">
                          ₹{destination.estimatedCost.flightCostFromOrigin.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-white/5 rounded-lg p-2">
                        <div className="text-xs text-gray-400">Best Time</div>
                        <div className="text-white font-semibold text-sm">{destination.bestTimeToVisit}</div>
                      </div>
                      <div className="bg-white/5 rounded-lg p-2">
                        <div className="text-xs text-gray-400">Ideal Duration</div>
                        <div className="text-white font-semibold text-sm">{destination.idealDuration}</div>
                      </div>
                    </div>

                    {/* Highlights */}
                    <div className="mb-4">
                      <div className="text-xs text-gray-400 mb-2">Highlights</div>
                      <div className="flex flex-wrap gap-2">
                        {destination.highlights.slice(0, 3).map((highlight, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-blue-500/20 rounded-full text-blue-300">
                            {highlight}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Indian Traveler Info */}
                    <div className="border-t border-white/10 pt-3 mt-2">
                      <div className="flex items-center gap-2 text-xs">
                        {destination.directFlightsFromIndia ? (
                          <span className="text-green-400">✈️ Direct flights available</span>
                        ) : (
                          <span className="text-yellow-400">🔄 Connecting flights</span>
                        )}
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-400">
                          {destination.visaRequired ? '📄 Visa required' : '🆓 Visa-free'}
                        </span>
                      </div>
                    </div>

                    {/* Select Button */}
                    <button
                      className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white font-semibold hover:shadow-lg transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDestinationSelect(destination);
                      }}
                    >
                      Plan This Trip →
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* No Results */}
        {sortedDestinations.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No destinations found</h3>
            <p className="text-gray-400">Try adjusting your filters or budget range</p>
            <button
              onClick={() => setFilter('all')}
              className="mt-4 px-6 py-2 bg-white/10 rounded-xl text-white hover:bg-white/20 transition-all"
            >
              Clear Filters
            </button>
          </motion.div>
        )}

        {/* Footer Stats */}
        {destinations.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 text-center"
          >
            <p className="text-gray-400 text-sm">
              Showing {sortedDestinations.length} of {destinations.length} destinations
              {filter !== 'all' && ` (filtered by ${filter} budget)`}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}