import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCart } from '../../context/useCart';
import { useOrderMode } from '../../context/useOrderMode';
import { findProfile } from '../../data/mockProfiles';
import { formatPrice } from '../../utils/formatPrice';
import { getLineDetail, localize } from '../../utils/cartLine';
import ProfileAvatar from '../../components/profile/ProfileAvatar';
import './PaymentChoice.css';

const NO_OWNER = 'none';

/**
 * Expand cart lines into individual "units": a line with quantity 3
 * becomes 3 selectable rows, each with a stable id (`key#index`)
 * and the owner of the line.
 */
function buildUnits(lines, lang) {
  return lines.flatMap((line) =>
    Array.from({ length: line.quantity }, (_, index) => ({
      id: `${line.key}#${index}`,
      ownerId: line.ownerId ?? NO_OWNER,
      name: localize(line.name, lang),
      detail: getLineDetail(line, lang),
      priceCents: line.unitPriceCents,
    })),
  );
}

export default function PaymentChoices() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const lang = i18n.language;

  const { lines, totalCents } = useCart();
  const { profiles, isGroup, paidUnitIds, paymentCount, payUnits } = useOrderMode();

  const units = useMemo(() => buildUnits(lines, lang), [lines, lang]);
  const paidSet = useMemo(() => new Set(paidUnitIds), [paidUnitIds]);

  const unpaidUnits = units.filter((u) => !paidSet.has(u.id));
  const paidUnits = units.filter((u) => paidSet.has(u.id));

  /* Current payer = first profile (scan order) that still has unpaid units. */
  const payerId =
    profiles.map((p) => p.id).find((id) => unpaidUnits.some((u) => u.ownerId === id)) ??
    unpaidUnits[0]?.ownerId ??
    NO_OWNER;
  const payer = findProfile(payerId);

  /* Selection is stored together with the payer it belongs to: as soon as
     the payer changes, we fall back to that payer's own articles. */
  const [selection, setSelection] = useState({ forPayer: null, ids: [] });
  const defaultIds = unpaidUnits.filter((u) => u.ownerId === payerId).map((u) => u.id);
  const selectedIds = selection.forPayer === payerId ? selection.ids : defaultIds;

  const selectedSet = new Set(selectedIds);
  const selectedUnits = unpaidUnits.filter((u) => selectedSet.has(u.id));

  const paidCents = paidUnits.reduce((sum, u) => sum + u.priceCents, 0);
  const remainingCents = totalCents - paidCents;
  const selectionCents = selectedUnits.reduce((sum, u) => sum + u.priceCents, 0);
  const progress = totalCents > 0 ? (paidCents / totalCents) * 100 : 0;

  const allSelected =
    unpaidUnits.length > 0 && selectedUnits.length === unpaidUnits.length;

  const select = (ids) => setSelection({ forPayer: payerId, ids });

  const toggle = (id) =>
    select(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id],
    );

  const toggleAll = () => select(allSelected ? [] : unpaidUnits.map((u) => u.id));

  /* Payment waiting for a method (terminal / counter), or null when the
     popup is closed. */
  const [pending, setPending] = useState(null);

  const askMethod = (unitIds) => {
    const cents = unpaidUnits
      .filter((u) => unitIds.includes(u.id))
      .reduce((sum, u) => sum + u.priceCents, 0);
    setPending({ unitIds, cents });
  };

  const closePopup = () => setPending(null);

  /* Escape closes the popup */
  useEffect(() => {
    if (!pending) return undefined;
    const onKey = (e) => e.key === 'Escape' && setPending(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending]);

  /** Simulated payment (same behaviour for terminal and counter).
   *  Next payer is picked automatically on re-render; if nothing is left
   *  to pay (e.g. "Pay the rest"), the order is over. */
  const confirmPayment = (method) => {
    if (!pending) return;
    const { unitIds } = pending;
    const orderComplete = unpaidUnits.every((u) => unitIds.includes(u.id));
    payUnits(unitIds, method);
    setPending(null);
    if (orderComplete) navigate('/thanks');
  };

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
        {isGroup && payer && (
          <p className="paymentChoice__payer">
            <ProfileAvatar profile={payer} size="sm" />
            <span>{t('payerTurn', { name: payer.name })}</span>
          </p>
        )}
      </section>

      {/* ── Left to Pay ────────────────────────────────── */}
      <section className="paymentChoice__left" aria-live="polite">
        <div className="paymentChoice__left-row">
          <div>
            <p className="paymentChoice__label">{t('alreadyPaid')}</p>
            <p className="paymentChoice__paid">
              {formatPrice(paidCents)}{' '}
              <span className="paymentChoice__paid-total">
                {t('paidOutOf', { total: formatPrice(totalCents) })}
              </span>
            </p>
          </div>
          <div className="paymentChoice__left-right">
            <p className="paymentChoice__label">{t('leftToPay')}</p>
            <p className="paymentChoice__remaining">{formatPrice(remainingCents)}</p>
          </div>
        </div>

        <div
          className="paymentChoice__progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="paymentChoice__progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="paymentChoice__progress-caption">
          {t('paymentNumber', { number: paymentCount + 1 })} ·{' '}
          {t('paymentsDone', { count: paymentCount })},{' '}
          {t('itemsPaid', { count: paidUnits.length })}
        </p>
      </section>

      {/* ── Articles ───────────────────────────────────── */}
      <section className="paymentChoice__articles">
        <div className="paymentChoice__articles-head">
          <h3 className="paymentChoice__label">{t('orderArticles')}</h3>
          {unpaidUnits.length > 0 && (
            <button
              type="button"
              className="paymentChoice__select-all"
              onClick={toggleAll}
            >
              {allSelected ? t('deselectAll') : t('selectAll')}
            </button>
          )}
        </div>

        <ul className="paymentChoice__list">
          {units.map((unit) => {
            const isPaid = paidSet.has(unit.id);
            const isSelected = selectedSet.has(unit.id);
            const owner = isGroup ? findProfile(unit.ownerId) : null;
            return (
              <li key={unit.id}>
                <label
                  className={
                    'paymentChoice__item' +
                    (isPaid ? ' paymentChoice__item--paid' : '') +
                    (isSelected ? ' paymentChoice__item--selected' : '')
                  }
                >
                  <input
                    type="checkbox"
                    className="paymentChoice__checkbox"
                    checked={isPaid || isSelected}
                    disabled={isPaid}
                    onChange={() => toggle(unit.id)}
                  />
                  <span className="paymentChoice__box" aria-hidden="true" />

                  {owner && (
                    <span className="paymentChoice__owner">
                      <ProfileAvatar profile={owner} size="sm" />
                    </span>
                  )}

                  <span className="paymentChoice__item-text">
                    <span className="paymentChoice__item-name">{unit.name}</span>
                    {unit.detail && (
                      <span className="paymentChoice__item-detail">{unit.detail}</span>
                    )}
                  </span>

                  {isPaid && (
                    <span className="paymentChoice__badge">{t('paidBadge')}</span>
                  )}
                  <span className="paymentChoice__item-price">
                    {formatPrice(unit.priceCents)}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Payment choice ─────────────────────────────── */}
      <aside className="paymentChoice__bar" aria-label={t('yourSelection')}>
        <div className="paymentChoice__bar-summary" aria-live="polite">
          <div>
            <p className="paymentChoice__bar-title">{t('yourSelection')}</p>
            <p className="paymentChoice__bar-sub">
              {t('articleCount', { count: selectedUnits.length })} ·{' '}
              {t('cardOnTerminal')}
            </p>
          </div>
          <p className="paymentChoice__bar-total">{formatPrice(selectionCents)}</p>
        </div>

        <button
          type="button"
          className="paymentChoice__pay"
          disabled={selectedUnits.length === 0}
          onClick={() => askMethod(selectedUnits.map((u) => u.id))}
        >
          {t('paySelection')} · {formatPrice(selectionCents)}
        </button>

        <div className="paymentChoice__bar-actions">
          <button
            type="button"
            className="paymentChoice__secondary"
            onClick={() => navigate(-1)}
          >
            ← {t('back')}
          </button>
          <button
            type="button"
            className="paymentChoice__secondary"
            disabled={unpaidUnits.length === 0}
            onClick={() => askMethod(unpaidUnits.map((u) => u.id))}
          >
            {t('payRest')} · {formatPrice(remainingCents)}
          </button>
        </div>
      </aside>

      {/* ── Payment method popup ───────────────────────── */}
      {pending && (
        <div className="paymentChoice__overlay" onClick={closePopup}>
          <div
            className="paymentChoice__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="paymentChoice-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="paymentChoice__modal-eyebrow">{t('paymentMethodEyebrow')}</p>
            <h2 id="paymentChoice-modal-title" className="paymentChoice__modal-title">
              {t('recapQuestion')}
            </h2>
            <p className="paymentChoice__modal-hint">{t('paymentMethodHint')}</p>

            <div className="paymentChoice__modal-total">
              <div>
                <p className="paymentChoice__modal-total-title">{t('amountToPay')}</p>
                <p className="paymentChoice__modal-total-sub">
                  {t('articleCount', { count: pending.unitIds.length })}
                </p>
              </div>
              <p className="paymentChoice__modal-total-price">
                {formatPrice(pending.cents)}
              </p>
            </div>

            <button
              type="button"
              className="paymentChoice__method paymentChoice__method--primary"
              onClick={() => confirmPayment('terminal')}
            >
              <span className="paymentChoice__method-text">
                <span className="paymentChoice__method-title">{t('payTerminal')}</span>
                <span className="paymentChoice__method-sub">{t('payTerminalHint')}</span>
              </span>
              <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              className="paymentChoice__method"
              onClick={() => confirmPayment('counter')}
            >
              <span className="paymentChoice__method-text">
                <span className="paymentChoice__method-title">{t('payCounter')}</span>
                <span className="paymentChoice__method-sub">{t('payCounterHint')}</span>
              </span>
              <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              className="paymentChoice__modal-back"
              onClick={closePopup}
            >
              ← {t('backToChoices')}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
