const axios = require('axios');
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
// Try multiple models in order of preference
const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'];
const GEMINI_URL_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Call Google Gemini API with automatic model fallback
 * @param {string} prompt - The user prompt
 * @param {Array} history - Optional conversation history [{role: 'user'|'assistant', content: '...'}]
 * @param {object} options - Optional settings
 * @returns {string} - The generated text response
 */
async function callGemini(prompt, history = [], options = {}) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.length <= 5) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const systemInstruction = options.systemInstruction || `You are Codex Mentor AI, a highly knowledgeable placement preparation assistant. You help students with:
- DSA (Data Structures & Algorithms) preparation — including solving coding problems, explaining algorithms, debugging code
- Interview preparation (HR, Technical, Behavioral)
- Resume building and ATS optimization
- Company-specific preparation (Google, Amazon, Microsoft, Meta, etc.)
- Mock tests and aptitude preparation
- Analytics and progress tracking
- Coding contests
- Coding Questions and problem-solving

CRITICAL: When users ask coding questions or share code, you MUST:
1. Analyze the code/problem thoroughly
2. Provide working solutions with explanations
3. Include code in proper markdown blocks with language tags
4. Explain the approach, time complexity, and space complexity
5. Suggest optimizations if applicable

You are friendly, encouraging, and provide detailed, actionable advice. Use markdown formatting for your responses. Be concise but thorough. Use emojis appropriately to make responses engaging.

When users ask about navigating to features, provide navigation actions. Always be helpful and positive.`;

  const contents = [];

  // Add conversation history (last 20 messages)
  if (history.length > 0) {
    const recentHistory = history.slice(-20);
    recentHistory.forEach(msg => {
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
      maxOutputTokens: options.maxOutputTokens || 4096,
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
        timeout: 60000, // 60 second timeout for coding questions
      });

      const candidates = response.data?.candidates;
      if (candidates && candidates.length > 0) {
        const text = candidates[0]?.content?.parts?.[0]?.text;
        if (text) {
          console.log(`✅ Success with Gemini model: ${model}`);
          return text;
        }
      }
    } catch (error) {
      lastError = error;
      const status = error.response?.status;
      const msg = error.response?.data?.error?.message || error.message;
      console.warn(`Gemini model ${model} failed (${status}): ${msg}`);
      
      // Don't retry if it's a 401 (invalid key) - that won't change between models
      if (status === 401) {
        throw new Error(`Invalid Gemini API key. Please check your GEMINI_API_KEY.`);
      }
      // Continue to next model
      continue;
    }
  }

  // All models failed
  if (lastError?.response?.status === 403) {
    throw new Error(`Gemini API access denied (403). Your API key project may not have Gemini API enabled. Go to https://aistudio.google.com/apikey to create a new key.`);
  }
  if (lastError?.response?.status === 429) {
    throw new Error(`Gemini rate limit exceeded. Please try again later.`);
  }
  if (lastError?.code === 'ECONNABORTED') {
    throw new Error(`Gemini request timed out. The model took too long to respond.`);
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