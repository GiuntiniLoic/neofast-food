import { resetRecommendations } from './globalRecommendations';

/** Event tag constants */
export const TrackTag = Object.freeze({
  Clicked:  'CLICKED',
  Added:    'ADDED',
  Removed:  'REMOVED',
  Category: 'CATEGORY',
});

/* ── In-memory log (intentionally not persisted — resets with each order) */

let trackLog = [];

function push(tag, payload) {
  const entry = { tag, timestamp: new Date().toISOString(), ...payload };
  trackLog.push(entry);
  return entry;
}

/* ── Public API ───────────────────────────────────────────────────────── */

/** User opened an item card (before choosing options). */
export function trackClickedItem(item) {
  return push(TrackTag.Clicked, { itemId: item.id, itemName: item.name });
}

/** User confirmed adding an item to the cart. */
export function trackAddedItem(item, { quantity = 1, mode = 'single' } = {}) {
  return push(TrackTag.Added, { itemId: item.id, itemName: item.name, quantity, mode });
}

/** User removed an item line from the cart. */
export function trackRemovedItem(line) {
  return push(TrackTag.Removed, { itemKey: line.key, itemName: line.name });
}

/** User switched to a category tab. */
export function trackCheckedCategory(categoryId) {
  return push(TrackTag.Category, { categoryId });
}

/** Returns a shallow copy of the current session log. */
export function getLog() {
  return [...trackLog];
}

/** Resets the log and recommendations at the end of an order session. */
export function clearLog() {
  trackLog = [];
  resetRecommendations();
}
