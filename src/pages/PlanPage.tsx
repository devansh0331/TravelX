// pages/PlanPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import "./css/PlanPage.css"; // Import custom styles for PlanPage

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

const tripTypes = [
  { id: 'leisure', label: 'Leisure', icon: '🏖️', description: 'Relaxation and enjoyment' },
  { id: 'adventure', label: 'Adventure', icon: '⛰️', description: 'Thrilling experiences' },
  { id: 'cultural', label: 'Cultural', icon: '🏛️', description: 'History and arts' },
  { id: 'romantic', label: 'Romantic', icon: '💕', description: 'Couples getaway' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦', description: 'Kid-friendly activities' },
  { id: 'business', label: 'Business', icon: '💼', description: 'Work travel' }
];

const preferencesList = [
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'beach', label: 'Beach', icon: '🏖️' },
  { id: 'mountains', label: 'Mountains', icon: '⛰️' },
  { id: 'cities', label: 'Cities', icon: '🌆' },
  { id: 'culture', label: 'Culture', icon: '🏛️' },
  { id: 'food', label: 'Food & Dining', icon: '🍜' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'nightlife', label: 'Nightlife', icon: '🌙' },
  { id: 'luxury', label: 'Luxury', icon: '✨' },
  { id: 'budget', label: 'Budget', icon: '💰' },
  { id: 'eco-friendly', label: 'Eco-Friendly', icon: '🌱' },
  { id: 'photography', label: 'Photography', icon: '📸' }
];

const paceOptions = [
  { id: 'relaxed', label: 'Relaxed', icon: '😌', description: 'Slow pace, more rest time' },
  { id: 'moderate', label: 'Moderate', icon: '🚶', description: 'Balanced activities' },
  { id: 'fast-paced', label: 'Fast-Paced', icon: '🏃', description: 'Jam-packed schedule' },
  { id: 'very-fast', label: 'Very Fast', icon: '⚡', description: 'Maximum coverage' }
];

