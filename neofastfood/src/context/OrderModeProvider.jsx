import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { OrderModeContext } from './OrderModeContext';
import { useCart } from './useCart';
import { findProfile, buildProfileLines } from '../data/mockProfiles';

const STORAGE_KEY = 'neofastfood.order.v1';
const EMPTY_STATE = {
  mode: 'solo',
  profileIds: [],
  paidUnitIds: [],
  paymentCount: 0,
  orderType: null,
  groupPromptShown: false,
  groupPromptOpen: false,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    const validMode = parsed?.mode === 'solo' || parsed?.mode === 'group';
    if (!validMode || !Array.isArray(parsed.profileIds)) return EMPTY_STATE;
    return {
      mode: parsed.mode,
      profileIds: parsed.profileIds.filter((id) => findProfile(id)),
      paidUnitIds: Array.isArray(parsed.paidUnitIds) ? parsed.paidUnitIds : [],
      paymentCount: Number.isInteger(parsed.paymentCount) ? parsed.paymentCount : 0,
      orderType:
        parsed.orderType === 'takeaway' || parsed.orderType === 'onsite'
          ? parsed.orderType
          : null,
      groupPromptShown: parsed.groupPromptShown === true,
      groupPromptOpen: false,
    };
  } catch {
    return EMPTY_STATE;
  }
}

function saveState(state) {
  try {
    const { mode, profileIds, orderType, groupPromptShown } = state;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ mode, profileIds, orderType, groupPromptShown }),
    );
  } catch {
    /* ignore: state still works in memory */
  }
}

export default function OrderModeProvider({ children }) {
  const { addLines, clearCart } = useCart();
  const [state, setState] = useState(loadState);
  const groupPromptShownRef = useRef(state.groupPromptShown);
  /* Synchronous mirror of the scanned ids: makes addProfiles idempotent
     even when an effect runs twice (React StrictMode). */
  const scannedRef = useRef(state.profileIds);

  useEffect(() => {
    saveState(state);
  }, [state]);

  /** "Scan" profiles: switch to group mode and put their orders in the cart. */
  const addProfiles = useCallback(
    (profiles, items) => {
      const fresh = profiles.filter((p) => !scannedRef.current.includes(p.id));
      if (fresh.length === 0) return;
      scannedRef.current = [...scannedRef.current, ...fresh.map((p) => p.id)];
      addLines(fresh.flatMap((profile) => buildProfileLines(profile, items)));
      setState((prev) => ({
        ...prev,
        mode: 'group',
        profileIds: scannedRef.current,
      }));
    },
    [addLines],
  );

  /** Mark units as paid (call it once a payment succeeds). */
  const payUnits = useCallback((unitIds) => {
    setState((prev) => ({
      ...prev,
      paidUnitIds: [...new Set([...prev.paidUnitIds, ...unitIds])],
      paymentCount: prev.paymentCount + 1,
    }));
  }, []);

  /** Back to a fresh solo order: no profile, empty cart, nothing paid. */
  /** Switch layouts while keeping the existing basket and without adding profiles. */
  const switchToGroup = useCallback(() => {
    scannedRef.current = [];
    setState((previous) => ({
      ...previous,
      mode: 'group',
      profileIds: [],
    }));
  }, []);

  /** Record that the conversion prompt has appeared during this order. */
  const markGroupPromptShown = useCallback(() => {
    if (groupPromptShownRef.current) return false;
    groupPromptShownRef.current = true;
    setState((previous) => ({
      ...previous,
      groupPromptShown: true,
      groupPromptOpen: true,
    }));
    return true;
  }, []);

  const dismissGroupPrompt = useCallback(() => {
    setState((previous) => ({ ...previous, groupPromptOpen: false }));
  }, []);

  const setOrderType = useCallback((orderType) => {
    setState((previous) => ({ ...previous, orderType }));
  }, []);

  /** Back to a fresh solo order: no profile, empty cart. */
  const resetOrder = useCallback(() => {
    scannedRef.current = [];
    groupPromptShownRef.current = false;
    setState(EMPTY_STATE);
    clearCart();
  }, [clearCart]);

  const value = useMemo(
    () => ({
      mode: state.mode,
      isGroup: state.mode === 'group',
      orderType: state.orderType,
      setOrderType,
      profiles: state.profileIds.map(findProfile).filter(Boolean),
      paidUnitIds: state.paidUnitIds,
      paymentCount: state.paymentCount,
      payUnits,
      addProfiles,
      switchToGroup,
      groupPromptShown: state.groupPromptShown,
      groupPromptOpen: state.groupPromptOpen,
      markGroupPromptShown,
      dismissGroupPrompt,
      resetOrder,
    }),
    [
      state,
      payUnits,
      setOrderType,
      addProfiles,
      switchToGroup,
      markGroupPromptShown,
      dismissGroupPrompt,
      resetOrder,
    ],
  );

  return (
    <OrderModeContext.Provider value={value}>{children}</OrderModeContext.Provider>
  );
}
