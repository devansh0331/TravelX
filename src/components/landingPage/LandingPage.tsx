// pages/LandingPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useAnimation, useInView } from 'framer-motion';
import { useRef } from 'react';

interface Agent {
  id: string;
  name: string;
  title: string;
  icon: string;
  description: string;
  responsibilities: string[];
  color: string;
  gradient: string;
  features: string[];
}

const agents: Agent[] = [
  {
    id: 'scout',
    name: 'Scout',
    title: 'Destination Discovery Expert',
    icon: '🔍',
    description: 'Intelligent destination finder that analyzes preferences, weather, seasons, and budgets to suggest perfect travel spots.',
    responsibilities: [
      'Analyze traveler preferences and constraints',
      'Check weather and seasonal factors',
      'Provide destination details and costs in INR',
      'Suggest visa requirements for Indian travelers',
      'Find destinations with direct flights from India'
    ],
    color: 'from-blue-500 to-cyan-500',
    gradient: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20',
    features: ['Smart Matching', 'Weather Analysis', 'Cost Calculation', 'Indian Traveler Focus']
  },
  {
    id: 'transport',
    name: 'Transporter',
    title: 'Multi-Modal Travel Expert',
    icon: '🚗',
    description: 'Smart route planner combining flights, trains, buses, ferries, and cars for optimal travel experience.',
    responsibilities: [
      'Plan complete door-to-door journeys',
      'Compare fastest, cheapest, and scenic routes',
      'Calculate travel times and costs in INR',
      'Consider visa and transit requirements',
      'Provide eco-friendly alternatives'
    ],
    color: 'from-green-500 to-emerald-500',
    gradient: 'bg-gradient-to-br from-green-500/20 to-emerald-500/20',
    features: ['Multi-Modal Routes', 'Cost Comparison', 'Travel Time Optimization', 'Eco Scoring']
  },
  {
    id: 'hotel',
    name: 'Hospitality',
    title: 'Accommodation Specialist',
    icon: '🏨',
    description: 'Hotels, resorts, hostels, and apartments finder with exclusive deals and best value recommendations.',
    responsibilities: [
      'Find properties matching preferences and budget',
      'Calculate total costs including taxes and fees',
      'Identify special deals and savings opportunities',
      'Highlight amenities and unique selling points',
      'Provide location insights and nearby attractions'
    ],
    color: 'from-purple-500 to-pink-500',
    gradient: 'bg-gradient-to-br from-purple-500/20 to-pink-500/20',
    features: ['Deal Finder', 'Price Optimization', 'Amenity Matching', 'Location Scoring']
  },
  {
    id: 'budget',
    name: 'Budgeteer',
    title: 'Financial Planning Expert',
    icon: '💰',
    description: 'Complete budget breakdown with expense tracking, hidden costs, and smart saving opportunities.',
    responsibilities: [
      'Create comprehensive trip budgets in INR',
      'Track expenses across all categories',
      'Identify hidden costs and savings opportunities',
      'Provide GST and TCS information',
      'Suggest forex and payment strategies'
    ],
    color: 'from-yellow-500 to-orange-500',
    gradient: 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20',
    features: ['Budget Optimization', 'Saving Opportunities', 'Expense Tracking', 'Tax Calculations']
  }
];

