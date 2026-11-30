import { useEffect, useRef } from 'react';
import './ScrollingMenu.css';

const DRAG_THRESHOLD_PX = 5;

/**
 * ScrollingMenu
 * Props:
 *   categories  – array of { id, label } objects
 *   active      – currently active category id
 *   onSelect    – (id) => void
 *
 * Scrolls natively on touch, and also with the mouse wheel and
 * click-and-drag so it can be tested on a desktop browser.
 */
export default function ScrollingMenu({ categories, active, onSelect }) {
  const trackRef = useRef(null);
  const dragRef = useRef({ pressed: false, startX: 0, startScroll: 0, moved: false });

  /* Convert vertical wheel movement into horizontal scrolling.
     Native listener because React wheel handlers are passive. */
  useEffect(() => {
    const track = trackRef.current;
    const handleWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      track.scrollLeft += e.deltaY;
    };
    track.addEventListener('wheel', handleWheel, { passive: false });
    return () => track.removeEventListener('wheel', handleWheel);
  }, []);

  const handleMouseDown = (e) => {
    dragRef.current = {
      pressed: true,
      startX: e.clientX,
      startScroll: trackRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    const drag = dragRef.current;
    if (!drag.pressed) return;
    const deltaX = e.clientX - drag.startX;
    if (Math.abs(deltaX) > DRAG_THRESHOLD_PX) drag.moved = true;
    if (drag.moved) trackRef.current.scrollLeft = drag.startScroll - deltaX;
  };

  const endDrag = () => {
    dragRef.current.pressed = false;
  };

  /* A drag must not be interpreted as a click on a tab */
  const handleClickCapture = (e) => {
    if (dragRef.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      dragRef.current.moved = false;
    }
  };

  return (
    <nav className="scrolling-menu" aria-label="Catégories">
      <div
        ref={trackRef}
        className="scrolling-menu__track"
        role="tablist"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onClickCapture={handleClickCapture}
      >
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