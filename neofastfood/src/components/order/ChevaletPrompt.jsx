import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './OrderTypePrompt.css';

export default function ChevaletPrompt({ onCancel, onPay }) {
  const { t } = useTranslation();
  const [number, setNumber] = useState('');
  const hasNumber = number.trim().length > 0;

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
          value={number}
          onChange={(event) => setNumber(event.target.value)}
          autoFocus
        />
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
