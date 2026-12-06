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
