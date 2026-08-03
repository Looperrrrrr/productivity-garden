import { useState } from 'react';
import ChatOnboarding from './components/ChatOnboarding';
import TaskManager from './components/TaskManager';
import './App.css';

export default function App() {
  const [currentView, setCurrentView] = useState('ai');

  return (
    <main className="app">
      {currentView === 'ai' && (
        <>
          <ChatOnboarding />
          <button
            type="button"
            className="app__nav-link"
            onClick={() => setCurrentView('manual')}
          >
            ¿Prefieres añadir tareas manualmente?
          </button>
        </>
      )}

      {currentView === 'manual' && (
        <>
          <button
            type="button"
            className="app__nav-link app__nav-link--back"
            onClick={() => setCurrentView('ai')}
          >
            ← Volver al Jardinero IA
          </button>
          <TaskManager />
        </>
      )}
    </main>
  );
}
