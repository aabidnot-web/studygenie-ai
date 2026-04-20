/**
 * StudyGenie AI — Local Storage Utilities
 * Persistent data management for user progress and settings
 */

const STORAGE_PREFIX = 'studygenie_';

/**
 * Get a value from localStorage with JSON parsing
 */
export function getStore(key, fallback = null) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Set a value in localStorage with JSON stringification
 */
export function setStore(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage write failed:', e);
  }
}

/**
 * Remove a key from localStorage
 */
export function removeStore(key) {
  localStorage.removeItem(STORAGE_PREFIX + key);
}

/**
 * Track user activity stats
 */
export function trackActivity(type) {
  const stats = getStore('stats', {
    totalChats: 0,
    totalQuizzes: 0,
    totalFlashcards: 0,
    totalSummaries: 0,
    totalPlans: 0,
    quizScores: [],
    streak: 0,
    lastActive: null,
    joinedDate: null,
    topicsStudied: []
  });

  // Update counts
  if (type === 'chat') stats.totalChats++;
  if (type === 'quiz') stats.totalQuizzes++;
  if (type === 'flashcard') stats.totalFlashcards++;
  if (type === 'summary') stats.totalSummaries++;
  if (type === 'plan') stats.totalPlans++;

  // Update streak
  const today = new Date().toDateString();
  const lastActive = stats.lastActive;

  if (!lastActive) {
    stats.streak = 1;
    stats.joinedDate = today;
  } else if (lastActive !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastActive === yesterday.toDateString()) {
      stats.streak++;
    } else if (lastActive !== today) {
      stats.streak = 1;
    }
  }

  stats.lastActive = today;
  setStore('stats', stats);
  return stats;
}

/**
 * Record a quiz score
 */
export function recordQuizScore(topic, score, total, difficulty) {
  const stats = getStore('stats', { quizScores: [] });
  stats.quizScores = stats.quizScores || [];
  stats.quizScores.push({
    topic,
    score,
    total,
    difficulty,
    date: new Date().toISOString(),
    percentage: Math.round((score / total) * 100)
  });

  // Keep only last 50 scores
  if (stats.quizScores.length > 50) {
    stats.quizScores = stats.quizScores.slice(-50);
  }

  setStore('stats', stats);
}

/**
 * Add a topic to studied topics
 */
export function addTopic(topic) {
  const stats = getStore('stats', { topicsStudied: [] });
  stats.topicsStudied = stats.topicsStudied || [];

  const normalized = topic.trim().toLowerCase();
  if (!stats.topicsStudied.includes(normalized)) {
    stats.topicsStudied.push(normalized);
    // Keep only last 100 topics
    if (stats.topicsStudied.length > 100) {
      stats.topicsStudied = stats.topicsStudied.slice(-100);
    }
  }

  setStore('stats', stats);
}

/**
 * Get user statistics
 */
export function getStats() {
  return getStore('stats', {
    totalChats: 0,
    totalQuizzes: 0,
    totalFlashcards: 0,
    totalSummaries: 0,
    totalPlans: 0,
    quizScores: [],
    streak: 0,
    lastActive: null,
    joinedDate: null,
    topicsStudied: []
  });
}

/**
 * Save chat history
 */
export function saveChatHistory(messages) {
  setStore('chat_history', messages);
}

/**
 * Get chat history
 */
export function getChatHistory() {
  return getStore('chat_history', []);
}

/**
 * Save flashcard decks
 */
export function saveFlashcardDeck(deck) {
  const decks = getStore('flashcard_decks', []);
  decks.push({ ...deck, id: Date.now(), createdAt: new Date().toISOString() });
  // Keep only last 20 decks
  if (decks.length > 20) decks.shift();
  setStore('flashcard_decks', decks);
}

/**
 * Get flashcard decks
 */
export function getFlashcardDecks() {
  return getStore('flashcard_decks', []);
}

/**
 * Delete a flashcard deck
 */
export function deleteFlashcardDeck(id) {
  const decks = getStore('flashcard_decks', []);
  setStore('flashcard_decks', decks.filter(d => d.id !== id));
}
