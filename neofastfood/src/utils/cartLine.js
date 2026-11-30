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
/**
 * Build a cart line the same way the kiosk popup does, so that the kiosk
 * and the smartphone share the same basket format.
 * In menu mode, side and drink default to the first options (medium fries, Coca-Cola).
 */
export function buildCartLine(item, mode, menuOptions, quantity = 1) {
  const isMenu = mode === 'menu' && item.isMenu;
  const side = isMenu ? menuOptions.sides[0] ?? null : null;
  const drink = isMenu ? menuOptions.drinks[0] ?? null : null;
  const lineMode = isMenu ? 'menu' : 'single';

  return {
    key: [item.id, lineMode, side?.id ?? '', drink?.id ?? ''].join('|'),
    itemId: item.id,
    mode: lineMode,
    name: item.name,
    unitPriceCents: getUnitPriceCents(item, lineMode),
    quantity,
    side: side ? { id: side.id, name: side.name } : null,
    drink: drink ? { id: drink.id, name: drink.name } : null,
  };
}
