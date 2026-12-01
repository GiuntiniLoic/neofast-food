/**
 * Catalogue categories and section titles, shared by the kiosk (Menu)
 * and the smartphone catalogue.
 */

/* ── Category definitions ─────────────────────────────────────────────── */
export const CATEGORIES = [
  {
    id: 'all',
    label: { fr: 'Nos menus', en: 'All menus' },
    /* Kiosk group mode: the first tab shows the group order */
    groupLabel: { fr: 'Votre commande', en: 'Your order' },
  },
  { id: 'Burgers',  label: { fr: 'Burgers',       en: 'Burgers'    } },
  { id: 'Snacks',   label: { fr: 'Snacks',        en: 'Snacks'     } },
  { id: 'Drinks',   label: { fr: 'Boissons',      en: 'Drinks'     } },
  { id: 'Salads',   label: { fr: 'Salades',       en: 'Salads'     } },
  { id: 'Desserts', label: { fr: 'Desserts',      en: 'Desserts'   } },
  { id: 'Shared',   label: { fr: 'À partager',    en: 'To share'   } },
];

export const SECTION_TITLES = {
  fr: {
    all:      { title: 'Les incontournables',   subtitle: 'Menu = burger + frites + boisson' },
    Burgers:  { title: 'Nos burgers',           subtitle: 'Viande, volaille ou veggie — à vous de choisir' },
    Snacks:   { title: 'Snacks & petites faims',subtitle: 'Pour grignoter ou accompagner' },
    Drinks:   { title: 'Boissons',              subtitle: 'Fraîches, chaudes, pétillantes…' },
    Salads:   { title: 'Salades',               subtitle: 'Fraîcheur et légèreté au programme' },
    Desserts: { title: 'Desserts',              subtitle: 'Pour finir en beauté' },
    Shared:   { title: 'À partager',            subtitle: 'Gourmandise collective' },
  },
  en: {
    all:      { title: 'The must-haves',        subtitle: 'Menu = burger + fries + drink' },
    Burgers:  { title: 'Our burgers',           subtitle: 'Beef, chicken or veggie — you choose' },
    Snacks:   { title: 'Snacks & bites',        subtitle: 'For nibbling or as a side' },
    Drinks:   { title: 'Drinks',                subtitle: 'Cold, sparkling, or boosted…' },
    Salads:   { title: 'Salads',                subtitle: 'Light and fresh' },
    Desserts: { title: 'Desserts',              subtitle: 'End on a sweet note' },
    Shared:   { title: 'To share',              subtitle: 'Group indulgence' },
  },
};

/** Find a category by id. */
export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id);
}
