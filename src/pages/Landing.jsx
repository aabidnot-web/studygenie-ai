import { useApp } from '../context/AppContext';
import {
  MessageSquare, Brain, BookOpen, FileText,
  CalendarDays, Sparkles, ArrowRight, Zap,
  GraduationCap, Star, ChevronRight
} from 'lucide-react';
import '../styles/landing.css';

const FEATURES = [
  {
    id: 'chat',
    icon: MessageSquare,
    title: 'AI Tutor',
    desc: 'Have natural conversations with an AI that adapts to your learning style. Ask any question, get step-by-step explanations.',
    color: 'primary',
    tag: 'Most Popular'
  },
  {
    id: 'quiz',
    icon: Brain,
    title: 'Quiz Engine',
    desc: 'Generate smart quizzes on any topic. Multiple difficulty levels, instant grading, and detailed explanations.',
    color: 'accent',
    tag: 'Adaptive'
  },
  {
    id: 'flashcards',
    icon: BookOpen,
    title: 'Flashcards',
    desc: 'Create AI-powered flashcard decks in seconds. Flip, study, and master key concepts efficiently.',
    color: 'info',
    tag: 'Smart'
  },
  {
    id: 'summarizer',
    icon: FileText,
    title: 'Summarizer',
    desc: 'Paste your notes or textbook content. Get structured, highlighted summaries with key takeaways.',
    color: 'warning',
    tag: 'Fast'
  },
  {
    id: 'planner',
    icon: CalendarDays,
    title: 'Study Planner',
    desc: 'AI creates personalized study schedules based on your subjects, goals, and available time.',
    color: 'success',
    tag: 'Personalized'
  },
];

const STATS_DISPLAY = [
  { label: 'AI Model', value: 'Gemini 3.1 Pro', icon: Sparkles },
  { label: 'Features', value: '6 Tools', icon: Zap },
  { label: 'Cost', value: 'Free', icon: Star },
];

export default function Landing() {
  const { setCurrentPage, apiKeySet } = useApp();

  const handleGetStarted = () => {
    setCurrentPage(apiKeySet ? 'chat' : 'setup');
  };

  return (
    <div className="landing">
      {/* Ambient background */}
      <div className="landing__ambient">
        <div className="landing__orb landing__orb--1" />
        <div className="landing__orb landing__orb--2" />
        <div className="landing__orb landing__orb--3" />
      </div>

      {/* Hero */}
      <section className="landing__hero">
        <div className="landing__hero-content">
          <div className="landing__badge badge badge-primary">
            <Sparkles size={12} />
            Powered by Google Gemini
          </div>

          <h1 className="landing__title">
            Study Smarter<span className="landing__title-dot">.</span>
            <br />
            <span className="gradient-text">Not Harder</span>
          </h1>

          <p className="landing__subtitle">
            Your AI-powered study companion that adapts to your learning style.
            Chat with a tutor, generate quizzes, create flashcards, and plan your studies — all in one place.
          </p>

          <div className="landing__actions">
            <button className="btn btn-primary btn-lg landing__cta" onClick={handleGetStarted}>
              <GraduationCap size={20} />
              Start Learning
              <ArrowRight size={18} />
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => setCurrentPage('dashboard')}
            >
              View Dashboard
            </button>
          </div>

          <div className="landing__stats-row">
            {STATS_DISPLAY.map(stat => (
              <div key={stat.label} className="landing__stat">
                <stat.icon size={16} className="landing__stat-icon" />
                <span className="landing__stat-value">{stat.value}</span>
                <span className="landing__stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative hero visual */}
        <div className="landing__hero-visual">
          <div className="landing__hero-card">
            <div className="landing__hero-card-header">
              <div className="landing__hero-card-dot" />
              <div className="landing__hero-card-dot" />
              <div className="landing__hero-card-dot" />
            </div>
            <div className="landing__hero-card-body">
              <div className="landing__chat-bubble landing__chat-bubble--user">
                Explain quantum entanglement simply
              </div>
              <div className="landing__chat-bubble landing__chat-bubble--ai">
                <Sparkles size={14} />
                Imagine two coins that are magically linked. When you flip one and it lands heads, the other instantly lands tails — no matter how far apart they are...
              </div>
              <div className="landing__typing">
                <span /><span /><span />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="landing__features">
        <div className="landing__section-header">
          <h2 className="landing__section-title">
            Everything you need to <span className="gradient-text">ace your studies</span>
          </h2>
          <p className="landing__section-desc">
            Six AI-powered tools designed to make learning efficient, engaging, and personalized.
          </p>
        </div>

        <div className="landing__features-grid stagger">
          {FEATURES.map(feat => (
            <button
              key={feat.id}
              className={`landing__feature-card landing__feature-card--${feat.color}`}
              onClick={() => setCurrentPage(apiKeySet ? feat.id : 'setup')}
            >
              <div className="landing__feature-icon-wrap">
                <feat.icon size={22} />
              </div>
              <div className="landing__feature-tag">{feat.tag}</div>
              <h3 className="landing__feature-title">{feat.title}</h3>
              <p className="landing__feature-desc">{feat.desc}</p>
              <div className="landing__feature-link">
                Try it <ChevronRight size={14} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Google Services */}
      <section className="landing__google">
        <div className="landing__google-card glass-card">
          <div className="landing__google-badge badge badge-accent">
            <Zap size={12} /> Google Integration
          </div>
          <h3 className="landing__google-title">
            Built on Google's Most Advanced AI
          </h3>
          <p className="landing__google-desc">
            StudyGenie harnesses the power of <strong>Google Gemini 3.1 Pro Preview</strong> for
            lightning-fast, contextually aware responses. Combined with <strong>Google Fonts</strong> for
            beautiful typography and a <strong>free API key</strong> from Google AI Studio,
            you get a premium learning experience at zero cost.
          </p>
          <div className="landing__google-features">
            <div className="landing__google-feat">
              <Sparkles size={16} />
              <span>Gemini 3.1 Pro AI</span>
            </div>
            <div className="landing__google-feat">
              <GraduationCap size={16} />
              <span>Contextual Learning</span>
            </div>
            <div className="landing__google-feat">
              <Zap size={16} />
              <span>Sub-second Responses</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        <p>Built with ❤️ using Google Gemini &middot; StudyGenie AI</p>
      </footer>
    </div>
  );
}
