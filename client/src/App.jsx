import { useCallback, useState } from 'react';
import AuthPage from './components/AuthPage.jsx';
import Dashboard from './components/Dashboard.jsx';

const STORAGE_KEY = 'sweety.auth';

function loadStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export default function App() {
  const [auth, setAuth] = useState(loadStoredAuth);

  const handleAuthenticated = useCallback((result) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    setAuth(result);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  }, []);

  const handleProfileUpdated = useCallback((user) => {
    setAuth((current) => {
      if (!current) return current;
      const next = { ...current, user: { ...current.user, ...user } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  if (!auth?.token) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  return <Dashboard auth={auth} onLogout={handleLogout} onProfileUpdated={handleProfileUpdated} />;
}
