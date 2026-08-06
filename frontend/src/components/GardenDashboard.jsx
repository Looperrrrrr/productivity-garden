import { useState } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import './GardenDashboard.css';

function DraggableTask({ task, isPlanted }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      disabled: isPlanted,
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.9 : undefined,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`garden-dashboard__card garden-dashboard__card--draggable${
        isPlanted ? ' garden-dashboard__card--planted' : ''
      }${isDragging ? ' garden-dashboard__card--dragging' : ''}`}
      {...listeners}
      {...attributes}
    >
      <span className="garden-dashboard__card-index" aria-hidden="true">
        🌱
      </span>
      <span>{task.title}</span>
    </li>
  );
}

function DroppableGarden({ plantedSeeds }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'garden-zone' });

  return (
    <section
      ref={setNodeRef}
      className={`garden-dashboard__plot${
        isOver ? ' garden-dashboard__plot--over' : ''
      }`}
      aria-label="Jardín"
    >
      <header className="garden-dashboard__plot-header">
        <h3>Tu jardín</h3>
        <span>
          {plantedSeeds.length} semilla{plantedSeeds.length === 1 ? '' : 's'}
        </span>
      </header>

      {plantedSeeds.length === 0 ? (
        <p className="garden-dashboard__plot-empty">
          Suelta aquí tus tareas diarias para empezar a cultivar
        </p>
      ) : (
        <ul className="garden-dashboard__seeds">
          {plantedSeeds.map((seed) => (
            <li key={seed.id} className="garden-dashboard__seed">
              <span className="garden-dashboard__seed-icon" aria-hidden="true">
                🌱
              </span>
              <span className="garden-dashboard__seed-name">{seed.title}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function GardenDashboard({ gardenData }) {
  const [plantedSeeds, setPlantedSeeds] = useState([]);

  const goal = gardenData?.goal ?? 'Tu meta';
  const subgoals = gardenData?.subgoals ?? [];
  const dailyTasks = (gardenData?.dailyTasks ?? []).map((title, index) => ({
    id: `task-${index}`,
    title,
  }));

  function handleDragEnd(event) {
    const { active, over } = event;

    if (over && over.id === 'garden-zone') {
      const task = dailyTasks.find((item) => item.id === active.id);
      if (!task) return;

      setPlantedSeeds((prev) => {
        if (prev.some((seed) => seed.id === task.id)) return prev;
        return [...prev, task];
      });
    }
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="garden-dashboard">
        <aside className="garden-dashboard__sidebar">
          <header className="garden-dashboard__meta">
            <span className="garden-dashboard__meta-label">Meta</span>
            <h2 className="garden-dashboard__meta-title">{goal}</h2>
          </header>

          <section
            className="garden-dashboard__section"
            aria-labelledby="garden-subgoals"
          >
            <h3 id="garden-subgoals" className="garden-dashboard__section-title">
              Submetas
            </h3>
            <ul className="garden-dashboard__list">
              {subgoals.map((subgoal, index) => (
                <li key={`subgoal-${index}`} className="garden-dashboard__card">
                  <span className="garden-dashboard__card-index">{index + 1}</span>
                  <span>{subgoal}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="garden-dashboard__section"
            aria-labelledby="garden-tasks"
          >
            <h3 id="garden-tasks" className="garden-dashboard__section-title">
              Tareas diarias
            </h3>
            <p className="garden-dashboard__hint">
              Arrastra una tarea al jardín para plantar su semilla
            </p>
            <ul className="garden-dashboard__list">
              {dailyTasks.map((task) => (
                <DraggableTask
                  key={task.id}
                  task={task}
                  isPlanted={plantedSeeds.some((seed) => seed.id === task.id)}
                />
              ))}
            </ul>
          </section>
        </aside>

        <DroppableGarden plantedSeeds={plantedSeeds} />
      </div>
    </DndContext>
  );
}
