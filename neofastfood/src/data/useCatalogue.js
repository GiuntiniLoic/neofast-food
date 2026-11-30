import { useEffect, useMemo, useState } from 'react';

/**
 * Load /item_list.json once and resolve the menu options (sides and drinks)
 * into full item objects. Same data as the kiosk.
 */
export function useCatalogue() {
  const [items, setItems] = useState([]);
  const [menuOptionIds, setMenuOptionIds] = useState({ sides: [], drinks: [] });

  useEffect(() => {
    let cancelled = false;
    fetch('/item_list.json')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setItems(data.items ?? []);
        setMenuOptionIds(data.menuOptions ?? { sides: [], drinks: [] });
      })
      .catch((err) => console.error('Failed to load item_list.json', err));
    return () => {
      cancelled = true;
    };
  }, []);

  const menuOptions = useMemo(() => {
    const resolve = (ids) => ids.map((id) => items.find((item) => item.id === id)).filter(Boolean);
    return {
      sides: resolve(menuOptionIds.sides ?? []),
      drinks: resolve(menuOptionIds.drinks ?? []),
    };
  }, [items, menuOptionIds]);

  return { items, menuOptions };
}
