import { useState } from 'react';
import { generateJSON, SYSTEM_PROMPTS } from '../services/gemini';
import { trackActivity, addTopic, saveFlashcardDeck, getFlashcardDecks, deleteFlashcardDeck } from '../utils/storage';
import { useApp } from '../context/AppContext';
import {
  BookOpen, Loader2, Sparkles, ChevronLeft, ChevronRight,
  Plus, Menu, Trash2, RotateCcw, Layers
} from 'lucide-react';
import '../styles/flashcards.css';

export default function FlashCards() {
  const { refreshStats, setSidebarOpen } = useApp();
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Deck state
  const [cards, setCards] = useState([]);
  const [deckTitle, setDeckTitle] = useState('');
  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [savedDecks, setSavedDecks] = useState(() => getFlashcardDecks());

  const generateCards = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');

    const prompt = `Create ${count} flashcards about "${topic}".

Return ONLY a JSON object in this exact format:
{
  "title": "Descriptive deck title",
  "cards": [
    {
      "term": "Key term or concept",
      "definition": "Clear, concise definition (1-3 sentences)",
      "hint": "Optional memory aid or mnemonic"
    }
  ]
}`;

    try {
      const data = await generateJSON(prompt, SYSTEM_PROMPTS.flashcard);
      if (data.cards?.length > 0) {
        setCards(data.cards);
        setDeckTitle(data.title || topic);
        setCurrentCard(0);
        setFlipped(false);
        trackActivity('flashcard');
        addTopic(topic);
        refreshStats();
      } else {
        setError('Failed to generate flashcards. Try again.');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleSaveDeck = () => {
    saveFlashcardDeck({ title: deckTitle, topic, cards });
    setSavedDecks(getFlashcardDecks());
  };

  const handleDeleteDeck = (id) => {
    deleteFlashcardDeck(id);
    setSavedDecks(getFlashcardDecks());
  };

  const loadDeck = (deck) => {
    setCards(deck.cards);
    setDeckTitle(deck.title);
    setCurrentCard(0);
    setFlipped(false);
    setShowSaved(false);
  };

  const nextCard = () => {
    setFlipped(false);
    setTimeout(() => setCurrentCard(c => Math.min(c + 1, cards.length - 1)), 150);
  };

  const prevCard = () => {
    setFlipped(false);
    setTimeout(() => setCurrentCard(c => Math.max(c - 1, 0)), 150);
  };

  const resetDeck = () => {
    setCards([]);
    setDeckTitle('');
    setCurrentCard(0);
    setFlipped(false);
  };

  // Active flashcard view
  if (cards.length > 0) {
    const card = cards[currentCard];
    return (
      <div className="fc">
        <div className="fc__header">
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <h1 className="fc__header-title"><BookOpen size={18} /> {deckTitle}</h1>
          <div className="fc__header-actions">
            <button className="btn btn-ghost btn-sm" onClick={handleSaveDeck}>Save Deck</button>
            <button className="btn btn-ghost btn-icon" onClick={resetDeck} title="New deck">
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        <div className="fc__progress">
          <span>{currentCard + 1} / {cards.length}</span>
          <div className="fc__progress-bar">
            <div className="fc__progress-fill" style={{ width: `${((currentCard + 1) / cards.length) * 100}%` }} />
          </div>
        </div>

        <div className="fc__stage">
          <button className="fc__nav fc__nav--prev" onClick={prevCard} disabled={currentCard === 0}>
            <ChevronLeft size={24} />
          </button>

          <div
            className={`fc__card ${flipped ? 'fc__card--flipped' : ''}`}
            onClick={() => setFlipped(!flipped)}
            role="button"
            tabIndex={0}
            onKeyDown={e => e.key === ' ' && setFlipped(!flipped)}
            aria-label={flipped ? 'Show term' : 'Show definition'}
          >
            <div className="fc__card-inner">
              <div className="fc__card-front">
                <div className="fc__card-label">Term</div>
                <h2 className="fc__card-term">{card.term}</h2>
                <p className="fc__card-hint">Click to flip</p>
              </div>
              <div className="fc__card-back">
                <div className="fc__card-label">Definition</div>
                <p className="fc__card-def">{card.definition}</p>
                {card.hint && (
                  <p className="fc__card-mnemonic">
                    💡 {card.hint}
                  </p>
                )}
              </div>
            </div>
          </div>

          <button className="fc__nav fc__nav--next" onClick={nextCard} disabled={currentCard === cards.length - 1}>
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Card dots */}
        <div className="fc__dots">
          {cards.map((_, i) => (
            <button
              key={i}
              className={`fc__dot ${i === currentCard ? 'fc__dot--active' : ''}`}
              onClick={() => { setFlipped(false); setCurrentCard(i); }}
            />
          ))}
        </div>
      </div>
    );
  }

  // Setup / Saved decks view
  return (
    <div className="fc">
      <div className="fc__header">
        <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <h1 className="fc__header-title"><BookOpen size={18} /> Flashcards</h1>
        <div />
      </div>

      {showSaved ? (
        <div className="fc__saved animate-fade-in-up">
          <button className="btn btn-ghost btn-sm" onClick={() => setShowSaved(false)}>
            <ChevronLeft size={14} /> Back
          </button>
          <h2 className="fc__saved-title">Saved Decks</h2>
          {savedDecks.length === 0 ? (
            <p className="fc__saved-empty">No saved decks yet. Create and save your first deck!</p>
          ) : (
            <div className="fc__saved-list">
              {savedDecks.map(deck => (
                <div key={deck.id} className="fc__saved-item glass-card">
                  <div className="fc__saved-info" onClick={() => loadDeck(deck)}>
                    <h3>{deck.title}</h3>
                    <p>{deck.cards.length} cards · {new Date(deck.createdAt).toLocaleDateString()}</p>
                  </div>
                  <button className="btn btn-ghost btn-icon" onClick={() => handleDeleteDeck(deck.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="fc__setup animate-fade-in-up">
          <div className="fc__setup-icon">
            <Layers size={48} />
          </div>
          <h2 className="fc__setup-title">Create AI Flashcards</h2>
          <p className="fc__setup-desc">
            Enter a topic and our AI will generate study flashcards with terms, definitions, and memory aids.
          </p>

          <div className="fc__form">
            <label className="fc__label">
              Topic
              <input
                className="input"
                placeholder="e.g., Organic Chemistry, JavaScript ES6, WW2 Events..."
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && generateCards()}
              />
            </label>

            <label className="fc__label">
              Number of Cards
              <div className="quiz__toggle-group">
                {[5, 10, 15, 20].map(n => (
                  <button
                    key={n}
                    className={`quiz__toggle ${count === n ? 'quiz__toggle--active' : ''}`}
                    onClick={() => setCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </label>

            {error && <p className="quiz__error">{error}</p>}

            <button
              className="btn btn-primary btn-lg fc__generate"
              onClick={generateCards}
              disabled={!topic.trim() || loading}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {loading ? 'Generating...' : 'Generate Flashcards'}
            </button>

            {savedDecks.length > 0 && (
              <button className="btn btn-secondary" onClick={() => setShowSaved(true)}>
                <BookOpen size={16} /> View Saved Decks ({savedDecks.length})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
