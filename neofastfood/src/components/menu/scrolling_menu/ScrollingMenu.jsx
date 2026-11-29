import './ScrollingMenu.css';

/**
 * ScrollingMenu
 * Props:
 *   categories  – array of { id, label } objects
 *   active      – currently active category id
 *   onSelect    – (id) => void
 */
export default function ScrollingMenu({ categories, active, onSelect }) {
  return (
    <nav className="scrolling-menu" aria-label="Catégories">
      <div className="scrolling-menu__track" role="tablist">
        {categories.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={cat.id === active}
            className={
              'scrolling-menu__tab' +
              (cat.id === active ? ' scrolling-menu__tab--active' : '')
            }
            onClick={() => onSelect(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