const stats = [
  { value: '4', label: 'Intelligent Agents', icon: '🤖' },
  { value: '50+', label: 'Countries Covered', icon: '🌍' },
  { value: '1000+', label: 'Cities Analyzed', icon: '🏙️' },
  { value: '24/7', label: 'Smart Planning', icon: '⚡' }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const controls = useAnimation();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);

  useEffect(() => {
    if (inView) {
      controls.start('visible');
    }
  }, [controls, inView]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
          <div className="absolute top-40 right-40 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center pt-20 pb-16 px-4"
        >
          <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-sm rounded-full px-4 py-2 mb-6 border border-white/10">
            <span className="text-2xl">🤖</span>
            <span className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              AI-Powered Travel Planning
            </span>
            <span className="text-xs text-gray-400">v2.0</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
              Multi-Agent
            </span>
            <br />
            <span className="text-white">Travel Planner</span>
          </h1>
          
          <p className="text-gray-400 text-xl max-w-3xl mx-auto mb-8">
            Four specialized AI agents work together seamlessly to plan your perfect trip, 
            from destination discovery to budget optimization.
          </p>
          
          <div className="flex gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/plan')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold text-white shadow-lg hover:shadow-xl transition-all"
            >
              Start Planning Your Trip ✨
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                const agentsSection = document.getElementById('agents');
                agentsSection?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-4 bg-white/10 backdrop-blur-sm rounded-xl font-semibold text-white border border-white/20 hover:bg-white/20 transition-all"
            >
              Meet the Agents 🤖
            </motion.button>
          </div>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="max-w-6xl mx-auto px-4 mb-20"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/10"
              >
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-gray-400 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* How It Works Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="max-w-6xl mx-auto px-4 mb-20"
        >
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: 1, title: 'Share Your Preferences', desc: 'Tell us where you want to go, your budget, and travel style', icon: '📝' },
              { step: 2, title: 'AI Agents at Work', desc: 'Four specialized agents analyze and plan your trip', icon: '🤖' },
              { step: 3, title: 'Get Recommendations', desc: 'Receive personalized destination suggestions', icon: '🎯' },
              { step: 4, title: 'Complete Trip Plan', desc: 'Get detailed itinerary with transport, hotels, and budget', icon: '✈️' }
            ].map((step, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
              >
                <div className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {step.step}
                </div>
                <div className="text-4xl mb-3 mt-2">{step.icon}</div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Agents Showcase */}
        <div id="agents" ref={ref} className="max-w-6xl mx-auto px-4 pb-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={controls}
            className="text-center mb-12"
          >
            <motion.h2 variants={itemVariants} className="text-3xl font-bold text-white mb-4">
              Meet Your AI Travel Team
            </motion.h2>
            <motion.p variants={itemVariants} className="text-gray-400 text-lg">
              Four specialized agents working in harmony to plan your perfect journey
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {agents.map((agent, index) => (
              <motion.div
                key={agent.id}
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -5 }}
                onMouseEnter={() => setHoveredAgent(agent.id)}
                onMouseLeave={() => setHoveredAgent(null)}
                className={`relative rounded-2xl overflow-hidden ${agent.gradient} backdrop-blur-sm border border-white/10 transition-all duration-300`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`text-5xl ${hoveredAgent === agent.id ? 'animate-bounce' : ''}`}>
                        {agent.icon}
                      </div>
                      <div>
                        <h3 className={`text-2xl font-bold bg-gradient-to-r ${agent.color} bg-clip-text text-transparent`}>
                          {agent.name}
                        </h3>
                        <p className="text-gray-400 text-sm">{agent.title}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {agent.features.map((feature, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/30"></div>
                      ))}
                    </div>
                  </div>

                  <p className="text-gray-300 mb-4 leading-relaxed">{agent.description}</p>

                  <div className="mb-4">
                    <h4 className="text-white font-semibold mb-2 text-sm">Key Responsibilities:</h4>
                    <ul className="space-y-1">
                      {agent.responsibilities.map((resp, i) => (
                        <li key={i} className="text-gray-400 text-sm flex items-start gap-2">
                          <span className="text-green-400 mt-0.5">✓</span>
                          {resp}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {agent.features.map((feature, i) => (
                      <span
                        key={i}
                        className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${agent.color} bg-opacity-20 text-white border border-white/20`}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Animated border on hover */}
                {hoveredAgent === agent.id && (
                  <motion.div
                    layoutId="hoverBorder"
                    className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${agent.color} opacity-20 pointer-events-none`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.2 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Agent Communication Flow */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-6xl mx-auto px-4 pb-20"
        >
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            How Agents Collaborate
          </h2>
          
          <div className="relative">
            {/* Connection lines */}
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-full h-full" style={{ position: 'absolute', top: 0, left: 0 }}>
                <line x1="25%" y1="50%" x2="75%" y2="50%" stroke="rgba(59,130,246,0.3)" strokeWidth="2" strokeDasharray="5,5" />
                <line x1="50%" y1="25%" x2="50%" y2="75%" stroke="rgba(139,92,246,0.3)" strokeWidth="2" strokeDasharray="5,5" />
              </svg>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
              {[
                { agent: 'Scout', role: 'Discovers destinations', color: 'from-blue-500 to-cyan-500', icon: '🔍' },
                { agent: 'Transporter', role: 'Plans routes', color: 'from-green-500 to-emerald-500', icon: '🚗' },
                { agent: 'Hospitality', role: 'Finds stays', color: 'from-purple-500 to-pink-500', icon: '🏨' },
                { agent: 'Budgeteer', role: 'Calculates costs', color: 'from-yellow-500 to-orange-500', icon: '💰' }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-r ${item.color} flex items-center justify-center text-3xl mb-3 shadow-lg`}>
                    {item.icon}
                  </div>
                  <h3 className="text-white font-semibold mb-1">{item.agent}</h3>
                  <p className="text-gray-400 text-sm">{item.role}</p>
                </motion.div>
              ))}
            </div>
          </div>
          
          <div className="text-center mt-12">
            <p className="text-gray-400 text-sm max-w-2xl mx-auto">
              Each agent specializes in a specific aspect of travel planning and communicates with others 
              to ensure all details are optimized for the best possible experience.
            </p>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto px-4 pb-20"
        >
          <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-3xl p-12 text-center border border-white/10 backdrop-blur-sm">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Plan Your Next Adventure?
            </h2>
            <p className="text-gray-300 mb-8 text-lg">
              Let our AI agents create your perfect travel itinerary
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/plan')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold text-white shadow-lg hover:shadow-xl transition-all text-lg"
            >
              Start Planning Now 🚀
            </motion.button>
          </div>
        </motion.div>

        {/* Footer */}
        <footer className="border-t border-white/10 py-8 text-center text-gray-500 text-sm">
          <p>Powered by Multi-Agent AI System | Smart Travel Planning 2024</p>
        </footer>
      </div>
    </div>
  );
}