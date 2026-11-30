let cache = null;

/** Fetch item_list.json once and share the result between pages. */
export function loadCatalog() {
  if (!cache) {
    cache = fetch('/item_list.json')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => ({
        items: data.items ?? [],
        menuOptions: data.menuOptions ?? { sides: [], drinks: [] },
      }))
      .catch((error) => {
        cache = null; // allow a retry on the next call
        throw error;
      });
  }
  return cache;
}