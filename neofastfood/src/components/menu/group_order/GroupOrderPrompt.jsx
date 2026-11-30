import { useTranslation } from 'react-i18next';
import './GroupOrderPrompt.css';

export default function GroupOrderPrompt({ onAccept, onDismiss }) {
  const { t } = useTranslation();

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) onDismiss();
  };

  return (
    <div
      className="group-order-prompt__overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-order-prompt-title"
      onClick={handleBackdropClick}
    >
      <div className="group-order-prompt">
        <div className="group-order-prompt__content">
          <h2 id="group-order-prompt-title" className="group-order-prompt__title">
            {t('groupOrderPromptTitle')}
          </h2>
          <p className="group-order-prompt__message">
            {t('groupOrderPromptMessage')}
          </p>
        </div>
        <div className="group-order-prompt__actions">
          <button
            type="button"
            className="group-order-prompt__accept"
            onClick={onAccept}
          >
            {t('groupOrderPromptAccept')}
          </button>
          <button
            type="button"
            className="group-order-prompt__dismiss"
            onClick={onDismiss}
          >
            {t('groupOrderPromptDismiss')}
          </button>
        </div>
      </div>
    </div>
  );
}
