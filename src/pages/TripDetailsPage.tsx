// pages/TripDetailsPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { transportAgent } from '../agents/transportAgent';
import { hotelAgent } from '../agents/hotelAgent';
import { budgetAgent } from '../agents/budgetAgent';
import type { TripInput, Destination, TransportResponse, HotelResponse, BudgetResponse } from '../types/trip';

type AgentStatus = 'pending' | 'loading' | 'complete' | 'error';
type ActiveAgent = 'transport' | 'hotel' | 'budget';

interface AgentProgress {
  transport: { status: AgentStatus; progress: number; message: string };
  hotel: { status: AgentStatus; progress: number; message: string };
  budget: { status: AgentStatus; progress: number; message: string };
}

export default function TripDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [tripInput, setTripInput] = useState<TripInput | null>(null);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [agentProgress, setAgentProgress] = useState<AgentProgress>({
    transport: { status: 'pending', progress: 0, message: 'Waiting to start...' },
    hotel: { status: 'pending', progress: 0, message: 'Waiting for transport...' },
    budget: { status: 'pending', progress: 0, message: 'Waiting for hotel...' }
  });
  
  const [transportResponse, setTransportResponse] = useState<TransportResponse | null>(null);
  const [hotelResponse, setHotelResponse] = useState<HotelResponse | null>(null);
  const [budgetResponse, setBudgetResponse] = useState<BudgetResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'transport' | 'hotel' | 'budget'>('transport');
  const [selectedTransportOption, setSelectedTransportOption] = useState<string | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<string | null>(null);
  const [allAgentsComplete, setAllAgentsComplete] = useState(false);

  useEffect(() => {
    // Retrieve data from localStorage
    const storedTripInput = localStorage.getItem('tripInput');
    const storedDestination = localStorage.getItem('selectedDestination');
    
    if (!storedTripInput || !storedDestination) {
      console.error('Missing trip data in localStorage');
      navigate('/plan');
      return;
    }
    
    const parsedTripInput = JSON.parse(storedTripInput);
    const parsedDestination = JSON.parse(storedDestination);
    
    setTripInput(parsedTripInput);
    setDestination(parsedDestination);
    
    // Start the agent sequence
    runAgents(parsedTripInput, parsedDestination);
  }, []);

  const runAgents = async (input: TripInput, dest: Destination) => {
    let transportData: TransportResponse | null = null;
    let hotelData: HotelResponse | null = null;
    
    // Agent 2: Transport
    console.log('Starting Transport Agent...');
    setAgentProgress(prev => ({
      ...prev,
      transport: { status: 'loading', progress: 10, message: 'Initializing transport planner...' }
    }));
    
    try {
      transportData = await transportAgent(input, dest, (message, progress) => {
        console.log(`Transport Agent: ${message} (${progress}%)`);
        setAgentProgress(prev => ({
          ...prev,
          transport: { status: 'loading', progress, message }
        }));
      });
      
      console.log('Transport Agent complete:', transportData);
      setTransportResponse(transportData);
      
      if (transportData.options && transportData.options.length > 0) {
        setSelectedTransportOption(transportData.options[0].id);
      }
      
      setAgentProgress(prev => ({
        ...prev,
        transport: { status: 'complete', progress: 100, message: 'Transport options ready!' }
      }));
    } catch (err: any) {
      console.error('Transport Agent Error:', err);
      setAgentProgress(prev => ({
        ...prev,
        transport: { status: 'error', progress: 0, message: err.message }
      }));
      setError(`Transport planning failed: ${err.message}`);
      return;
    }
    
    // Agent 3: Hotel
    console.log('Starting Hotel Agent...');
    setAgentProgress(prev => ({
      ...prev,
      hotel: { status: 'loading', progress: 10, message: 'Searching for accommodations...' }
    }));
    
    try {
      hotelData = await hotelAgent(input, dest, (message, progress) => {
        console.log(`Hotel Agent: ${message} (${progress}%)`);
        setAgentProgress(prev => ({
          ...prev,
          hotel: { status: 'loading', progress, message }
        }));
      });
      
      console.log('Hotel Agent complete:', hotelData);
      setHotelResponse(hotelData);
      
      if (hotelData.accommodations && hotelData.accommodations.length > 0) {
        setSelectedHotel(hotelData.accommodations[0].id);
      }
      
      setAgentProgress(prev => ({
        ...prev,
        hotel: { status: 'complete', progress: 100, message: 'Best accommodations found!' }
      }));
    } catch (err: any) {
      console.error('Hotel Agent Error:', err);
      setAgentProgress(prev => ({
        ...prev,
        hotel: { status: 'error', progress: 0, message: err.message }
      }));
      setError(`Hotel booking failed: ${err.message}`);
      return;
    }
    
    // Agent 4: Budget
    console.log('Starting Budget Agent...');
    setAgentProgress(prev => ({
      ...prev,
      budget: { status: 'loading', progress: 10, message: 'Calculating budget...' }
    }));
    
    try {
      const budgetData = await budgetAgent(
        input, 
        dest, 
        hotelData,
        transportData,
        (message, progress) => {
          console.log(`Budget Agent: ${message} (${progress}%)`);
          setAgentProgress(prev => ({
            ...prev,
            budget: { status: 'loading', progress, message }
          }));
        }
      );
      
      console.log('Budget Agent complete:', budgetData);
      setBudgetResponse(budgetData);
      
      setAgentProgress(prev => ({
        ...prev,
        budget: { status: 'complete', progress: 100, message: 'Budget plan ready!' }
      }));
      
      setAllAgentsComplete(true);
    } catch (err: any) {
      console.error('Budget Agent Error:', err);
      setAgentProgress(prev => ({
        ...prev,
        budget: { status: 'error', progress: 0, message: err.message }
      }));
      setError(`Budget calculation failed: ${err.message}`);
    }
  };

  const getAgentIcon = (agent: string) => {
    switch (agent) {
      case 'transport': return '🚗';
      case 'hotel': return '🏨';
      case 'budget': return '💰';
      default: return '🤖';
    }
  };

  const getAgentColor = (agent: string) => {
    switch (agent) {
      case 'transport': return 'from-green-500 to-emerald-500';
      case 'hotel': return 'from-purple-500 to-pink-500';
      case 'budget': return 'from-yellow-500 to-orange-500';
      default: return 'from-blue-500 to-cyan-500';
    }
  };

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
  };

  if (!tripInput || !destination) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-white">Loading trip details...</p>
        </div>
      </div>
    );
  }

  const durationDays = Math.ceil(
    (new Date(tripInput.endDate).getTime() - new Date(tripInput.startDate).getTime()) / 
    (1000 * 60 * 60 * 24)
  ) + 1;

  // Check if any agent is still loading
  const isAnyAgentLoading = Object.values(agentProgress).some(a => a.status === 'loading');
  const allAgentsDone = transportResponse && hotelResponse && budgetResponse;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Header with Navigation */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/suggestions')}
            className="mb-4 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            ← Back to Suggestions
          </button>
          
          <div className="flex justify-between items-start flex-wrap gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                  {destination.name}
                </span>
              </h1>
              <p className="text-gray-400">
                {formatDateRange(tripInput.startDate, tripInput.endDate)} • {durationDays} days • {tripInput.travelers} traveler(s) • {tripInput.tripType} trip
              </p>
            </div>
            
            {/* Agent Status Indicators */}
            <div className="flex gap-3">
              {(['transport', 'hotel', 'budget'] as const).map((agent) => (
                <div
                  key={agent}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg backdrop-blur-sm ${
                    agentProgress[agent].status === 'complete'
                      ? 'bg-green-500/20 border border-green-500/50'
                      : agentProgress[agent].status === 'loading'
                      ? 'bg-blue-500/20 border border-blue-500/50'
                      : agentProgress[agent].status === 'error'
                      ? 'bg-red-500/20 border border-red-500/50'
                      : 'bg-white/10 border border-white/20'
                  }`}
                >
                  <span>{getAgentIcon(agent)}</span>
                  <span className="text-sm text-white capitalize">{agent}</span>
                  {agentProgress[agent].status === 'complete' && <span className="text-green-400">✓</span>}
                  {agentProgress[agent].status === 'loading' && <span className="animate-spin">⟳</span>}
                  {agentProgress[agent].status === 'error' && <span className="text-red-400">!</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agent Progress Panel */}
        <AnimatePresence>
          {isAnyAgentLoading && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <span className="animate-pulse">🤖</span>
                AI Agents Planning Your Trip
              </h3>
              <div className="space-y-4">
                {(['transport', 'hotel', 'budget'] as const).map((agent) => (
                  <div key={agent} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-300 capitalize flex items-center gap-2">
                        {getAgentIcon(agent)} {agent} Agent
                        {agentProgress[agent].status === 'complete' && (
                          <span className="text-green-400 text-xs">✓ Complete</span>
                        )}
                        {agentProgress[agent].status === 'loading' && (
                          <span className="text-blue-400 text-xs">⏳ Working...</span>
                        )}
                      </span>
                      <span className="text-gray-400">{agentProgress[agent].progress}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full bg-gradient-to-r ${getAgentColor(agent)}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${agentProgress[agent].progress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <p className="text-xs text-gray-500">{agentProgress[agent].message}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State - No Data Yet */}
        {!allAgentsDone && !error && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-pulse">🤖</div>
              <h3 className="text-xl font-semibold text-white mb-2">Our Agents Are Working</h3>
              <p className="text-gray-400">Please wait while we find the best options for you...</p>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-8 bg-red-500/10 border border-red-500/50 rounded-2xl p-4">
            <p className="text-red-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 bg-red-500/20 rounded-lg text-red-400 text-sm hover:bg-red-500/30 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Content - Only show when all agents are complete */}
        {allAgentsDone && transportResponse && hotelResponse && budgetResponse && (
          <div>
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 border-b border-white/10">
              {(['transport', 'hotel', 'budget'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`px-6 py-3 text-white font-semibold transition-all relative ${
                    selectedTab === tab
                      ? 'text-transparent bg-clip-text bg-gradient-to-r ' + getAgentColor(tab)
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {getAgentIcon(tab)}
                    {tab.charAt(0).toUpperCase() + tab.slice(1)} ({tab === 'transport' ? transportResponse.options.length : tab === 'hotel' ? hotelResponse.accommodations.length : 'Ready'})
                  </span>
                  {selectedTab === tab && (
                    <motion.div
                      layoutId="activeTab"
                      className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${getAgentColor(tab)}`}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Transport Tab */}
            {selectedTab === 'transport' && transportResponse.options && transportResponse.options.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {transportResponse.options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setSelectedTransportOption(option.id)}
                      className={`text-left p-6 rounded-2xl border transition-all ${
                        selectedTransportOption === option.id
                          ? 'border-green-500 bg-green-500/10'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="text-2xl mb-1">
                            {option.type === 'flight' ? '✈️' : option.type === 'train' ? '🚂' : option.type === 'ferry' ? '⛴️' : '🚗'}
                          </div>
                          <h3 className="text-white font-semibold">{option.name}</h3>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-white">₹{option.totalPrice.toLocaleString()}</div>
                          <div className="text-xs text-gray-400">total</div>
                        </div>
                      </div>
                      
                      <p className="text-gray-400 text-sm mb-3">{option.description}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="text-xs px-2 py-1 bg-blue-500/20 rounded-full text-blue-300">
                          ⏱️ {option.totalDuration}
                        </span>
                        <span className="text-xs px-2 py-1 bg-green-500/20 rounded-full text-green-300">
                          🌿 Eco: {option.ecoScore}
                        </span>
                        <span className="text-xs px-2 py-1 bg-purple-500/20 rounded-full text-purple-300">
                          💺 Comfort: {option.comfortScore}
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-xs text-gray-400">
                        {option.segments.slice(0, 2).map((segment, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{segment.from?.split(',')[0] || segment.from} → {segment.to?.split(',')[0] || segment.to}</span>
                            <span>{segment.duration}</span>
                          </div>
                        ))}
                        {option.segments.length > 2 && (
                          <div className="text-center text-gray-500">+{option.segments.length - 2} more segments</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Hotel Tab */}
            {selectedTab === 'hotel' && hotelResponse.accommodations && hotelResponse.accommodations.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {hotelResponse.accommodations.map((hotel) => (
                    <button
                      key={hotel.id}
                      onClick={() => setSelectedHotel(hotel.id)}
                      className={`text-left rounded-2xl border transition-all overflow-hidden ${
                        selectedHotel === hotel.id
                          ? 'border-green-500 bg-green-500/5'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={hotel.imageUrl}
                          alt={hotel.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${hotel.id}/800/400`;
                          }}
                        />
                        <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm rounded-full px-3 py-1">
                          <span className="text-white font-bold">{hotel.starRating}★</span>
                        </div>
                        {hotel.deals.hasDeal && (
                          <div className="absolute bottom-4 left-4 bg-red-500 rounded-full px-3 py-1">
                            <span className="text-white text-sm font-bold">Save {hotel.deals.savingsPercentage}%</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="text-xl font-bold text-white">{hotel.name}</h3>
                            <p className="text-gray-400 text-sm">{hotel.propertyType}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-white">₹{hotel.priceBreakdown.totalPrice.toLocaleString()}</div>
                            <div className="text-xs text-gray-400">total for {hotel.priceBreakdown.totalNights} nights</div>
                          </div>
                        </div>
                        
                        <p className="text-gray-300 text-sm mb-3 line-clamp-2">{hotel.description}</p>
                        
                        <div className="flex items-center gap-2 mb-3 text-sm">
                          <span className="text-yellow-400">★ {hotel.guestRating}</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-gray-400">{hotel.address.distanceToCenter} from city center</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-3">
                          {hotel.uniqueSellingPoints.slice(0, 3).map((point, i) => (
                            <span key={i} className="text-xs px-2 py-1 bg-white/10 rounded-full text-gray-300">
                              {point}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Budget Tab */}
            {selectedTab === 'budget' && budgetResponse && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="text-gray-400 text-sm mb-2">Total Estimated</div>
                    <div className="text-2xl font-bold text-white">₹{budgetResponse.totalBudget.totalEstimated.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="text-gray-400 text-sm mb-2">Optimized Cost</div>
                    <div className="text-2xl font-bold text-green-400">₹{budgetResponse.totalBudget.totalOptimized.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="text-gray-400 text-sm mb-2">Potential Savings</div>
                    <div className="text-2xl font-bold text-yellow-400">₹{budgetResponse.totalBudget.potentialSavings.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="text-gray-400 text-sm mb-2">Daily Budget</div>
                    <div className="text-2xl font-bold text-white">₹{budgetResponse.dailyBudget.averagePerDay.toLocaleString()}/day</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Show message if no data in tab */}
            {selectedTab === 'transport' && (!transportResponse.options || transportResponse.options.length === 0) && (
              <div className="text-center py-12 bg-white/5 rounded-2xl">
                <p className="text-gray-400">No transport options found. Please try different dates or destination.</p>
              </div>
            )}
            
            {selectedTab === 'hotel' && (!hotelResponse.accommodations || hotelResponse.accommodations.length === 0) && (
              <div className="text-center py-12 bg-white/5 rounded-2xl">
                <p className="text-gray-400">No accommodation options found. Please try different dates or budget.</p>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {allAgentsDone && !error && (
          <div className="mt-12 flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => {
                const savedTrips = JSON.parse(localStorage.getItem('savedTrips') || '[]');
                const newTrip = {
                  id: Date.now(),
                  destination: destination.name,
                  dates: `${tripInput.startDate} to ${tripInput.endDate}`,
                  travelers: tripInput.travelers,
                  budget: budgetResponse?.totalBudget.finalRecommended,
                  savedAt: new Date().toISOString()
                };
                savedTrips.push(newTrip);
                localStorage.setItem('savedTrips', JSON.stringify(savedTrips));
                alert('Trip saved successfully!');
              }}
              className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
            >
              💾 Save This Trip
            </button>
            
            <button
              onClick={() => {
                alert('Share feature coming soon!');
              }}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
            >
              📤 Share Trip
            </button>
            
            <button
              onClick={() => {
                alert('Booking integration coming soon!');
              }}
              className="px-8 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
            >
              🎫 Book Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}