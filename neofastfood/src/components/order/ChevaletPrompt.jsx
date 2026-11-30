import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './OrderTypePrompt.css';

export default function ChevaletPrompt({ onCancel, onPay }) {
  const { t } = useTranslation();
  const [number, setNumber] = useState('');
  const hasNumber = number.trim().length > 0;

  const appendDigit = (digit) => setNumber((current) => current + digit);
  const removeDigit = () => setNumber((current) => current.slice(0, -1));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (hasNumber) onPay();
  };

  return (
    <div
      className="chevalet-prompt__overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chevalet-prompt-title"
    >
      <form className="chevalet-prompt" onSubmit={handleSubmit}>
        <h2 id="chevalet-prompt-title" className="chevalet-prompt__title">
          {t('chevaletTitle')}
        </h2>
        <label className="chevalet-prompt__label" htmlFor="chevalet-number">
          {t('chevaletLabel')}
        </label>
        <input
          id="chevalet-number"
          className="chevalet-prompt__input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required
          readOnly
          value={number}
          autoFocus
        />
        <div className="chevalet-prompt__keypad" aria-label={t('chevaletKeypad')}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              className="chevalet-prompt__key"
              onClick={() => appendDigit(digit)}
              aria-label={digit}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            className="chevalet-prompt__key chevalet-prompt__key--utility"
            onClick={removeDigit}
            aria-label={t('chevaletBackspace')}
          >
            ⌫
          </button>
          <button
            type="button"
            className="chevalet-prompt__key"
            onClick={() => appendDigit('0')}
            aria-label="0"
          >
            0
          </button>
          <button
            type="button"
            className="chevalet-prompt__key chevalet-prompt__key--utility"
            onClick={() => setNumber('')}
            aria-label={t('chevaletClear')}
          >
            C
          </button>
        </div>
        <div className="chevalet-prompt__actions">
          <button
            type="submit"
            className="chevalet-prompt__button chevalet-prompt__button--pay"
            disabled={!hasNumber}
          >
            {t('chevaletPay')}
          </button>
          <button
            type="button"
            className="chevalet-prompt__button chevalet-prompt__button--cancel"
            onClick={onCancel}
          >
            {t('chevaletCancel')}
          </button>
        </div>
      </form>
    </div>
  );
}
