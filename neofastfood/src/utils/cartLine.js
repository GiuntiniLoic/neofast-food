/** Pick the localized string from a { fr, en } object. */
export function localize(names, lang) {
  return names[lang] ?? names.fr;
}

/** Unit price in cents for an item, depending on how it is sold. */
export function getUnitPriceCents(item, mode) {
  const useMenuPrice = mode === 'menu' && item.isMenu;
  return Math.round((useMenuPrice ? item.menuPrice : item.price) * 100);
}

/** Secondary text of a cart line: "Side · Drink" for menus, empty otherwise. */
export function getLineDetail(line, lang) {
  if (line.mode !== 'menu') return '';
  return [line.side, line.drink]
    .filter(Boolean)
    .map((option) => localize(option.name, lang))
    .join(' · ');
}

/** Unique key of a cart line. Two owners never share a line. */
export function buildLineKey(itemId, mode, sideId, drinkId, ownerId) {
  return [itemId, mode, sideId ?? '', drinkId ?? '', ownerId ?? ''].join('|');
}

/**
 * Build a cart line snapshot (names and prices are copied, so the cart
 * does not need the catalogue).
 * side / drink are full item objects, ownerId is a profile id or null (whole group).
 */
export function buildCartLine({
  item,
  mode,
  side = null,
  drink = null,
  quantity,
  ownerId = null,
}) {
  const lineMode = mode === 'menu' && item.isMenu ? 'menu' : 'single';
  const lineSide = lineMode === 'menu' ? side : null;
  const lineDrink = lineMode === 'menu' ? drink : null;

  return {
    key: buildLineKey(item.id, lineMode, lineSide?.id, lineDrink?.id, ownerId),
    itemId: item.id,
    mode: lineMode,
    name: item.name,
    unitPriceCents: getUnitPriceCents(item, lineMode),
    quantity,
    side: lineSide ? { id: lineSide.id, name: lineSide.name } : null,
    drink: lineDrink ? { id: lineDrink.id, name: lineDrink.name } : null,
    ownerId,
  };
}

/** Total number of articles owned by a profile. */
export function countByOwner(lines, ownerId) {
  return lines
    .filter((line) => line.ownerId === ownerId)
    .reduce((sum, line) => sum + line.quantity, 0);
}
