import { useState, useEffect, useMemo, useCallback } from 'react';
import { CartContext } from './CartContext';

const STORAGE_KEY = 'neofastfood.cart.v3';
const MAX_LINE_QUANTITY = 99;

function isValidLine(line) {
  return (
    line &&
    typeof line.key === 'string' &&
    line.name &&
    Number.isInteger(line.unitPriceCents) &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
}

/** Read the persisted cart. Falls back to an empty cart on any failure. */
function loadLines() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isValidLine) : [];
  } catch {
    return [];
  }
}

/** Persist the cart. Storage can be unavailable (private mode, quota). */
function saveLines(lines) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* ignore: the cart still works in memory */
  }
}

/** Pure helper: same key merges quantities and moves the line to the end. */
function mergeLine(previous, newLine) {
  const existing = previous.find((line) => line.key === newLine.key);
  const others = previous.filter((line) => line.key !== newLine.key);
  const quantity = Math.min(
    MAX_LINE_QUANTITY,
    (existing?.quantity ?? 0) + newLine.quantity,
  );
  return [...others, { ...newLine, quantity }];
}

export default function CartProvider({ children }) {
  const [lines, setLines] = useState(loadLines);

  useEffect(() => {
    saveLines(lines);
  }, [lines]);

  const addLine = useCallback((newLine) => {
    setLines((previous) => mergeLine(previous, newLine));
  }, []);

  /** Add several lines in one state update. */
  const addLines = useCallback((newLines) => {
    setLines((previous) => newLines.reduce(mergeLine, previous));
  }, []);

  /** Change a quantity by delta. A quantity of 0 removes the line. */
  const updateQuantity = useCallback((key, delta) => {
    setLines((previous) =>
      previous.flatMap((line) => {
        if (line.key !== key) return [line];
        const quantity = Math.min(MAX_LINE_QUANTITY, line.quantity + delta);
        return quantity > 0 ? [{ ...line, quantity }] : [];
      }),
    );
  }, []);

  const removeLine = useCallback((key) => {
    setLines((previous) => previous.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const totalCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const totalCents = lines.reduce(
      (sum, line) => sum + line.unitPriceCents * line.quantity,
      0,
    );
    return {
      lines,
      lastLine: lines.length > 0 ? lines[lines.length - 1] : null,
      totalCount,
      totalCents,
      addLine,
      addLines,
      updateQuantity,
      removeLine,
      clearCart,
    };
  }, [lines, addLine, addLines, updateQuantity, removeLine, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}