import { useApp } from '../context/AppContext';
import { getStats } from '../utils/storage';
import {
  LayoutDashboard, MessageSquare, Brain, BookOpen, FileText,
  CalendarDays, Trophy, Flame, TrendingUp, Target,
  Menu, ChevronRight
} from 'lucide-react';
import '../styles/dashboard.css';

export default function Dashboard() {
  const { setCurrentPage, setSidebarOpen } = useApp();
  const stats = getStats();

  const totalActivities = stats.totalChats + stats.totalQuizzes + stats.totalFlashcards + stats.totalSummaries + stats.totalPlans;

  const avgScore = stats.quizScores?.length > 0
    ? Math.round(stats.quizScores.reduce((a, s) => a + s.percentage, 0) / stats.quizScores.length)
    : 0;

  const recentScores = (stats.quizScores || []).slice(-5).reverse();

  const activityCards = [
    { label: 'Chat Sessions', value: stats.totalChats, icon: MessageSquare, color: 'primary', page: 'chat' },
    { label: 'Quizzes Taken', value: stats.totalQuizzes, icon: Brain, color: 'accent', page: 'quiz' },
    { label: 'Flashcard Decks', value: stats.totalFlashcards, icon: BookOpen, color: 'info', page: 'flashcards' },
    { label: 'Summaries Made', value: stats.totalSummaries, icon: FileText, color: 'warning', page: 'summarizer' },
    { label: 'Study Plans', value: stats.totalPlans, icon: CalendarDays, color: 'success', page: 'planner' },
  ];

  return (
    <div className="dash">
      <div className="dash__header">
        <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <h1 className="dash__header-title"><LayoutDashboard size={18} /> Dashboard</h1>
        <div />
      </div>

      <div className="dash__content animate-fade-in-up">
        {/* Hero Stats */}
        <div className="dash__hero-stats">
          <div className="dash__stat-card dash__stat-card--streak glass-card">
            <Flame size={28} className="dash__stat-icon dash__stat-icon--streak" />
            <div className="dash__stat-value">{stats.streak || 0}</div>
            <div className="dash__stat-label">Day Streak</div>
          </div>
          <div className="dash__stat-card glass-card">
            <Target size={28} className="dash__stat-icon dash__stat-icon--score" />
            <div className="dash__stat-value">{avgScore}%</div>
            <div className="dash__stat-label">Avg Quiz Score</div>
          </div>
          <div className="dash__stat-card glass-card">
            <TrendingUp size={28} className="dash__stat-icon dash__stat-icon--activity" />
            <div className="dash__stat-value">{totalActivities}</div>
            <div className="dash__stat-label">Total Activities</div>
          </div>
          <div className="dash__stat-card glass-card">
            <Trophy size={28} className="dash__stat-icon dash__stat-icon--topics" />
            <div className="dash__stat-value">{stats.topicsStudied?.length || 0}</div>
            <div className="dash__stat-label">Topics Studied</div>
          </div>
        </div>

        {/* Activity Grid */}
        <div className="dash__section">
          <h2 className="dash__section-title">Activity Overview</h2>
          <div className="dash__activity-grid stagger">
            {activityCards.map(card => (
              <button
                key={card.label}
                className={`dash__activity-card dash__activity-card--${card.color} glass-card`}
                onClick={() => setCurrentPage(card.page)}
              >
                <card.icon size={20} />
                <div className="dash__activity-value">{card.value}</div>
                <div className="dash__activity-label">{card.label}</div>
                <ChevronRight size={14} className="dash__activity-arrow" />
              </button>
            ))}
          </div>
        </div>

        {/* Recent Quiz Scores */}
        {recentScores.length > 0 && (
          <div className="dash__section">
            <h2 className="dash__section-title">Recent Quiz Scores</h2>
            <div className="dash__scores">
              {recentScores.map((score, i) => (
                <div key={i} className="dash__score glass-card">
                  <div className="dash__score-info">
                    <span className="dash__score-topic">{score.topic}</span>
                    <span className="dash__score-meta">
                      {score.difficulty} · {new Date(score.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="dash__score-bar-wrap">
                    <div className="dash__score-bar">
                      <div
                        className={`dash__score-fill ${score.percentage >= 70 ? 'dash__score-fill--good' : score.percentage >= 50 ? 'dash__score-fill--ok' : 'dash__score-fill--low'}`}
                        style={{ width: `${score.percentage}%` }}
                      />
                    </div>
                    <span className="dash__score-pct">{score.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Topics Cloud */}
        {stats.topicsStudied?.length > 0 && (
          <div className="dash__section">
            <h2 className="dash__section-title">Topics Studied</h2>
            <div className="dash__topics">
              {stats.topicsStudied.slice(-15).map((topic, i) => (
                <span key={i} className="dash__topic badge badge-primary">{topic}</span>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {totalActivities === 0 && (
          <div className="dash__empty">
            <TrendingUp size={48} />
            <h3>No activity yet</h3>
            <p>Start using StudyGenie tools to see your progress here.</p>
            <button className="btn btn-primary" onClick={() => setCurrentPage('chat')}>
              <MessageSquare size={16} /> Start Chatting
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
