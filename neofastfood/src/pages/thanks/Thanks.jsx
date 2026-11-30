import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import './Thanks.css';
import { useOrderMode } from '../../context/useOrderMode';

const REDIRECT_DELAY_MS = 5000;

export default function Thanks() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const { resetOrder } = useOrderMode();

  useEffect(() => {
    clearCart();
    resetOrder();

    const timer = setTimeout(
      () => navigate('/'),
      REDIRECT_DELAY_MS
    );

    return () => clearTimeout(timer);
  }, [clearCart, resetOrder, navigate]);

  return (
    <main className="thanks">
      <p className="thanks__brand">
        {t('brand')} {t('brandSub')}
      </p>

      <h1 className="thanks__title">
        {t('thanksTitle')}
      </h1>

      <p className="thanks__subtitle">
        {t('thanksSubtitle')}
      </p>

      <button
        type="button"
        className="thanks__home"
        onClick={() => navigate('/')}
      >
        {t('thanksHome')}
      </button>
    </main>
  );
}