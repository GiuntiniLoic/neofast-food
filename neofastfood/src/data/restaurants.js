/**
 * NEO restaurants shown on the smartphone flow.
 * mapX / mapY = tip of the pin on the 353 × 200 map drawing (Figma units).
 */
export const RESTAURANTS = [
  {
    id: 'bellecour',
    name: 'NEO Bellecour',
    address: '12 place Bellecour, Lyon 2e',
    district: 'Lyon 2e',
    distanceMeters: 350,
    distance: '350 m',
    travel: '4 min à pied',
    waitMinutes: 5,
    mapX: 157,
    mapY: 89,
  },
  {
    id: 'confluence',
    name: 'NEO Confluence',
    address: '112 cours Charlemagne, Lyon 2e',
    district: 'Lyon 2e',
    distanceMeters: 1800,
    distance: '1,8 km',
    travel: '7 min en tram',
    waitMinutes: 10,
    mapX: 56,
    mapY: 126,
  },
  {
    id: 'part-dieu',
    name: 'NEO Part-Dieu',
    address: '17 rue du Docteur Bouchut, Lyon 3e',
    district: 'Lyon 3e',
    distanceMeters: 2400,
    distance: '2,4 km',
    travel: '12 min en métro',
    waitMinutes: 15,
    mapX: 304,
    mapY: 88,
  },
];

export const DEFAULT_RESTAURANT_ID = RESTAURANTS[0].id;

export function getRestaurant(id) {
  return RESTAURANTS.find((r) => r.id === id) ?? RESTAURANTS[0];
}

/** Demo customer of the smartphone flow (Figma: « Loïc »). */
export const CUSTOMER_NAME = 'Loïc';
