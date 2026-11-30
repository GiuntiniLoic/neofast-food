const CHECKED_CATEGORIES = ['Desserts', 'Drinks']; // suggested when missing
const MAX_DOMINANT = 3;
const MAX_PER_MISSING_CATEGORY = 2;
const GROUP_ORDER_THRESHOLD = 4;

/** Return the first product category with enough items to suggest a group order. */
export function getGroupOrderTriggerCategory({ items, lines }) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const counts = new Map();

  for (const line of lines) {
    const category = byId.get(line.itemId)?.category;
    if (!category) continue;

    const count = (counts.get(category) ?? 0) + line.quantity;
    if (count >= GROUP_ORDER_THRESHOLD) return category;
    counts.set(category, count);
  }

  return null;
}

/**
 * Suggest items based on the cart content.
 *  1. up to 3 items of the dominant category that are not in the cart yet
 *  2. up to 2 items for each missing category (desserts, drinks)
 *  3. featured items, then any remaining item, until `limit` is reached
 * Sides and drinks chosen inside a menu count as "present".
 */
export function getRecommendations({ items, lines, featuredIds = [], limit = 6 }) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const inCart = new Set(lines.map((line) => line.itemId));
  const counts = {};
  const covered = new Set();

  for (const line of lines) {
    const item = byId.get(line.itemId);
    if (!item) continue;
    counts[item.category] = (counts[item.category] ?? 0) + line.quantity;
    covered.add(item.category);
    for (const option of [line.side, line.drink]) {
      const optionItem = option ? byId.get(option.id) : null;
      if (optionItem) covered.add(optionItem.category);
    }
  }

  const available = items.filter((item) => !inCart.has(item.id));
  const picks = [];

  const pick = (candidates, max) => {
    let added = 0;
    for (const item of candidates) {
      if (added >= max || picks.length >= limit) break;
      if (picks.some((p) => p.id === item.id)) continue;
      picks.push(item);
      added += 1;
    }
  };

  const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (dominant) {
    pick(available.filter((item) => item.category === dominant), MAX_DOMINANT);
  }

  for (const category of CHECKED_CATEGORIES) {
    if (!covered.has(category)) {
      pick(available.filter((item) => item.category === category), MAX_PER_MISSING_CATEGORY);
    }
  }

  pick(featuredIds.map((id) => available.find((item) => item.id === id)).filter(Boolean), limit);
  pick(available, limit);

  return picks;
}