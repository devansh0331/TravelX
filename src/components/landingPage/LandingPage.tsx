import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TripInputForm from './TripInputForm';
import DestinationGrid from './DestinationGrid';
import AgentThinkingAnimation from './AgentThinkingAnimation';
import { scoutAgent } from '../../agents/scout';
import type { TripInput, ScoutResponse, DestinationSuggestion } from '../../types/trip';

type PageStep = 'input' | 'thinking' | 'results';

export default function LandingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<PageStep>('input');
  const [tripInput, setTripInput] = useState<TripInput | null>(null);
  const [scoutResponse, setScoutResponse] = useState<ScoutResponse | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (input: TripInput) => {
    setTripInput(input);
    setStep('thinking');
    setError(null);
    
    try {
      const response = await scoutAgent(input, (message, progressValue) => {
        setStatusMessage(message);
        setProgress(progressValue);
      });
      
      setScoutResponse(response);
      setStep('results');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
      setStep('input');
    }
  };

  const handleDestinationSelect = (destination: DestinationSuggestion) => {
    // Store trip data in localStorage (or state management) for the TripWorkflow page
    localStorage.setItem('tripInput', JSON.stringify(tripInput));
    localStorage.setItem('selectedDestination', JSON.stringify(destination));
    localStorage.setItem('scoutResponse', JSON.stringify(scoutResponse));
    
    // Navigate to planning page
    navigate('/planning');
  };

  const handleReset = () => {
    setStep('input');
    setTripInput(null);
    setScoutResponse(null);
    setProgress(0);
    setStatusMessage('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-sunset-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="pt-12 pb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl animate-bounce">🔍</span>
            <h1 className="text-5xl font-bold">
              <span className="text-gradient-primary">Scout</span>
              <span className="text-white"> Travel Planner</span>
            </h1>
          </div>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Tell me where you want to go and when. I'll find the perfect destinations 
            with all the details you need.
          </p>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 pb-20">
          {/* Step 1: Input Form */}
          {step === 'input' && (
            <div className="animate-fade-in">
              <TripInputForm onSubmit={handleFormSubmit} />
              {error && (
                <div className="mt-6 max-w-2xl mx-auto">
                  <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 text-red-400">
                    <div className="flex items-center gap-2">
                      <span>⚠️</span>
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Thinking Animation */}
          {step === 'thinking' && (
            <AgentThinkingAnimation 
              message={statusMessage} 
              progress={progress} 
            />
          )}

          {/* Step 3: Results */}
          {step === 'results' && scoutResponse && (
            <div className="animate-slide-up">
              <DestinationGrid 
                destinations={scoutResponse.destinations}
                searchContext={scoutResponse.searchContext}
                onSelectDestination={handleDestinationSelect}
              />
              <div className="text-center mt-8">
                <button
                  onClick={handleReset}
                  className="btn-glass px-8 py-3 text-white font-semibold rounded-xl hover:bg-glass-medium transition-all"
                >
                  🔄 Search Again
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}