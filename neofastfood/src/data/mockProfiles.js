import { buildCartLine } from '../utils/cartLine';

/**
 * Mocked profiles "scanned" by the QR code.
 * variant: avatar colour (red | yellow | pink | dark)
 * order entries reference ids of item_list.json.
 */
export const INITIAL_PROFILES = [
  {
    id: 'loic',
    name: 'Loïc',
    variant: 'red',
    order: [
      { itemId: 'burger-001', mode: 'menu', sideId: 'snack-002', drinkId: 'drink-001', quantity: 1 },
      { itemId: 'snack-001', mode: 'single', quantity: 1 },
    ],
  },
  {
    id: 'lucie',
    name: 'Lucie',
    variant: 'yellow',
    order: [
      { itemId: 'burger-005', mode: 'menu', sideId: 'snack-003', drinkId: 'drink-003', quantity: 1 },
    ],
  },
  {
    id: 'baptiste',
    name: 'Baptiste',
    variant: 'pink',
    order: [
      { itemId: 'burger-002', mode: 'menu', sideId: 'snack-002', drinkId: 'drink-002', quantity: 2 },
      { itemId: 'burger-003', mode: 'menu', sideId: 'snack-002', drinkId: 'drink-004', quantity: 1 },
      { itemId: 'dessert-003', mode: 'single', quantity: 1 },
      { itemId: 'dessert-005', mode: 'single', quantity: 1 },
    ],
  },
];

/** Profiles added with the "add a friend" button, in order. */
export const EXTRA_PROFILES = [
  {
    id: 'clement',
    name: 'Clément',
    variant: 'dark',
    order: [
      { itemId: 'burger-014', mode: 'menu', sideId: 'snack-002', drinkId: 'drink-001', quantity: 1 },
    ],
  },
];

const ALL_PROFILES = [...INITIAL_PROFILES, ...EXTRA_PROFILES];

export function findProfile(id) {
  return ALL_PROFILES.find((profile) => profile.id === id) ?? null;
}

/** Turn the mocked order of a profile into cart lines owned by that profile. */
export function buildProfileLines(profile, items) {
  const find = (id) => items.find((item) => item.id === id) ?? null;

  return profile.order.flatMap((entry) => {
    const item = find(entry.itemId);
    if (!item) return [];
    return [
      buildCartLine({
        item,
        mode: entry.mode,
        side: entry.sideId ? find(entry.sideId) : null,
        drink: entry.drinkId ? find(entry.drinkId) : null,
        quantity: entry.quantity,
        ownerId: profile.id,
      }),
    ];
  });
}