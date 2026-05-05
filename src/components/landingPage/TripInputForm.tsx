import { useState } from 'react';
import { INTEREST_PREFERENCES, TRIP_TYPES, TRAVEL_PACES, DEFAULT_TRIP_INPUT } from '../../data/preferences';
import type { TripInput } from '../../types/trip';

interface TripInputFormProps {
  onSubmit: (input: TripInput) => void;
}

export default function TripInputForm({ onSubmit }: TripInputFormProps) {
  const [formData, setFormData] = useState(DEFAULT_TRIP_INPUT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePreference = (prefId: string) => {
    setFormData(prev => ({
      ...prev,
      preferences: prev.preferences.includes(prefId)
        ? prev.preferences.filter(p => p !== prefId)
        : [...prev.preferences, prefId]
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-8">
      {/* Main Card */}
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>✈️</span> Where to Next?
        </h2>

        {/* Origin & Destination */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              📍 Where are you now?
            </label>
            <input
              type="text"
              placeholder="Your current city"
              className="input-glass"
              value={formData.origin}
              onChange={(e) => updateField('origin', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              🎯 Dream destination? <span className="text-gray-500">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="Leave blank for AI suggestions"
              className="input-glass"
              value={formData.destination}
              onChange={(e) => updateField('destination', e.target.value)}
            />
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              📅 Start Date
            </label>
            <input
              type="date"
              className="input-glass"
              value={formData.startDate}
              onChange={(e) => updateField('startDate', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              📅 End Date
            </label>
            <input
              type="date"
              className="input-glass"
              value={formData.endDate}
              onChange={(e) => updateField('endDate', e.target.value)}
              required
            />
          </div>
        </div>

        {/* Budget & Travelers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              💰 Budget (USD)
            </label>
            <input
              type="number"
              placeholder="Total budget"
              className="input-glass"
              value={formData.budget}
              onChange={(e) => updateField('budget', Number(e.target.value))}
              min={100}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              👥 Travelers
            </label>
            <input
              type="number"
              className="input-glass"
              value={formData.travelers}
              onChange={(e) => updateField('travelers', Number(e.target.value))}
              min={1}
              max={20}
              required
            />
          </div>
        </div>

        {/* Trip Type */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-3">
            🎯 Trip Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {TRIP_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => updateField('tripType', type.id)}
                className={`p-3 rounded-xl text-sm transition-all ${
                  formData.tripType === type.id
                    ? 'bg-primary-500/30 border-2 border-primary-500 text-white shadow-lg shadow-primary-500/20'
                    : 'bg-glass-light border-2 border-transparent text-gray-400 hover:bg-glass-medium'
                }`}
              >
                <span className="block text-xl mb-1">{type.emoji}</span>
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pace */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-3">
            🏃 Travel Pace
          </label>
          <div className="grid grid-cols-3 gap-2">
            {TRAVEL_PACES.map((pace) => (
              <button
                key={pace.id}
                type="button"
                onClick={() => updateField('pace', pace.id)}
                className={`p-3 rounded-xl text-sm transition-all ${
                  formData.pace === pace.id
                    ? 'bg-primary-500/30 border-2 border-primary-500 text-white'
                    : 'bg-glass-light border-2 border-transparent text-gray-400 hover:bg-glass-medium'
                }`}
              >
                <span className="block text-xl mb-1">{pace.emoji}</span>
                {pace.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interests Card */}
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>💎</span> Your Interests
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {INTEREST_PREFERENCES.map((pref) => (
            <button
              key={pref.id}
              type="button"
              onClick={() => togglePreference(pref.id)}
              className={`p-3 rounded-xl text-sm text-left transition-all ${
                formData.preferences.includes(pref.id)
                  ? 'bg-accent-500/30 border-2 border-accent-500 text-white shadow-lg shadow-accent-500/20'
                  : 'bg-glass-light border-2 border-transparent text-gray-400 hover:bg-glass-medium'
              }`}
            >
              <span className="block text-lg mb-1">{pref.emoji}</span>
              <span className="font-medium text-sm">{pref.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Special Needs */}
      <div className="glass-card p-8">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          📝 Special Requirements <span className="text-gray-500">(optional)</span>
        </label>
        <textarea
          className="input-glass resize-none"
          rows={2}
          placeholder="Dietary restrictions, accessibility needs, or anything else..."
          value={formData.specialNeeds}
          onChange={(e) => updateField('specialNeeds', e.target.value)}
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full py-4 bg-gradient-primary text-white font-bold text-lg rounded-xl
                 hover:shadow-xl hover:shadow-primary-500/30 transition-all transform hover:scale-[1.02]
                 active:scale-95"
      >
        🔍 Discover Destinations
      </button>
    </form>
  );
}