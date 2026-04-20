/**
 * StudyGenie AI — Gemini API Service
 * Handles all communication with Google's Generative Language API
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const DEFAULT_MODEL = 'gemini-3.1-pro-preview';

/**
 * Get the API key — checks environment variable first, then localStorage
 */
export function getApiKey() {
  return import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('studygenie_api_key') || '';
}

/**
 * Save API key to localStorage
 */
export function setApiKey(key) {
  localStorage.setItem('studygenie_api_key', key);
}

/**
 * Remove API key from localStorage
 */
export function removeApiKey() {
  localStorage.removeItem('studygenie_api_key');
}

/**
 * Check if API key is configured
 */
export function hasApiKey() {
  return !!getApiKey();
}

/**
 * Validate an API key by making a small test request
 */
export async function validateApiKey(key) {
  try {
    const res = await fetch(
      `${GEMINI_API_BASE}/${DEFAULT_MODEL}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Say "ok" in one word.' }] }],
          generationConfig: { maxOutputTokens: 10 }
        })
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Send a message to Gemini and get a response
 * @param {string} prompt - The user's prompt
 * @param {string} systemInstruction - System instruction for the model
 * @param {Array} history - Conversation history [{role, parts}]
 * @param {object} config - Generation config overrides
 * @returns {Promise<string>} The model's response text
 */
export async function chat(prompt, systemInstruction = '', history = [], config = {}) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('API key not configured');

  const contents = [];

  // Add conversation history
  if (history.length > 0) {
    contents.push(...history);
  }

  // Add current user message
  contents.push({
    role: 'user',
    parts: [{ text: prompt }]
  });

  const body = {
    contents,
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 8192,
      ...config
    }
  };

  // Add system instruction if provided
  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const res = await fetch(
    `${GEMINI_API_BASE}/${DEFAULT_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error: ${res.status}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('No response generated. The model may have filtered the content.');
  }

  return text;
}

/**
 * Generate structured JSON output from Gemini
 * @param {string} prompt - The prompt requesting structured data
 * @param {string} systemInstruction - System instruction
 * @returns {Promise<object>} Parsed JSON object
 */
export async function generateJSON(prompt, systemInstruction = '') {
  const text = await chat(prompt, systemInstruction, [], {
    temperature: 0.6,
    responseMimeType: undefined
  });

  // Extract JSON from response (handles markdown code blocks)
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1].trim() : text.trim();

  try {
    return JSON.parse(jsonStr);
  } catch {
    // Try to find JSON object or array in the text
    const objMatch = jsonStr.match(/[\[{][\s\S]*[\]}]/);
    if (objMatch) {
      return JSON.parse(objMatch[0]);
    }
    throw new Error('Failed to parse structured response from AI');
  }
}

/**
 * System prompts for different features
 */
export const SYSTEM_PROMPTS = {
  tutor: `You are StudyGenie, an expert AI tutor powered by Google Gemini. Your role:

- You are patient, encouraging, and adapt to the student's level
- Use the Socratic method when appropriate — ask guiding questions
- Break down complex concepts into digestible parts
- Use analogies, examples, and visual descriptions
- Format responses with markdown: headers, bold, lists, code blocks
- If a student is struggling, simplify your explanation
- Celebrate correct understanding with brief positive reinforcement
- When explaining code, always explain WHY not just WHAT
- End long explanations with a brief summary
- Keep responses focused and not overly verbose
- NEVER refuse to help with academic topics`,

  quiz: `You are a quiz generator AI. Generate quiz questions in STRICT JSON format.

Rules:
- Generate exactly the number of questions requested
- Each question should test understanding, not just memorization  
- Include a mix of difficulty levels
- Provide clear, educational explanations for each answer
- Use the exact JSON format specified — no extra text outside JSON
- Questions should be factually accurate and well-researched`,

  flashcard: `You are a flashcard generation AI. Create study flashcards in STRICT JSON format.

Rules:
- Generate clear, concise term-definition pairs
- Terms should be key concepts, not full sentences
- Definitions should be complete but compact (1-3 sentences)
- Include helpful mnemonics or memory aids when possible
- Use the exact JSON format specified — no extra text outside JSON
- Cover the topic comprehensively at the requested level`,

  summarizer: `You are an expert note summarizer. Analyze the given text and produce a structured summary.

Rules:
- Identify key themes and main ideas
- Extract important facts, definitions, and formulas
- Create a hierarchical summary with clear sections
- Highlight terms worth remembering
- Keep the summary concise but complete
- Use markdown formatting: headers, bold, lists, blockquotes
- End with key takeaways`,

  planner: `You are an intelligent study planner AI. Create realistic, effective study plans.

Rules:
- Consider the student's available time and goals
- Include break times (Pomodoro-style: 25 min study, 5 min break)
- Balance different subjects/topics across the schedule
- Prioritize harder subjects during peak focus times
- Include review sessions for spaced repetition
- Be realistic about time estimates
- Output in the exact JSON format specified`
};
