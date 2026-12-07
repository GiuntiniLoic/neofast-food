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

/** Where the customer is on the map drawing (Figma « Votre position »). */
export const USER_MAP_POSITION = { mapX: 213, mapY: 127 };

const mapDistance = (a, b) => Math.hypot(a.mapX - b.mapX, a.mapY - b.mapY);

/**
 * Real-world distance between a point of the map and a restaurant.
 * The map is a drawing, so its scale is taken from the restaurant's own
 * distance to the customer (e.g. Bellecour is 350 m from « Votre position »).
 */
export function getDistanceMeters(point, restaurant) {
  const metersPerUnit = restaurant.distanceMeters / mapDistance(USER_MAP_POSITION, restaurant);
  return Math.round((mapDistance(point, restaurant) * metersPerUnit) / 10) * 10;
}

/** 350 → « 350 m », 1800 → « 1,8 km » */
export function formatDistance(meters) {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}
