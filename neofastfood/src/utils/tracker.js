import i18n from '../i18n';
import { resetRecommendations, setRecommendedTags } from './globalRecommendations';

/** Event tag constants */
export const TrackTag = Object.freeze({
  Clicked:  'CLICKED',
  Added:    'ADDED',
  Removed:  'REMOVED',
  Category: 'CATEGORY',
});

/**
 * Tag-based recommendation rules applied during English sessions.
 * Checked in order when a burger is added to the cart; the first matching
 * rule overwrites any previous recommendation tags.
 */
const BURGER_TAG_RULES = [
  {
    // XXL or American burger -> recommend other fatty / indulgent items
    matchTags: ['XXL', 'américain'],
    recommendTags: ['XXL', 'américain', 'bacon'],
  },
  {
    // French or local burger -> recommend other local food, coffee, and alcohol
    matchTags: ['français', 'local'],
    recommendTags: ['local', 'français', 'caféine', 'alcool'],
  },
  {
    // Veggie burger -> recommend other vegetarian / vegan options
    matchTags: ['végétarien', 'vegan', 'sans-viande'],
    recommendTags: ['végétarien', 'vegan', 'sans-viande'],
  },
];

/* ── In-memory log (intentionally not persisted — resets with each order) */

let trackLog = [];

function push(tag, payload) {
  const entry = { tag, timestamp: new Date().toISOString(), ...payload };
  trackLog.push(entry);
  return entry;
}

/** Return true if `item` carries at least one tag from `targetTags` (case-insensitive). */
function hasAnyTag(item, targetTags) {
  const itemTags = new Set((item?.tags ?? []).map((t) => t.toLowerCase()));
  return targetTags.some((tag) => itemTags.has(tag.toLowerCase()));
}

/** Overwrite recommended tags based on the selected burger (English sessions only). */
function updateRecommendationsForSelection(item) {
  if (!i18n.language?.startsWith('en')) return;
  if (!item || item.category !== 'Burgers') return;

  const matchedRule = BURGER_TAG_RULES.find((rule) => hasAnyTag(item, rule.matchTags));
  if (matchedRule) {
    setRecommendedTags(matchedRule.recommendTags);
  } else {
    setRecommendedTags('français');
  }
}

/* ── Public API ───────────────────────────────────────────────────────── */

/** User opened an item card (before choosing options). */
export function trackClickedItem(item) {
  return push(TrackTag.Clicked, { itemId: item.id, itemName: item.name });
}

/** User confirmed adding an item to the cart. */
export function trackAddedItem(item, { quantity = 1, mode = 'single' } = {}) {
  updateRecommendationsForSelection(item);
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
