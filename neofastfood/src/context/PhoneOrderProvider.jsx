import { useState, useEffect, useMemo, useCallback } from 'react';
import { PhoneOrderContext } from './PhoneOrderContext';
import { DEFAULT_RESTAURANT_ID, getRestaurant } from '../data/restaurants';
import { SIGNED_IN_ACCOUNT } from '../data/account';

const STORAGE_KEY = 'neofastfood.phone-order.v1';

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return {
      restaurantId: parsed?.restaurantId ?? DEFAULT_RESTAURANT_ID,
      confirmedOrder: parsed?.confirmedOrder ?? null,
      guestName: typeof parsed?.guestName === 'string' ? parsed.guestName : '',
    };
  } catch {
    return { restaurantId: DEFAULT_RESTAURANT_ID, confirmedOrder: null, guestName: '' };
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

  /**
   * Freeze the basket into a confirmed order and return it.
   * `customerName` is the account name, or the first name typed by a guest
   * (remembered to prefill the next order).
   */
  const confirmOrder = useCallback((lines, totalCents, customerName) => {
    const order = {
      code: generateOrderCode(),
      lines,
      totalCents,
      customerName,
      confirmedAt: new Date().toISOString(),
    };
    setState((previous) => ({
      ...previous,
      confirmedOrder: order,
      guestName: SIGNED_IN_ACCOUNT ? previous.guestName : customerName,
    }));
    return order;
  }, []);

  const value = useMemo(
    () => ({
      restaurant: getRestaurant(state.restaurantId),
      selectRestaurant,
      confirmedOrder: state.confirmedOrder,
      confirmOrder,
      /** Signed-in account, or null for a guest (login to come). */
      account: SIGNED_IN_ACCOUNT,
      /** Last first name typed by a guest, to prefill the field. */
      guestName: state.guestName,
    }),
    [state, selectRestaurant, confirmOrder],
  );

  return (
    <PhoneOrderContext.Provider value={value}>{children}</PhoneOrderContext.Provider>
  );
}
