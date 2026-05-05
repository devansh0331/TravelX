import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { navigatorAgent } from '../../agents/navigator';
import type { 
  TripInput, 
  DestinationSuggestion, 
  TransportPlan,
  PlanningStep 
} from '../../types/trip';
import AgentThinkingAnimation from '../landingPage/AgentThinkingAnimation';
import TransportView from './TransportView.tsx';

export default function TripWorkflow() {
  const navigate = useNavigate();
  const [step, setStep] = useState<PlanningStep>('navigator-planning');
  const [tripInput, setTripInput] = useState<TripInput | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<DestinationSuggestion | null>(null);
  const [transportPlan, setTransportPlan] = useState<TransportPlan | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeAgents, setActiveAgents] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load trip data from localStorage on mount
  useEffect(() => {
    const savedInput = localStorage.getItem('tripInput');
    const savedDestination = localStorage.getItem('selectedDestination');
    
    if (savedInput && savedDestination) {
      const input = JSON.parse(savedInput);
      const destination = JSON.parse(savedDestination);
      
      setTripInput(input);
      setSelectedDestination(destination);
      
      // Start Navigator planning automatically
      startNavigatorPlanning(input, destination);
    } else {
      // No data, go back to landing
      navigate('/');
    }
  }, []);

  const startNavigatorPlanning = async (input: TripInput, destination: DestinationSuggestion) => {
    setStep('navigator-planning');
    setActiveAgents(['Scout', 'Navigator']);
    setError(null);
    
    try {
      const plan = await navigatorAgent(
        input,
        destination,
        (message, progressValue) => {
          setStatusMessage(message);
          setProgress(progressValue);
        }
      );
      
      setTransportPlan(plan);
      setStep('navigator-results');
      setActiveAgents([]);
      
      // Store transport plan
      localStorage.setItem('transportPlan', JSON.stringify(plan));
      
    } catch (err: any) {
      setError(err.message);
      setActiveAgents([]);
    }
  };

  const handleContinueToConcierge = () => {
    // Next step: Concierge agent (to be built)
    console.log('Continue to Concierge');
  };

  const handleBack = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Agent Status Bar */}
      {activeAgents.length > 0 && (
        <div className="fixed top-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-b border-white/10 z-50 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-sm text-gray-300">Active Agents:</span>
              </div>
              {activeAgents.map(agent => (
                <span key={agent} className="text-xs bg-primary-500/20 text-primary-300 px-3 py-1 rounded-full font-medium">
                  {agent}
                </span>
              ))}
            </div>
            <button onClick={handleBack} className="text-sm text-gray-400 hover:text-white transition-colors">
              ← Back to Search
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="pt-16">
        <header className="py-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl">🧭</span>
            <h1 className="text-4xl font-bold text-white">
              Trip Planning Studio
            </h1>
          </div>
          {selectedDestination && (
            <p className="text-gray-400 text-lg">
              Planning your trip to <span className="text-primary-400 font-semibold">{selectedDestination.name}, {selectedDestination.country}</span>
            </p>
          )}
        </header>

        <main className="max-w-7xl mx-auto px-4 pb-20">
          {/* Error Display */}
          {error && (
            <div className="max-w-2xl mx-auto mb-8">
              <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 text-red-400">
                <div className="flex items-center gap-2">
                  <span>⚠️</span>
                  <p>{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigator Planning Animation */}
          {step === 'navigator-planning' && (
            <AgentThinkingAnimation 
              message={statusMessage} 
              progress={progress}
              agentName="Navigator"
            />
          )}

          {/* Navigator Results */}
          {step === 'navigator-results' && transportPlan && selectedDestination && (
            <div className="animate-slide-up">
              <TransportView 
                transportPlan={transportPlan}
                destination={selectedDestination}
                tripInput={tripInput!}
              />
              
              {/* Action Buttons */}
              <div className="flex justify-center gap-4 mt-12">
                <button 
                  onClick={handleBack}
                  className="btn-glass px-6 py-3 text-white font-semibold rounded-xl"
                >
                  ← Back to Search
                </button>
                <button 
                  onClick={handleContinueToConcierge}
                  className="btn-primary px-8 py-3 text-white font-semibold rounded-xl"
                >
                  Continue to Accommodation →
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}