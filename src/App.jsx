import { useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import ApiKeyModal from './components/ApiKeyModal';
import Landing from './pages/Landing';
import ChatTutor from './pages/ChatTutor';
import QuizEngine from './pages/QuizEngine';
import FlashCards from './pages/FlashCards';
import Summarizer from './pages/Summarizer';
import StudyPlanner from './pages/StudyPlanner';
import Dashboard from './pages/Dashboard';
import './styles/app.css';

const PAGES = {
  landing: Landing,
  chat: ChatTutor,
  quiz: QuizEngine,
  flashcards: FlashCards,
  summarizer: Summarizer,
  planner: StudyPlanner,
  dashboard: Dashboard,
};

export default function App() {
  const { currentPage, apiKeySet, setCurrentPage } = useApp();

  // Show API key setup
  if (currentPage === 'setup' || (!apiKeySet && currentPage !== 'landing')) {
    return (
      <ApiKeyModal
        onComplete={() => setCurrentPage('chat')}
      />
    );
  }

  // Landing page = no sidebar layout
  if (currentPage === 'landing') {
    return <Landing />;
  }

  // App layout with sidebar
  const PageComponent = PAGES[currentPage] || Landing;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <PageComponent />
      </main>
    </div>
  );
}
