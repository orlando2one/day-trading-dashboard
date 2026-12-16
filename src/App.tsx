import { useState } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { TradesProvider } from './context/TradesContext';
import { Dashboard } from './components/Dashboard';
import { ImportScreen } from './components/ImportScreen';

type Screen = 'dashboard' | 'import';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
    >
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

function AppShell() {
  const [screen, setScreen] = useState<Screen>('dashboard');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-6">
          <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100">Day Trading Dashboard</h1>
          <nav className="flex gap-1">
            <button
              onClick={() => setScreen('dashboard')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                screen === 'dashboard'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setScreen('import')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                screen === 'import'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Import
            </button>
          </nav>
        </div>
        <ThemeToggle />
      </header>

      <main>{screen === 'dashboard' ? <Dashboard /> : <ImportScreen />}</main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <TradesProvider>
        <AppShell />
      </TradesProvider>
    </ThemeProvider>
  );
}

export default App;
