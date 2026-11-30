import { Outlet, useLocation } from 'react-router';
import CartBar from '../menu/cart_bar/CartBar';
import './AppFrame.css';

const ROUTES_WITH_CART_BAR = ['/menu'];

export default function AppFrame() {
  const { pathname } = useLocation();
  const showCartBar = ROUTES_WITH_CART_BAR.includes(pathname);

  return (
    <div className="app-frame">
      <div className="app-frame__body">
        <Outlet />
      </div>
      {showCartBar && <CartBar />}
    </div>
  );
}