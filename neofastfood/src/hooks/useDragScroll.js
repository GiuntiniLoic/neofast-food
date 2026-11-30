import { useEffect, useRef } from 'react';

const DRAG_THRESHOLD_PX = 5;

/**
 * Horizontal scrolling with mouse wheel and click-and-drag.
 * Usage: const { ref, handlers } = useDragScroll();
 *        <div ref={ref} {...handlers}>…</div>
 * The element must be rendered as long as the component is mounted.
 */
export function useDragScroll() {
  const ref = useRef(null);
  const drag = useRef({ pressed: false, startX: 0, startScroll: 0, moved: false });

  /* Native listener: React wheel handlers are passive */
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const handleWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      element.scrollLeft += e.deltaY;
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, []);

  const onMouseDown = (e) => {
    drag.current = {
      pressed: true,
      startX: e.clientX,
      startScroll: ref.current.scrollLeft,
      moved: false,
    };
  };

  const onMouseMove = (e) => {
    const state = drag.current;
    if (!state.pressed) return;
    const deltaX = e.clientX - state.startX;
    if (Math.abs(deltaX) > DRAG_THRESHOLD_PX) state.moved = true;
    if (state.moved) ref.current.scrollLeft = state.startScroll - deltaX;
  };

  const endDrag = () => {
    drag.current.pressed = false;
  };

  /* A drag must not be interpreted as a click on a child button */
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      drag.current.moved = false;
    }
  };

  return {
    ref,
    handlers: { onMouseDown, onMouseMove, onMouseUp: endDrag, onMouseLeave: endDrag, onClickCapture },
  };
}