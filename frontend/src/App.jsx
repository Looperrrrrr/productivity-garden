import { useState } from 'react';
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import ChatOnboarding from './components/ChatOnboarding';
import TaskManager from './components/TaskManager';
import GardenDashboard from './components/GardenDashboard';
import Sidebar from './components/Sidebar';
import './App.css';

export default function App() {
  const [gardenData, setGardenData] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleNextStep(plan) {
    setGardenData(plan);
    navigate('/garden');
  }

  function archiveAndClearPlan() {
    setSavedPlans((prev) => (gardenData ? [...prev, gardenData] : prev));
    setGardenData(null);
  }

  function loadSavedPlan(plan) {
    setGardenData(plan);
    setIsSidebarOpen(false);
    navigate('/');
  }

  return (
    <>
      <button
        type="button"
        className="app__metas-toggle"
        onClick={() => setIsSidebarOpen(true)}
      >
        ☰ Mis Metas
      </button>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        savedPlans={savedPlans}
        onLoadPlan={loadSavedPlan}
      />

      <main
        className={`app${location.pathname === '/garden' ? ' app--garden' : ''}`}
      >
        <Routes>
          <Route
            path="/"
            element={
              <>
                <ChatOnboarding
                  key={
                    gardenData
                      ? `${gardenData.goal}::${gardenData.rewardPlant?.name ?? ''}`
                      : 'empty-form'
                  }
                  onNextStep={handleNextStep}
                  gardenData={gardenData}
                  archiveAndClearPlan={archiveAndClearPlan}
                />
                <Link to="/manual" className="app__nav-link">
                  ¿Prefieres añadir tareas manualmente?
                </Link>
              </>
            }
          />

          <Route
            path="/garden"
            element={
              gardenData ? (
                <>
                  <Link to="/" className="app__nav-link app__nav-link--back">
                    ← Volver al Jardinero IA
                  </Link>
                  <GardenDashboard gardenData={gardenData} />
                </>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/manual"
            element={
              <>
                <Link to="/" className="app__nav-link app__nav-link--back">
                  ← Volver al Jardinero IA
                </Link>
                <TaskManager />
              </>
            }
          />
        </Routes>
      </main>
    </>
  );
}
