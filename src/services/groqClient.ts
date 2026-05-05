import Groq from 'groq-sdk';

const PREFERRED_MODELS = [
  'llama-3.3-70b-versatile', // Our primary recommendation
  'deepseek-r1-distill-llama-70b', // Good for complex reasoning
  'gemma2-9b-it', // Good for speed and efficiency
];

// Initialize Groq client
const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true, // Required for client-side usage in Vite
});

// ============================================
// TYPES
// ============================================

interface GroqRequestConfig {
  temperature?: number;
  maxTokens?: number;
  model?: string;
  responseFormat?: 'json_object' | 'text';
}

interface GroqAPIError {
  message: string;
  status?: number;
  type?: string;
}

// ============================================
// CORE QUERY FUNCTION
// ============================================

export async function queryGroq(
  systemPrompt: string,
  userMessage: string,
  config: GroqRequestConfig = {}
): Promise<any> {
  const {
    temperature = 0.7,
    maxTokens = 4000,
    model = 'llama-3.3-70b-versatile',
    responseFormat = 'json_object',
  } = config;

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userMessage,
        },
      ],
      model: model,
      temperature: temperature,
      max_tokens: maxTokens,
      response_format: { type: responseFormat },
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response from Groq API');
    }

    // Parse JSON if response format is JSON
    if (responseFormat === 'json_object') {
      try {
        return JSON.parse(content);
      } catch (parseError) {
        console.error('Failed to parse JSON response:', content);
        throw new Error('Invalid JSON response from AI');
      }
    }

    return content;
  } catch (error: any) {
    // Handle specific error types
    if (error?.status === 401) {
      throw new Error('Invalid API key. Please check your GROQ_API_KEY in .env');
    }
    
    if (error?.status === 429) {
      throw new Error('Rate limit exceeded. Please try again in a moment.');
    }
    
    if (error?.status === 500) {
      throw new Error('Groq API server error. Please try again later.');
    }

    console.error('Groq API Error:', error);
    throw new Error(error?.message || 'Failed to communicate with AI service');
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export async function validateApiKey(): Promise<boolean> {
  try {
    const response = await queryGroq(
      'You are a helpful assistant.',
      'Respond with the word "OK" in JSON format: {"status": "ok"}',
      { temperature: 0, maxTokens: 50 }
    );
    return response?.status === 'ok';
  } catch (error) {
    console.error('API Key validation failed:', error);
    return false;
  }
}

export function getAvailableModels() {
  return [
    {
      id: 'mixtral-8x7b-32768',
      name: 'Mixtral 8x7B',
      description: 'Best for complex reasoning and detailed responses',
      maxTokens: 32768,
    },
    {
      id: 'llama2-70b-4096',
      name: 'Llama 2 70B',
      description: 'Great for creative and conversational tasks',
      maxTokens: 4096,
    },
    {
      id: 'gemma-7b-it',
      name: 'Gemma 7B',
      description: 'Fast and efficient for simpler tasks',
      maxTokens: 8192,
    },
  ];
}

// ============================================
// RETRY LOGIC FOR ROBUSTNESS
// ============================================

export async function queryGroqWithRetry(
  systemPrompt: string,
  userMessage: string,
  config: GroqRequestConfig = {},
  maxRetries: number = 3
): Promise<any> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📡 API Call - Attempt ${attempt}/${maxRetries}`);
      
      const result = await queryGroq(systemPrompt, userMessage, config);
      
      console.log('✅ API Call Successful');
      return result;
      
    } catch (error: any) {
      lastError = error;
      console.warn(`⚠️ Attempt ${attempt} failed:`, error.message);
      
      if (attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, attempt - 1) * 1000;
        console.log(`🔄 Retrying in ${delay / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  console.error('❌ All retry attempts failed');
  throw lastError || new Error('All retry attempts failed');
}

// ============================================
// STREAMING SUPPORT (OPTIONAL)
// ============================================

export async function streamGroqResponse(
  systemPrompt: string,
  userMessage: string,
  onChunk: (chunk: string) => void,
  config: GroqRequestConfig = {}
): Promise<void> {
  try {
    const stream = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      model: config.model || 'mixtral-8x7b-32768',
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 4000,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error('Streaming error:', error);
    throw error;
  }
}

// ============================================
// ERROR LOGGING
// ============================================

export function logGroqUsage(
  model: string,
  tokensUsed: number,
  responseTime: number
) {
  if (import.meta.env.DEV) {
    console.log(`
🤖 Groq API Usage:
   Model: ${model}
   Tokens: ${tokensUsed}
   Time: ${responseTime}ms
   Cost: ~$${calculateCost(model, tokensUsed)}
    `);
  }
}

function calculateCost(model: string, tokens: number): string {
  // Approximate costs (as of 2024)
  const costs: Record<string, number> = {
    'mixtral-8x7b-32768': 0.00024,
    'llama2-70b-4096': 0.00059,
    'gemma-7b-it': 0.00010,
  };
  
  const costPer1k = costs[model] || 0.0002;
  return ((tokens / 1000) * costPer1k).toFixed(4);
}

// ============================================
// INITIALIZATION CHECK
// ============================================

export function checkGroqConfig(): { valid: boolean; message: string } {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey) {
    return {
      valid: false,
      message: 'GROQ_API_KEY not found. Please add it to your .env file.',
    };
  }

  if (apiKey === 'your_groq_api_key_here') {
    return {
      valid: false,
      message: 'Please replace the placeholder GROQ_API_KEY with your actual key.',
    };
  }

  if (!apiKey.startsWith('gsk_')) {
    return {
      valid: false,
      message: 'Invalid GROQ_API_KEY format. It should start with "gsk_".',
    };
  }

  return {
    valid: true,
    message: 'Groq API configuration looks good! ✅',
  };
}