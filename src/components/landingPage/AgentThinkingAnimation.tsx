interface AgentThinkingAnimationProps {
  message: string;
  progress: number;
  agentName?: 'Scout' | 'Navigator' | 'Concierge' | 'Accountant' | 'Quartermaster';
}

const AGENT_CONFIG = {
  Scout: {
    emoji: '🔍',
    title: 'Scout is searching...',
    gradient: 'bg-gradient-scout',
    ringColor: 'border-primary-500/30',
    ringColor2: 'border-primary-500/20',
    dotColor: 'bg-primary-400',
  },
  Navigator: {
    emoji: '🧭',
    title: 'Navigator is planning routes...',
    gradient: 'bg-gradient-to-br from-green-500 to-emerald-500',
    ringColor: 'border-green-500/30',
    ringColor2: 'border-green-500/20',
    dotColor: 'bg-green-400',
  },
  Concierge: {
    emoji: '🏨',
    title: 'Concierge is finding stays...',
    gradient: 'bg-gradient-to-br from-purple-500 to-pink-500',
    ringColor: 'border-purple-500/30',
    ringColor2: 'border-purple-500/20',
    dotColor: 'bg-purple-400',
  },
  Accountant: {
    emoji: '💰',
    title: 'Accountant is calculating budget...',
    gradient: 'bg-gradient-to-br from-yellow-500 to-orange-500',
    ringColor: 'border-yellow-500/30',
    ringColor2: 'border-yellow-500/20',
    dotColor: 'bg-yellow-400',
  },
  Quartermaster: {
    emoji: '🎒',
    title: 'Quartermaster is preparing...',
    gradient: 'bg-gradient-to-br from-red-500 to-rose-500',
    ringColor: 'border-red-500/30',
    ringColor2: 'border-red-500/20',
    dotColor: 'bg-red-400',
  },
};

export default function AgentThinkingAnimation({ 
  message, 
  progress, 
  agentName = 'Scout' 
}: AgentThinkingAnimationProps) {
  const config = AGENT_CONFIG[agentName];

  return (
    <div className="max-w-lg mx-auto py-20">
      <div className="glass-card p-12 text-center">
        {/* Animated Agent Icon */}
        <div className="relative mb-8">
          <div className={`w-24 h-24 mx-auto ${config.gradient} rounded-full flex items-center justify-center animate-float shadow-lg`}>
            <span className="text-5xl">{config.emoji}</span>
          </div>
          
          {/* Pulse rings */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 ${config.ringColor} rounded-full animate-ping`}></div>
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border ${config.ringColor2} rounded-full animate-ping`} 
            style={{ animationDelay: '300ms' }}></div>
        </div>

        {/* Status Message */}
        <h3 className="text-xl font-bold text-white mb-4">
          {config.title}
        </h3>
        <p className="text-gray-400 mb-8 animate-pulse">
          {message}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-glass-light rounded-full h-3 overflow-hidden">
          <div
            className={`h-full ${config.gradient} rounded-full transition-all duration-500 ease-out`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-gray-500 text-sm mt-2">{progress}%</p>

        {/* Thinking Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`w-2 h-2 ${config.dotColor} rounded-full animate-bounce`}
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}