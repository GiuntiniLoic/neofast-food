import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCart } from '../../context/useCart';
import { formatPrice } from '../../utils/formatPrice';
import { getLineDetail, localize } from '../../utils/cartLine';
import './PaymentChoice.css';

export default function PaymentChoices() {

  const { t, i18n } = useTranslation();
  const navigate = useNavigate();



    return (
        <main className="paymentChoice">

          {/* ── Banner ─────────────────────────────────────── */}
          <header className="paymentChoice__banner">
            <div className="paymentChoice__banner-top"></div>
            <h1 className="paymentChoice__banner-title">{t('paymentChoiceTitle')}</h1>
          </header>

          {/* ── Intro ──────────────────────────────────────── */}
          <section className="paymentChoice__intro">
            <h2 className="paymentChoice__heading">{t('paymentChoiceHeading')}</h2>
            <p className="paymentChoice__hint">{t('paymentChoiceHint')}</p>
          </section>

          {/* ── Left to Pay ────────────────────────────────── */}

          {/* ── Articles ───────────────────────────────────── */}

          {/* ── Payment choice ─────────────────────────────── */}



        </main>
    )
}