export default function PlanPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    origin: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: 50000,
    travelers: 1,
    tripType: '',
    preferences: [],
    pace: '',
    specialNeeds: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Validate form on step change
  useEffect(() => {
    validateStep(currentStep);
  }, [formData, currentStep]);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.origin) newErrors.origin = 'Origin city is required';
      if (!formData.startDate) newErrors.startDate = 'Start date is required';
      if (!formData.endDate) newErrors.endDate = 'End date is required';
      if (formData.startDate && formData.endDate && new Date(formData.startDate) > new Date(formData.endDate)) {
        newErrors.endDate = 'End date must be after start date';
      }
    } else if (step === 2) {
      if (!formData.tripType) newErrors.tripType = 'Please select a trip type';
      if (formData.preferences.length === 0) newErrors.preferences = 'Select at least one interest';
      if (!formData.pace) newErrors.pace = 'Please select travel pace';
    } else if (step === 3) {
      if (formData.budget < 10000) newErrors.budget = 'Minimum budget is ₹10,000';
      if (formData.budget > 10000000) newErrors.budget = 'Maximum budget is ₹1,00,00,000';
      if (formData.travelers < 1) newErrors.travelers = 'At least 1 traveler required';
      if (formData.travelers > 20) newErrors.travelers = 'Maximum 20 travelers';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = () => {
    if (validateStep(3)) {
      // Store form data in localStorage for the next page
      localStorage.setItem('tripPlanningData', JSON.stringify(formData));
      navigate('/suggestions');
    }
  };

  const handlePreferenceToggle = (preferenceId: string) => {
    setFormData(prev => ({
      ...prev,
      preferences: prev.preferences.includes(preferenceId)
        ? prev.preferences.filter(p => p !== preferenceId)
        : [...prev.preferences, preferenceId]
    }));
    if (touched.preferences) {
      setErrors(prev => ({ ...prev, preferences: '' }));
    }
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleBlur = (field: keyof FormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // Progress bar width
  const progressWidth = (currentStep / 3) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="mb-4 text-gray-400 hover:text-white transition-colors flex items-center gap-2 justify-center"
          >
            ← Back to Home
          </button>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Plan Your Trip
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Tell us about your travel preferences and our AI agents will create the perfect itinerary
          </p>
        </motion.div>

        {/* Progress Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="flex justify-between mb-2 text-sm text-gray-400">
            <span className={currentStep >= 1 ? 'text-blue-400' : ''}>Step 1: Basic Info</span>
            <span className={currentStep >= 2 ? 'text-blue-400' : ''}>Step 2: Preferences</span>
            <span className={currentStep >= 3 ? 'text-blue-400' : ''}>Step 3: Budget</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${progressWidth}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Form Steps */}
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              <h2 className="text-2xl font-semibold text-white mb-6">Where are you going?</h2>
              
              <div className="space-y-6">
                {/* Origin */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Current City/Town *
                  </label>
                  <input
                    type="text"
                    value={formData.origin}
                    onChange={(e) => handleInputChange('origin', e.target.value)}
                    onBlur={() => handleBlur('origin')}
                    placeholder="e.g., Mumbai, Delhi, Bangalore"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  {errors.origin && touched.origin && (
                    <p className="text-red-400 text-sm mt-1">{errors.origin}</p>
                  )}
                </div>

                {/* Destination (Optional) */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Desired Destination <span className="text-gray-500 text-sm">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.destination}
                    onChange={(e) => handleInputChange('destination', e.target.value)}
                    placeholder="e.g., Paris, Singapore, or leave blank for suggestions"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <p className="text-gray-500 text-sm mt-1">Leave empty to get AI-powered suggestions</p>
                </div>

                {/* Date Range */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">Start Date *</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      onBlur={() => handleBlur('startDate')}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    {errors.startDate && touched.startDate && (
                      <p className="text-red-400 text-sm mt-1">{errors.startDate}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">End Date *</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      onBlur={() => handleBlur('endDate')}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    {errors.endDate && touched.endDate && (
                      <p className="text-red-400 text-sm mt-1">{errors.endDate}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
                >
                  Next: Preferences →
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              <h2 className="text-2xl font-semibold text-white mb-6">Tell us about your style</h2>
              
              <div className="space-y-8">
                {/* Trip Type */}
                <div>
                  <label className="block text-gray-300 mb-3 font-medium">Trip Type *</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {tripTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => handleInputChange('tripType', type.id)}
                        className={`p-4 rounded-xl border transition-all text-left ${
                          formData.tripType === type.id
                            ? 'border-blue-500 bg-blue-500/20'
                            : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-2xl mb-2">{type.icon}</div>
                        <div className="font-semibold text-white">{type.label}</div>
                        <div className="text-xs text-gray-400">{type.description}</div>
                      </button>
                    ))}
                  </div>
                  {errors.tripType && touched.tripType && (
                    <p className="text-red-400 text-sm mt-2">{errors.tripType}</p>
                  )}
                </div>

                {/* Interests */}
                <div>
                  <label className="block text-gray-300 mb-3 font-medium">Interests *</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {preferencesList.map((pref) => (
                      <button
                        key={pref.id}
                        onClick={() => handlePreferenceToggle(pref.id)}
                        className={`p-3 rounded-xl border transition-all ${
                          formData.preferences.includes(pref.id)
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xl mb-1">{pref.icon}</div>
                        <div className="text-sm text-white">{pref.label}</div>
                      </button>
                    ))}
                  </div>
                  {errors.preferences && (
                    <p className="text-red-400 text-sm mt-2">{errors.preferences}</p>
                  )}
                  <p className="text-gray-500 text-sm mt-2">Select as many as you like</p>
                </div>

                {/* Pace */}
                <div>
                  <label className="block text-gray-300 mb-3 font-medium">Travel Pace *</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {paceOptions.map((pace) => (
                      <button
                        key={pace.id}
                        onClick={() => handleInputChange('pace', pace.id)}
                        className={`p-4 rounded-xl border transition-all text-center ${
                          formData.pace === pace.id
                            ? 'border-cyan-500 bg-cyan-500/20'
                            : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-2xl mb-1">{pace.icon}</div>
                        <div className="font-semibold text-white text-sm">{pace.label}</div>
                        <div className="text-xs text-gray-400">{pace.description}</div>
                      </button>
                    ))}
                  </div>
                  {errors.pace && (
                    <p className="text-red-400 text-sm mt-2">{errors.pace}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 justify-between mt-8">
                <button
                  onClick={handleBack}
                  className="px-6 py-3 bg-white/10 rounded-xl font-semibold text-white hover:bg-white/20 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
                >
                  Next: Budget →
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              <h2 className="text-2xl font-semibold text-white mb-6">Set Your Budget</h2>
              
              <div className="space-y-6">
                {/* Budget */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Total Budget (₹ INR) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">₹</span>
                    <input
                      type="number"
                      value={formData.budget}
                      onChange={(e) => handleInputChange('budget', parseInt(e.target.value) || 0)}
                      onBlur={() => handleBlur('budget')}
                      className="w-full pl-8 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="50000"
                    />
                  </div>
                  <div className="mt-2 flex gap-2">
                    {[25000, 50000, 100000, 200000, 500000].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => handleInputChange('budget', amount)}
                        className="px-3 py-1 text-sm bg-white/10 rounded-lg text-gray-300 hover:bg-white/20 transition-colors"
                      >
                        ₹{amount.toLocaleString()}
                      </button>
                    ))}
                  </div>
                  {errors.budget && touched.budget && (
                    <p className="text-red-400 text-sm mt-1">{errors.budget}</p>
                  )}
                </div>

                {/* Travelers */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Number of Travelers *
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleInputChange('travelers', Math.max(1, formData.travelers - 1))}
                      className="w-10 h-10 rounded-lg bg-white/10 text-white text-xl hover:bg-white/20 transition-colors"
                    >
                      -
                    </button>
                    <span className="text-2xl font-semibold text-white min-w-[60px] text-center">
                      {formData.travelers}
                    </span>
                    <button
                      onClick={() => handleInputChange('travelers', Math.min(20, formData.travelers + 1))}
                      className="w-10 h-10 rounded-lg bg-white/10 text-white text-xl hover:bg-white/20 transition-colors"
                    >
                      +
                    </button>
                    <span className="text-gray-400 ml-2">
                      {formData.travelers === 1 ? 'person' : 'people'}
                    </span>
                  </div>
                  {errors.travelers && touched.travelers && (
                    <p className="text-red-400 text-sm mt-1">{errors.travelers}</p>
                  )}
                </div>

                {/* Special Needs */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Special Requirements <span className="text-gray-500 text-sm">(Optional)</span>
                  </label>
                  <textarea
                    value={formData.specialNeeds}
                    onChange={(e) => handleInputChange('specialNeeds', e.target.value)}
                    rows={3}
                    placeholder="e.g., Dietary restrictions, mobility requirements, specific accessibility needs..."
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                  />
                </div>

                {/* Trip Summary */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="text-white font-semibold mb-2">Trip Summary</h3>
                  <div className="space-y-1 text-sm text-gray-300">
                    <p>📍 From: {formData.origin || 'Not set'}</p>
                    {formData.destination && <p>🎯 To: {formData.destination}</p>}
                    <p>📅 Duration: {formData.startDate && formData.endDate ? 
                      `${Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24))} days` : 
                      'Not set'}</p>
                    <p>💰 Budget per person: ₹{Math.round(formData.budget / formData.travelers).toLocaleString()}</p>
                    <p>👥 {formData.travelers} traveler(s)</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-between mt-8">
                <button
                  onClick={handleBack}
                  className="px-6 py-3 bg-white/10 rounded-xl font-semibold text-white hover:bg-white/20 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold text-white hover:shadow-lg transition-all"
                >
                  Find Destinations ✨
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Helper Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center text-gray-500 text-sm"
        >
          <p>Our AI agents will analyze your preferences and find the best destinations for you</p>
          <p className="mt-1">All data is processed locally and not stored permanently</p>
        </motion.div>
      </div>
    </div>
  );
}