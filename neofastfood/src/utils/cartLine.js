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