import { BrowserRouter, Routes, Route } from 'react-router';
import AppFrame from './components/layout/AppFrame';
import Welcome from './pages/welcome/Welcome';
import Menu from './pages/menu/Menu';
import Recap from './pages/recap/Recap';
import PaymentChoice from './pages/paymentChoice/PaymentChoice';
import Thanks from './pages/thanks/Thanks';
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
      </Routes>
    </BrowserRouter>
  );
}