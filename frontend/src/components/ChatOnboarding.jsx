import { useState } from 'react';
import './ChatOnboarding.css';

const API_URL = 'http://localhost:3001/api/ai/breakdown';

const RARITY_CLASS = {
  Common: 'chat-onboarding__pill--common',
  Rare: 'chat-onboarding__pill--rare',
  Epic: 'chat-onboarding__pill--epic',
};

export default function ChatOnboarding({
  onNextStep,
  gardenData,
  archiveAndClearPlan,
}) {
  const [goal, setGoal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [plan, setPlan] = useState(() => {
    if (!gardenData) return null;
    const { goal: _goal, ...rest } = gardenData;
    return rest;
  });
  const [submittedGoal, setSubmittedGoal] = useState(
    () => gardenData?.goal ?? ''
  );

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmedGoal = goal.trim();
    if (!trimmedGoal || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: trimmedGoal }),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        throw new Error('El servidor devolvió una respuesta no válida');
      }

      if (!response.ok) {
        throw new Error(
          payload?.error || `Error ${response.status}: no se pudo generar el plan`
        );
      }

      if (!payload?.data) {
        throw new Error('La respuesta del servidor no incluye el plan esperado');
      }

      setPlan(payload.data);
      setSubmittedGoal(trimmedGoal);
    } catch (err) {
      const message =
        err instanceof TypeError
          ? 'No se pudo conectar con el servidor. ¿Está el backend en marcha?'
          : err.message || 'Ocurrió un error inesperado';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    archiveAndClearPlan?.();
    setPlan(null);
    setSubmittedGoal('');
    setError(null);
    setGoal('');
  }

  return (
    <div className="chat-onboarding">
      <header className="chat-onboarding__header">
        <span className="chat-onboarding__avatar" aria-hidden="true">
          🌿
        </span>
        <div>
          <h2>Hola, soy tu Jardinero IA</h2>
          <p>
            Cuéntame tu meta y cultivaré un plan de acción con submetas, tareas
            diarias y una planta recompensa.
          </p>
        </div>
      </header>

      {isLoading && (
        <div className="chat-onboarding__loading" role="status" aria-live="polite">
          <div className="chat-onboarding__spinner" aria-hidden="true" />
          <p>El Asistente está cultivando tu plan de acción...</p>
        </div>
      )}

      {!isLoading && !plan && (
        <form className="chat-onboarding__form" onSubmit={handleSubmit}>
          <label className="chat-onboarding__label" htmlFor="goal-input">
            ¿Cuál es tu meta principal para los próximos 3 meses?
          </label>
          <textarea
            id="goal-input"
            className="chat-onboarding__textarea"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Ej: Aprender React y construir mi primer proyecto full-stack..."
            rows={4}
            disabled={isLoading}
            required
          />
          <button
            type="submit"
            className="chat-onboarding__submit"
            disabled={isLoading || !goal.trim()}
          >
            Cultivar mi plan
          </button>
        </form>
      )}

      {error && (
        <p className="chat-onboarding__error" role="alert">
          {error}
        </p>
      )}

      {!isLoading && plan && (
        <div className="chat-onboarding__result">
          <div className="chat-onboarding__goal">
            <span>Tu meta</span>
            {submittedGoal}
          </div>

          <section className="chat-onboarding__section" aria-labelledby="subgoals-title">
            <h3 id="subgoals-title" className="chat-onboarding__section-title">
              Submetas
            </h3>
            <ol className="chat-onboarding__list">
              {plan.subgoals.map((subgoal, index) => (
                <li key={`subgoal-${index}`}>
                  <span className="chat-onboarding__list-index">{index + 1}</span>
                  {subgoal}
                </li>
              ))}
            </ol>
          </section>

          <section className="chat-onboarding__section" aria-labelledby="tasks-title">
            <h3 id="tasks-title" className="chat-onboarding__section-title">
              Tareas diarias
            </h3>
            <ol className="chat-onboarding__list">
              {plan.dailyTasks.map((task, index) => (
                <li key={`task-${index}`}>
                  <span className="chat-onboarding__list-index">{index + 1}</span>
                  {task}
                </li>
              ))}
            </ol>
          </section>

          <section
            className="chat-onboarding__reward"
            aria-labelledby="reward-title"
          >
            <p id="reward-title" className="chat-onboarding__reward-badge">
              ¡Recompensa desbloqueada por planificar!
            </p>
            <div className="chat-onboarding__reward-body">
              <div>
                <p className="chat-onboarding__reward-name">
                  {plan.rewardPlant.name}
                </p>
                <div className="chat-onboarding__reward-meta">
                  <span
                    className={`chat-onboarding__pill ${
                      RARITY_CLASS[plan.rewardPlant.rarity] || ''
                    }`}
                  >
                    {plan.rewardPlant.rarity}
                  </span>
                </div>
              </div>
              <div className="chat-onboarding__reward-points">
                <strong>+{plan.rewardPlant.points}</strong>
                <span>puntos</span>
              </div>
            </div>
          </section>

          <button
            type="button"
            className="chat-onboarding__reset"
            onClick={handleReset}
          >
            Plantear otra meta
          </button>

          {typeof onNextStep === 'function' && (
            <button
              type="button"
              className="chat-onboarding__next"
              onClick={() =>
                onNextStep({
                  ...plan,
                  goal: submittedGoal,
                })
              }
            >
              Siguiente →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
