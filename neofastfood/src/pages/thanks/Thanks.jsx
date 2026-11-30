import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCart } from '../../context/useCart';
import './Thanks.css';

const REDIRECT_DELAY_MS = 5000;

export default function Thanks() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  /* Empty the basket, then go back to the welcome screen after a delay */
  useEffect(() => {
    clearCart();
    const timer = setTimeout(() => navigate('/'), REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [clearCart, navigate]);

  return (
    <main className="thanks">
      <p className="thanks__brand">{t('brand')} {t('brandSub')}</p>
      <h1 className="thanks__title">{t('thanksTitle')}</h1>
      <p className="thanks__subtitle">{t('thanksSubtitle')}</p>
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