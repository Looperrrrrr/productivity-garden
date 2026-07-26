import { useState, useCallback } from 'react';
import './TaskManager.css';

const SEEDS_PER_TASK = 10;

let nextId = 1;

export default function TaskManager() {
  const [inputValue, setInputValue] = useState('');
  const [tasks, setTasks] = useState([]);
  const [seeds, setSeeds] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [floatingPoints, setFloatingPoints] = useState(null);

  const addTask = useCallback(
    (e) => {
      e.preventDefault();
      const title = inputValue.trim();
      if (!title) return;

      setTasks((prev) => [
        ...prev,
        { id: nextId++, title, completed: false },
      ]);
      setInputValue('');
    },
    [inputValue]
  );

  const completeTask = useCallback(async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.completed) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t))
    );

    setSeeds((prev) => prev + SEEDS_PER_TASK);
    setIsAnimating(true);
    setFloatingPoints({ id: Date.now(), amount: SEEDS_PER_TASK });

    setTimeout(() => setIsAnimating(false), 600);
    setTimeout(() => setFloatingPoints(null), 1200);

    try {
      await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          title: task.title,
          seedsEarned: SEEDS_PER_TASK,
        }),
      });
    } catch (err) {
      console.warn('Backend no disponible, tarea guardada solo en cliente:', err);
    }
  }, [tasks]);

  const pendingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <div className="task-manager">
      <header className="task-manager__header">
        <div className="task-manager__brand">
          <span className="task-manager__logo" aria-hidden="true">
            🪴
          </span>
          <div>
            <h1>Productivity Garden</h1>
            <p>Planta semillas completando tus tareas</p>
          </div>
        </div>

        <div
          className={`seeds-counter ${isAnimating ? 'seeds-counter--pulse' : ''}`}
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="seeds-counter__icon" aria-hidden="true">
            🌱
          </span>
          <div className="seeds-counter__info">
            <span className="seeds-counter__label">Semillas</span>
            <span className="seeds-counter__value">{seeds}</span>
          </div>
          {floatingPoints && (
            <span
              key={floatingPoints.id}
              className="seeds-counter__float"
              aria-hidden="true"
            >
              +{floatingPoints.amount}
            </span>
          )}
        </div>
      </header>

      <form className="task-form" onSubmit={addTask}>
        <input
          type="text"
          className="task-form__input"
          placeholder="Escribe una nueva tarea..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          aria-label="Nueva tarea"
        />
        <button type="submit" className="task-form__submit">
          Añadir
        </button>
      </form>

      <section className="task-list-section">
        <h2 className="task-list-section__title">
          Pendientes
          <span className="task-list-section__count">{pendingTasks.length}</span>
        </h2>

        {pendingTasks.length === 0 ? (
          <p className="task-list-section__empty">
            No hay tareas pendientes. ¡Planta una semilla!
          </p>
        ) : (
          <ul className="task-list">
            {pendingTasks.map((task) => (
              <li key={task.id} className="task-item">
                <span className="task-item__title">{task.title}</span>
                <button
                  type="button"
                  className="task-item__complete"
                  onClick={() => completeTask(task.id)}
                >
                  Completada
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {completedTasks.length > 0 && (
        <section className="task-list-section task-list-section--completed">
          <h2 className="task-list-section__title">
            Completadas
            <span className="task-list-section__count">
              {completedTasks.length}
            </span>
          </h2>
          <ul className="task-list">
            {completedTasks.map((task) => (
              <li key={task.id} className="task-item task-item--done">
                <span className="task-item__title">{task.title}</span>
                <span className="task-item__badge">✓ Hecha</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
