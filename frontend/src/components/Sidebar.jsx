import './Sidebar.css';

export default function Sidebar({ isOpen, onClose, savedPlans, onLoadPlan }) {
  return (
    <>
      <div
        className={`sidebar-backdrop${isOpen ? ' sidebar-backdrop--visible' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        className={`sidebar${isOpen ? ' sidebar--open' : ''}`}
        aria-hidden={!isOpen}
        aria-label="Historial de metas"
      >
        <header className="sidebar__header">
          <h2 className="sidebar__title">Mis Metas</h2>
          <button
            type="button"
            className="sidebar__close"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            ✖
          </button>
        </header>

        {savedPlans.length === 0 ? (
          <p className="sidebar__empty">
            Aún no hay metas guardadas. Al plantear otra meta, la anterior
            aparecerá aquí.
          </p>
        ) : (
          <ul className="sidebar__list">
            {savedPlans.map((plan, index) => (
              <li key={`saved-plan-${index}`}>
                <button
                  type="button"
                  className="sidebar__plan"
                  onClick={() => onLoadPlan(plan)}
                >
                  <span className="sidebar__plan-label">Meta</span>
                  <span className="sidebar__plan-title">
                    {plan.goal || 'Meta sin título'}
                  </span>
                  {plan.rewardPlant?.name && (
                    <span className="sidebar__plan-meta">
                      🌱 {plan.rewardPlant.name}
                      {plan.rewardPlant.rarity
                        ? ` · ${plan.rewardPlant.rarity}`
                        : ''}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
