import { useState } from 'react';
import type { TransportPlan, DestinationSuggestion, TripInput } from '../../types/trip';
import { formatCurrency, formatDate, calculateTripDuration } from '../landingPage/helper/index';

interface TransportViewProps {
  transportPlan: TransportPlan;
  destination: DestinationSuggestion;
  tripInput: TripInput;
}

type TabType = 'flights' | 'transfers' | 'daily' | 'summary';

export default function TransportView({ transportPlan, destination, tripInput }: TransportViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('flights');
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  const tripDuration = calculateTripDuration(tripInput.startDate, tripInput.endDate);

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'flights', label: 'Flights', icon: '✈️' },
    { id: 'transfers', label: 'Transfers', icon: '🚖' },
    { id: 'daily', label: 'Daily Routes', icon: '🗺️' },
    { id: 'summary', label: 'Summary', icon: '📊' },
  ];

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="glass-card p-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">🧭</span>
              <h2 className="text-3xl font-bold text-white">Transportation Plan</h2>
            </div>
            <p className="text-gray-400">
              {tripInput.origin} → {destination.name}, {destination.country}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 uppercase">Total Transport Budget</div>
            <div className="text-3xl font-bold text-primary-400">
              {formatCurrency(transportPlan.totalTransportBudget.total)}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 rounded-t-xl text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white/10 text-white border-b-2 border-primary-500'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {/* Flights Tab */}
        {activeTab === 'flights' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span>✈️</span> Roundtrip Flights
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Outbound Flight */}
              <FlightCard 
                type="Outbound"
                flight={transportPlan.flights.outbound}
                color="primary"
              />
              
              {/* Return Flight */}
              <FlightCard 
                type="Return"
                flight={transportPlan.flights.return}
                color="accent"
              />
            </div>
          </div>
        )}

        {/* Transfers Tab */}
        {activeTab === 'transfers' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span>🚖</span> Airport Transfers
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Arrival Transfer */}
              <TransferCard
                type="Arrival"
                transfer={transportPlan.airportTransfers.arrival}
              />
              
              {/* Departure Transfer */}
              <TransferCard
                type="Departure"
                transfer={transportPlan.airportTransfers.departure}
              />
            </div>
          </div>
        )}

        {/* Daily Routes Tab */}
        {activeTab === 'daily' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span>🗺️</span> Daily Transportation ({transportPlan.dailyTransport.length} days)
            </h3>
            
            <div className="space-y-3">
              {transportPlan.dailyTransport.map((day) => (
                <DailyRouteCard
                  key={day.day}
                  day={day}
                  isExpanded={expandedDay === day.day}
                  onToggle={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <span>📊</span> Transport Summary
            </h3>

            {/* Budget Breakdown */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-semibold text-white mb-4">Budget Breakdown</h4>
              <div className="space-y-3">
                <BudgetRow 
                  label="Flights" 
                  amount={transportPlan.totalTransportBudget.flights}
                  percentage={calculatePercentage(transportPlan.totalTransportBudget.flights, transportPlan.totalTransportBudget.total)}
                  color="bg-primary-500"
                />
                <BudgetRow 
                  label="Airport Transfers" 
                  amount={transportPlan.totalTransportBudget.airportTransfers}
                  percentage={calculatePercentage(transportPlan.totalTransportBudget.airportTransfers, transportPlan.totalTransportBudget.total)}
                  color="bg-green-500"
                />
                <BudgetRow 
                  label="Daily Transport" 
                  amount={transportPlan.totalTransportBudget.dailyTransport}
                  percentage={calculatePercentage(transportPlan.totalTransportBudget.dailyTransport, transportPlan.totalTransportBudget.total)}
                  color="bg-yellow-500"
                />
                <BudgetRow 
                  label="Passes" 
                  amount={transportPlan.totalTransportBudget.passes}
                  percentage={calculatePercentage(transportPlan.totalTransportBudget.passes, transportPlan.totalTransportBudget.total)}
                  color="bg-purple-500"
                />
                <div className="border-t border-white/10 pt-3">
                  <BudgetRow 
                    label="Total" 
                    amount={transportPlan.totalTransportBudget.total}
                    percentage={100}
                    color="bg-white"
                    bold
                  />
                </div>
              </div>
            </div>

            {/* Transport Passes */}
            {transportPlan.transportPasses.length > 0 && (
              <div className="glass-card p-6">
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span>🎫</span> Recommended Passes
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {transportPlan.transportPasses.map((pass, index) => (
                    <div key={index} className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <h5 className="font-semibold text-white mb-2">{pass.name}</h5>
                      <p className="text-sm text-gray-400 mb-1">{pass.coverage}</p>
                      <p className="text-sm text-gray-400 mb-1">Valid: {pass.validity}</p>
                      <p className="text-sm text-green-400 mb-2">{pass.savings}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">{pass.whereToBuy}</span>
                        <span className="font-bold text-primary-400">{formatCurrency(pass.price)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transport Tips */}
            {transportPlan.transportTips.length > 0 && (
              <div className="glass-card p-6">
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span>💡</span> Transport Tips
                </h4>
                <ul className="space-y-2">
                  {transportPlan.transportTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm text-gray-300">
                      <span className="text-primary-400 mt-1">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// SUB-COMPONENTS
// ============================================

function FlightCard({ type, flight, color }: { 
  type: string; 
  flight: any; 
  color: string;
}) {
  const bgColor = color === 'primary' ? 'bg-primary-500' : 'bg-accent-500';
  const textColor = color === 'primary' ? 'text-primary-400' : 'text-accent-400';
  
  return (
    <div className="glass-card p-6 hover:border-white/30 transition-all">
      <div className="flex items-center justify-between mb-4">
        <span className={`text-xs font-bold uppercase tracking-wider ${textColor}`}>
          {type}
        </span>
        <span className="text-xs text-gray-500">{flight.airline}</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {flight.departure.time ? new Date(flight.departure.time).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }) : '--:--'}
          </div>
          <div className="text-xs text-gray-500 mt-1">{flight.departure.city}</div>
          <div className="text-xs text-gray-500">{flight.departure.airport}</div>
        </div>

        <div className="flex-1 mx-4">
          <div className="text-center text-xs text-gray-500 mb-1">{flight.duration}</div>
          <div className="relative">
            <div className="border-t border-white/20 w-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="text-xs">✈️</span>
            </div>
          </div>
          <div className="text-center text-xs text-gray-500 mt-1">
            {flight.stops === 0 ? 'Direct' : `${flight.stops} stop(s)`}
          </div>
        </div>

        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {flight.arrival.time ? new Date(flight.arrival.time).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }) : '--:--'}
          </div>
          <div className="text-xs text-gray-500 mt-1">{flight.arrival.city}</div>
          <div className="text-xs text-gray-500">{flight.arrival.airport}</div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/10">
        <div>
          <div className="text-xs text-gray-500">Per person</div>
          <div className="text-lg font-bold text-white">{formatCurrency(flight.pricePerPerson)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500">Total ({flight.baggage})</div>
          <div className="text-sm text-gray-400">{formatCurrency(flight.totalPrice)}</div>
        </div>
      </div>
    </div>
  );
}

function TransferCard({ type, transfer }: { type: string; transfer: any }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-green-400">
          {type}
        </span>
        <span className="text-xs text-gray-500">
          Recommended: {transfer.recommended}
        </span>
      </div>

      <div className="space-y-3">
        {transfer.options?.map((option: any, index: number) => (
          <div 
            key={index}
            className={`p-3 rounded-lg ${
              option.method === transfer.recommended 
                ? 'bg-green-500/10 border border-green-500/30' 
                : 'bg-white/5'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="font-medium text-white text-sm">{option.method}</div>
                <div className="text-xs text-gray-400 mt-1">{option.details}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-white">{formatCurrency(option.cost)}</div>
                <div className="text-xs text-gray-500">{option.duration}</div>
              </div>
            </div>
            {option.frequency && (
              <div className="text-xs text-gray-500">⏱️ {option.frequency}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DailyRouteCard({ day, isExpanded, onToggle }: { 
  day: any; 
  isExpanded: boolean; 
  onToggle: () => void;
}) {
  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
            <span className="text-primary-400 font-bold">{day.day}</span>
          </div>
          <div className="text-left">
            <div className="text-white font-medium">{day.type}</div>
            <div className="text-xs text-gray-500">{day.date}</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-400">
            {day.routes?.length || 0} routes
          </div>
          <div className="font-bold text-primary-400">
            {formatCurrency(day.totalCost)}
          </div>
          <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </div>
      </button>

      {isExpanded && day.routes && (
        <div className="border-t border-white/10 p-4 space-y-3">
          {day.routes.map((route: any, index: number) => (
            <div key={index} className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                <span>
                  {route.method.includes('Walk') ? '🚶' : 
                   route.method.includes('Metro') ? '🚇' :
                   route.method.includes('Bus') ? '🚌' :
                   route.method.includes('Train') ? '🚆' : '🚖'}
                </span>
              </div>
              <div className="flex-1">
                <div className="text-white">{route.from} → {route.to}</div>
                <div className="text-xs text-gray-500">{route.method} • {route.duration} • {route.details}</div>
              </div>
              <div className="font-medium text-primary-400">
                {route.cost === 0 ? 'Free' : formatCurrency(route.cost)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BudgetRow({ label, amount, percentage, color, bold }: {
  label: string;
  amount: number;
  percentage: number;
  color: string;
  bold?: boolean;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className={`text-sm ${bold ? 'text-white font-semibold' : 'text-gray-300'}`}>
          {label}
        </span>
        <span className={`text-sm ${bold ? 'text-white font-bold' : 'text-gray-400'}`}>
          {formatCurrency(amount)}
        </span>
      </div>
      <div className="w-full bg-glass-light rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color} transition-all`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="text-xs text-gray-500 mt-0.5">{percentage}%</div>
    </div>
  );
}

// ============================================
// HELPERS
// ============================================

function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}