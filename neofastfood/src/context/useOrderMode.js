import { useContext } from 'react';
import { OrderModeContext } from './OrderModeContext';

/**
 * Returns order mode, service type, profile actions, and prompt state.
 * Other pages only need `isGroup` to pick their layout.
 */
export function useOrderMode() {
  const context = useContext(OrderModeContext);
  if (!context) {
    throw new Error('useOrderMode must be used inside an OrderModeProvider');
  }
  return context;
}