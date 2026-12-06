import { useState, useEffect, useMemo, useCallback } from 'react';
import { PhoneOrderContext } from './PhoneOrderContext';
import { DEFAULT_RESTAURANT_ID, getRestaurant } from '../data/restaurants';

const STORAGE_KEY = 'neofastfood.phone-order.v1';

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return {
      restaurantId: parsed?.restaurantId ?? DEFAULT_RESTAURANT_ID,
      confirmedOrder: parsed?.confirmedOrder ?? null,
    };
  } catch {
    return { restaurantId: DEFAULT_RESTAURANT_ID, confirmedOrder: null };
  }
}

/** "NEO-" + 4 digits, like the code shown on the kiosk. */
function generateOrderCode() {
  return `NEO-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * State of the smartphone pre-order: the chosen restaurant and,
 * once validated, a snapshot of the order (code + lines + total).
 * The basket itself lives in the shared CartProvider.
 */
export default function PhoneOrderProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [state]);

  const selectRestaurant = useCallback((restaurantId) => {
    setState((previous) => ({ ...previous, restaurantId }));
  }, []);

  /** Freeze the basket into a confirmed order and return it. */
  const confirmOrder = useCallback((lines, totalCents) => {
    const order = {
      code: generateOrderCode(),
      lines,
      totalCents,
      confirmedAt: new Date().toISOString(),
    };
    setState((previous) => ({ ...previous, confirmedOrder: order }));
    return order;
  }, []);

  const value = useMemo(
    () => ({
      restaurant: getRestaurant(state.restaurantId),
      selectRestaurant,
      confirmedOrder: state.confirmedOrder,
      confirmOrder,
    }),
    [state, selectRestaurant, confirmOrder],
  );

  return (
    <PhoneOrderContext.Provider value={value}>{children}</PhoneOrderContext.Provider>
  );
}
