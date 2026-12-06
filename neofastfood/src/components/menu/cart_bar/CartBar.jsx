import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCart } from '../../../context/useCart';
import { formatPrice } from '../../../utils/formatPrice';
import { getLineDetail, localize } from '../../../utils/cartLine';
import LanguageSwitcher from '../../layout/LanguageSwitcher';
import './CartBar.css';
import { useOrderMode } from '../../../context/useOrderMode';

/**
 * CartBar — bottom summary of the basket, rendered by AppFrame.
 * Shows the last added line (if any), the total count and the total price.
 */
export default function CartBar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const lang = i18n.language;
  const { lastLine: cartLastLine, totalCount, totalCents } = useCart();
  const { isGroup } = useOrderMode();
  const lastLine = isGroup ? null : cartLastLine;
  const detail = lastLine ? getLineDetail(lastLine, lang) : '';

  return (
    <aside className="cart-bar" aria-label={t('cartTitle')}>
      {lastLine && (
        <div className="cart-bar__last">
          <span className="cart-bar__qty">{lastLine.quantity}×</span>
          <div className="cart-bar__last-text">
            <p className="cart-bar__last-name">{localize(lastLine.name, lang)}</p>
            {detail && <p className="cart-bar__last-detail">{detail}</p>}
          </div>
        </div>
      )}

      <div
        className={
          'cart-bar__summary' + (lastLine ? ' cart-bar__summary--divided' : '')
        }
        aria-live="polite"
      >
        <div>
          <p className="cart-bar__title">{t('cartTitle')}</p>
          <p className="cart-bar__count">{t('articleCount', { count: totalCount })}</p>
        </div>
        <p className="cart-bar__total">{formatPrice(totalCents)}</p>
      </div>

      <button
        type="button"
        className="cart-bar__checkout"
        onClick={() => navigate('/recap')}
      >
        {t('checkout')}
      </button>

      <div className="cart-bar__footer">
        <LanguageSwitcher />
        <span>{t('securePayment')}</span>
      </div>
    </aside>
  );
}