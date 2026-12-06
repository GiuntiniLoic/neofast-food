import { useEffect, useMemo, useState } from 'react';
import { loadCatalog } from './loadCatalog';

/**
 * React hook around loadCatalog(): items of item_list.json, with the menu
 * options (sides and drinks) resolved into full item objects.
 * The JSON is fetched once and shared by every page (kiosk, scan, phone).
 */
export function useCatalogue() {
  const [items, setItems] = useState([]);
  const [menuOptionIds, setMenuOptionIds] = useState({ sides: [], drinks: [] });

  useEffect(() => {
    let cancelled = false;
    loadCatalog()
      .then((data) => {
        if (cancelled) return;
        setItems(data.items);
        setMenuOptionIds(data.menuOptions);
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
