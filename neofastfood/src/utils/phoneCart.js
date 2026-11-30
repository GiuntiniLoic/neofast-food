import { getUnitPriceCents } from './cartLine';

/**
 * Build a cart line the same way the kiosk popup does, so that both
 * front-ends share the same basket format.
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

/** « Menu Classic » for menus, the item name otherwise. */
export function getPhoneLineTitle(line) {
  const name = line.name.fr;
  if (line.mode !== 'menu') return name;
  return `Menu ${name.replace(/^(Le|La|Les|L’|L')\s*/u, '')}`;
}

/** « 1 article » / « 2 articles » */
export function formatArticleCount(count) {
  return `${count} article${count > 1 ? 's' : ''}`;
}
