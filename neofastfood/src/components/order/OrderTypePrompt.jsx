import { useTranslation } from 'react-i18next';
import './OrderTypePrompt.css';

export default function OrderTypePrompt({ orderType, onSelect, onDismiss }) {
  const { t } = useTranslation();

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && orderType) onDismiss();
  };

  return (
    <div
      className="order-type-prompt__overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-type-prompt-title"
      onClick={handleBackdropClick}
    >
      <div className="order-type-prompt">
        <h2 id="order-type-prompt-title" className="order-type-prompt__title">
          {t('orderTypeTitle')}
        </h2>
        <div className="order-type-prompt__actions">
          <button
            type="button"
            className="order-type-prompt__button order-type-prompt__button--primary"
            onClick={() => onSelect('takeaway')}
          >
            {t('orderTypeTakeaway')}
          </button>
          <button
            type="button"
            className="order-type-prompt__button order-type-prompt__button--secondary"
            onClick={() => onSelect('onsite')}
          >
            {t('orderTypeOnsite')}
          </button>
        </div>
      </div>
    </div>
  );
}
