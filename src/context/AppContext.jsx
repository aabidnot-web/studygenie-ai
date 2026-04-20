import { createContext, useContext, useState, useEffect } from 'react';
import { hasApiKey, getApiKey } from '../services/gemini';
import { getStats } from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [apiKeySet, setApiKeySet] = useState(() => hasApiKey());
  const [currentPage, setCurrentPage] = useState('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(getStats());

  // Refresh stats periodically
  const refreshStats = () => setStats(getStats());

  useEffect(() => {
    setApiKeySet(hasApiKey());
  }, []);

  const value = {
    apiKeySet,
    setApiKeySet,
    currentPage,
    setCurrentPage,
    sidebarOpen,
    setSidebarOpen,
    stats,
    refreshStats
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
