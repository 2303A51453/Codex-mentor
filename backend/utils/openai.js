const OpenAI = require('openai');
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

// Cache the OpenAI client instance
let openaiClient = null;

function getOpenAIClient() {
  if (!openaiClient && OPENAI_API_KEY) {
    openaiClient = new OpenAI({ apiKey: OPENAI_API_KEY });
  }
  return openaiClient;
}

/**
 * Call OpenAI API with conversation history
 * @param {string} prompt - The user prompt
 * @param {Array} history - Optional conversation history [{role: 'user'|'assistant', content: '...'}]
 * @param {object} options - Optional settings (temperature, maxOutputTokens, systemInstruction)
 * @returns {string} - The generated text response
 */
async function callOpenAI(prompt, history = [], options = {}) {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const client = getOpenAIClient();
  if (!client) {
    throw new Error('Failed to initialize OpenAI client');
  }

  const systemInstruction = options.systemInstruction || `You are Codex Mentor AI, a highly knowledgeable placement preparation assistant. You help students with:
- DSA (Data Structures & Algorithms) preparation
- Interview preparation (HR, Technical, Behavioral)
- Resume building and ATS optimization
- Company-specific preparation (Google, Amazon, Microsoft, Meta, etc.)
- Mock tests and aptitude preparation
- Analytics and progress tracking
- Coding contests
- Coding Questions and problem-solving

You are friendly, encouraging, and provide detailed, actionable advice. Use markdown formatting for your responses. Be concise but thorough. Use emojis appropriately to make responses engaging.

When users ask about navigating to features, provide navigation actions. Always be helpful and positive.`;

  // Build messages array
  const messages = [
    { role: 'system', content: systemInstruction },
  ];

  // Add conversation history (last 20 messages for context)
  if (history.length > 0) {
    const recentHistory = history.slice(-20);
    recentHistory.forEach(msg => {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    });
  }

  // Add current user message
  messages.push({ role: 'user', content: prompt });

  try {
    const response = await client.chat.completions.create({
      model: OPENAI_MODEL,
      messages,
      temperature: options.temperature || 0.7,
      max_tokens: options.maxOutputTokens || 2048,
      top_p: options.topP || 0.95,
    });

    const text = response.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error('Empty response from OpenAI');
    }

    return text;
  } catch (error) {
    // Handle specific OpenAI errors
    if (error.status === 401) {
      throw new Error('Invalid OpenAI API key. Please check your OPENAI_API_KEY.');
    }
    if (error.status === 403) {
      throw new Error('OpenAI API access denied. Your API key may not have access to the requested model.');
    }
    if (error.status === 429) {
      throw new Error('OpenAI rate limit exceeded. Please try again later.');
    }
    if (error.status === 500) {
      throw new Error('OpenAI server error. Please try again later.');
    }
    throw error;
  }
}

/**
 * Check if OpenAI API is configured
 */
function isOpenAIConfigured() {
  return OPENAI_API_KEY && OPENAI_API_KEY.length > 5 && OPENAI_API_KEY !== 'your_openai_api_key';
}

module.exports = { callOpenAI, isOpenAIConfigured };