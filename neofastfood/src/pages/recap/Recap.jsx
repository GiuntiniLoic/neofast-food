import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCart } from '../../context/useCart';
import { useOrderMode } from '../../context/useOrderMode';
import { formatPrice } from '../../utils/formatPrice';
import { getLineDetail, localize } from '../../utils/cartLine';
import ChevaletPrompt from '../../components/order/ChevaletPrompt';
import OrderTypePrompt from '../../components/order/OrderTypePrompt';
import './Recap.css';
import { trackRemovedItem } from '../../utils/tracker';

/** One payment choice. Both lead to the same "thank you" page (mock). */
function PaymentOption({ variant, icon, title, details, hint, disabled, onClick }) {
  return (
    <button
      type="button"
      className={`recap__pay recap__pay--${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="recap__pay-icon" aria-hidden="true">{icon}</span>
      <span className="recap__pay-text">
        <span className="recap__pay-title">{title}</span>
        <span className="recap__pay-details">{details}</span>
        <span className="recap__pay-hint">{hint}</span>
      </span>
      <span className="recap__pay-arrow" aria-hidden="true">→</span>
    </button>
  );
}

export default function Recap() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { lines, totalCents, updateQuantity, removeLine } = useCart();
  const { mode, isGroup } = useOrderMode();
  
  const { orderType, setOrderType } = useOrderMode();
  const lang = i18n.language;
  const isEmpty = lines.length === 0;
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isOrderTypePromptOpen, setIsOrderTypePromptOpen] = useState(false);

  const choosePayment = (payment) => {
    if (orderType === 'onsite') {
      setSelectedPayment(payment);
      return;
    }
    navigate('/thanks');
  };

  const goToPaymentChoice = () => navigate('/paymentChoice');
  const goToThanks = () => navigate('/thanks');

  const group = true;

  return (
    <main className="recap">

      {/* ── Banner ─────────────────────────────────────── */}
      <header className="recap__banner">
        <div className="recap__banner-top">
          <span>{t('recapBanner')}</span>
          <button
            type="button"
            className="recap__banner-place"
            onClick={() => setIsOrderTypePromptOpen(true)}
          >
            {orderType === 'onsite'
              ? t('orderTypeOnsite')
              : t('orderTypeTakeaway')}
          </button>
        </div>
        <h1 className="recap__banner-title">{t('recapTitle')}</h1>
      </header>

      {/* ── Intro ──────────────────────────────────────── */}
      <section className="recap__intro">
        <h2 className="recap__heading">{t('recapHeading')}</h2>
        <p className="recap__question">{t('recapQuestion')}</p>
      </section>

      {/* ── Order card ─────────────────────────────────── */}
      <section className="recap__order" aria-label={t('recapYourOrder')}>
        <p className="recap__order-label">{t('recapYourOrder')}</p>

        {isEmpty ? (
          <p className="recap__empty">{t('recapEmpty')}</p>
        ) : (
          <ul className="recap__lines">
            {lines.map((line) => {
              const detail = getLineDetail(line, lang);
              return (
                <li key={line.key} className="recap__line">
                  <div className="recap__line-info">
                    <p className="recap__line-name">{localize(line.name, lang)}</p>
                    {detail && <p className="recap__line-detail">{detail}</p>}
                  </div>
                  <div className="recap__line-actions">
                    <div className="recap__stepper">
                      <button
                        type="button"
                        className="recap__stepper-btn"
                        onClick={() => {
                          if (line.quantity === 1) trackRemovedItem(line);
                          updateQuantity(line.key, -1);
                        }}
                        aria-label={t('popupDecrease')}
                      >
                        −
                      </button>
                      <span className="recap__stepper-value">{line.quantity}</span>
                      <button
                        type="button"
                        className="recap__stepper-btn recap__stepper-btn--plus"
                        onClick={() => updateQuantity(line.key, 1)}
                        aria-label={t('popupIncrease')}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="recap__remove"
                      onClick={() => { trackRemovedItem(line); removeLine(line.key); }}
                    >
                      {t('recapRemove')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="recap__total">
          <span className="recap__total-label">{t('recapTotal')}</span>
          <span className="recap__total-value">{formatPrice(totalCents)}</span>
        </div>
      </section>

      {/* ── Payment choice ─────────────────────────────── */}
      <section className="recap__choices">
        <h2 className="recap__choices-title">{t('recapChoose')}</h2>

        {isGroup ? (
          <>
            <PaymentOption
              variant="primary"
              icon=""
              title={t('payIndividual')}
              details={t('payIndividualDetails')}
              hint={t('payIndividualHint')}
              disabled={isEmpty}
              onClick={goToPaymentChoice}
            />
            <PaymentOption
              variant="light"
              icon="💳"
              title={t('payEveryone')}
              details={t('payEveryoneDetails', {price: formatPrice(totalCents)})}
              hint={t('payEveryoneHint')}
              disabled={isEmpty}
              onClick={goToThanks}
            />
          </>
          ) : (
          <>
            <PaymentOption
              variant="primary"
              icon="💳"
              title={t('payTerminal')}
              details={t('payTerminalDetails')}
              hint={t('payTerminalHint')}
              disabled={isEmpty}
              onClick={goToThanks}
            />
            <PaymentOption
              variant="light"
              icon="🏪"
              title={t('payCounter')}
              details={t('payCounterDetails')}
              hint={t('payCounterHint')}
              disabled={isEmpty}
              onClick={goToThanks}
            />
          </>
        )}
        
      </section>

      {/* ── Back ───────────────────────────────────────── */}
      <div className="recap__footer">
        <button
          type="button"
          className="recap__back"
          onClick={() => navigate('/menu')}
        >
          <span aria-hidden="true">←</span> {t('recapBack')}
        </button>
        <p className="recap__help">{t('recapHelp')}</p>
      </div>

      {selectedPayment && (
        <ChevaletPrompt
          onCancel={() => setSelectedPayment(null)}
          onPay={() => navigate('/thanks')}
        />
      )}

      {isOrderTypePromptOpen && (
        <OrderTypePrompt
          orderType={orderType}
          onSelect={(value) => {
            setOrderType(value);
            setIsOrderTypePromptOpen(false);
          }}
          onDismiss={() => setIsOrderTypePromptOpen(false)}
        />
      )}

    </main>
  );
}