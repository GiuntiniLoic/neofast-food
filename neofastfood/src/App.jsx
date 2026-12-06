import { BrowserRouter, Routes, Route } from 'react-router';
import AppFrame from './components/layout/AppFrame';
import Welcome from './pages/welcome/Welcome';
import Menu from './pages/menu/Menu';
import Recap from './pages/recap/Recap';
import PaymentChoice from './pages/paymentChoice/PaymentChoice';
import Thanks from './pages/thanks/Thanks';
import PhoneLayout from './components/phone_components/phone_layout/PhoneLayout';
import PhoneWelcome from './pages/phone_welcome/PhoneWelcome';
import PhoneCatalogue from './pages/phone_catalogue/PhoneCatalogue';
import PhoneCart from './pages/phone_cart/PhoneCart';
import PhoneConfirmation from './pages/phone_confirmation/PhoneConfirmation';
import Scan from './pages/scan/Scan';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppFrame />}>
          <Route path="/" element={<Welcome />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/recap" element={<Recap />} />
          <Route path="/paymentChoice" element={<PaymentChoice />} />
          <Route path="/thanks" element={<Thanks />} />
          <Route path="/scan" element={<Scan />} />
        </Route>

        {/* Smartphone pre-order flow */}
        <Route path="/phone" element={<PhoneLayout />}>
          <Route index element={<PhoneWelcome />} />
          <Route path="catalogue" element={<PhoneCatalogue />} />
          <Route path="panier" element={<PhoneCart />} />
          <Route path="code" element={<PhoneConfirmation />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}