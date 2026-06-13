const axios = require('axios');
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Try multiple models in order of preference
const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'];
const GEMINI_URL_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Call Google Gemini Flash API with automatic model fallback
 * @param {string} prompt - The user prompt
 * @param {Array} history - Optional conversation history [{role: 'user'|'model', parts: [{text: '...'}]}]
 * @param {object} options - Optional settings
 * @returns {string} - The generated text response
 */
async function callGemini(prompt, history = [], options = {}) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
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

  const contents = [];

  // Add conversation history
  if (history.length > 0) {
    history.forEach(msg => {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      });
    });
  }

  // Add current user message
  contents.push({
    role: 'user',
    parts: [{ text: prompt }],
  });

  const payload = {
    contents,
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    generationConfig: {
      temperature: options.temperature || 0.7,
      topK: options.topK || 40,
      topP: options.topP || 0.95,
      maxOutputTokens: options.maxOutputTokens || 2048,
    },
  };

  // Try each model in order until one works
  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const url = `${GEMINI_URL_BASE}/${model}:generateContent?key=${GEMINI_API_KEY}`;
      console.log(`Attempting Gemini model: ${model}`);
      
      const response = await axios.post(url, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      });

      const candidates = response.data?.candidates;
      if (candidates && candidates.length > 0) {
        const text = candidates[0]?.content?.parts?.[0]?.text;
        if (text) {
          console.log(`✅ Success with model: ${model}`);
          return text;
        }
      }
    } catch (error) {
      lastError = error;
      const status = error.response?.status;
      const msg = error.response?.data?.error?.message || error.message;
      console.warn(`Model ${model} failed (${status}): ${msg}`);
      
      // Don't retry if it's a 401 (invalid key) - that won't change between models
      if (status === 401) {
        throw new Error(`Invalid API key. Please check your GEMINI_API_KEY.`);
      }
      // Continue to next model
      continue;
    }
  }

  // All models failed
  if (lastError?.response?.status === 403) {
    throw new Error(`Gemini API access denied (403). Your API key project may not have Gemini API enabled. Go to https://aistudio.google.com/apikey to create a new key, or enable the Generative Language API in Google Cloud Console.`);
  }
  throw new Error(`All Gemini models failed: ${lastError?.message || 'Unknown error'}`);
}

/**
 * Check if Gemini API is configured
 */
function isGeminiConfigured() {
  return GEMINI_API_KEY && GEMINI_API_KEY.length > 5;
}

module.exports = { callGemini, isGeminiConfigured };