import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n/index.js'
import './index.css'
import App from './App.jsx'
import CartProvider from './context/CartProvider.jsx'
import OrderModeProvider from './context/OrderModeProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CartProvider>
      <OrderModeProvider>
        <App />
      </OrderModeProvider>
    </CartProvider>
  </StrictMode>,
)