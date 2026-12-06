import { Outlet } from 'react-router';
import PhoneOrderProvider from '../../../context/PhoneOrderProvider';
import './PhoneLayout.css';

/**
 * PhoneLayout — 393 × 852 smartphone frame (iPhone 15/16 size of the Figma)
 * shared by every /phone route. It also owns the pre-order state.
 */
export default function PhoneLayout() {
  return (
    <PhoneOrderProvider>
      <div className="phone-frame">
        <Outlet />
      </div>
    </PhoneOrderProvider>
  );
}
