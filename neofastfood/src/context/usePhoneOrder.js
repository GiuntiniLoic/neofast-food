import { useContext } from 'react';
import { PhoneOrderContext } from './PhoneOrderContext';

export function usePhoneOrder() {
  const context = useContext(PhoneOrderContext);
  if (!context) {
    throw new Error('usePhoneOrder must be used inside a PhoneOrderProvider');
  }
  return context;
}
