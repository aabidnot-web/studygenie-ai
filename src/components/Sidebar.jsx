import { useApp } from '../context/AppContext';
import {
  MessageSquare, Brain, BookOpen, FileText,
  CalendarDays, LayoutDashboard, Settings, LogOut,
  Sparkles, X, ChevronLeft, Key
} from 'lucide-react';
import { removeApiKey } from '../services/gemini';
import '../styles/sidebar.css';

const NAV_ITEMS = [
  { id: 'chat', label: 'AI Tutor', icon: MessageSquare, desc: 'Ask anything' },
  { id: 'quiz', label: 'Quiz Engine', icon: Brain, desc: 'Test yourself' },
  { id: 'flashcards', label: 'Flashcards', icon: BookOpen, desc: 'Study cards' },
  { id: 'summarizer', label: 'Summarizer', icon: FileText, desc: 'Condense notes' },
  { id: 'planner', label: 'Study Plan', icon: CalendarDays, desc: 'Plan schedule' },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Your stats' },
];

export default function Sidebar() {
  const { currentPage, setCurrentPage, sidebarOpen, setSidebarOpen, setApiKeySet, stats } = useApp();

  const handleNav = (id) => {
    setCurrentPage(id);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    if (confirm('Remove your API key? You can add it again later.')) {
      removeApiKey();
      setApiKeySet(false);
      setCurrentPage('landing');
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        {/* Logo / Header */}
        <div className="sidebar__header">
          <button className="sidebar__logo" onClick={() => handleNav('landing')}>
            <div className="sidebar__logo-icon">
              <Sparkles size={20} />
            </div>
            <div className="sidebar__logo-text">
              <span className="sidebar__brand">StudyGenie</span>
              <span className="sidebar__tagline">AI Learning</span>
            </div>
          </button>
          <button
            className="sidebar__close btn btn-ghost btn-icon"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar__nav">
          <div className="sidebar__section-label">Tools</div>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`sidebar__item ${currentPage === item.id ? 'sidebar__item--active' : ''}`}
              onClick={() => handleNav(item.id)}
              aria-current={currentPage === item.id ? 'page' : undefined}
            >
              <item.icon size={18} className="sidebar__item-icon" />
              <div className="sidebar__item-content">
                <span className="sidebar__item-label">{item.label}</span>
                <span className="sidebar__item-desc">{item.desc}</span>
              </div>
              {currentPage === item.id && <div className="sidebar__item-indicator" />}
            </button>
          ))}
        </nav>

        {/* Streak Widget */}
        {stats.streak > 0 && (
          <div className="sidebar__streak">
            <div className="sidebar__streak-flame">🔥</div>
            <div>
              <div className="sidebar__streak-count">{stats.streak} day streak</div>
              <div className="sidebar__streak-msg">Keep it up!</div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="sidebar__footer">
          <button className="sidebar__footer-btn" onClick={handleLogout}>
            <Key size={16} />
            <span>API Key</span>
          </button>
        </div>
      </aside>
    </>
  );
}
