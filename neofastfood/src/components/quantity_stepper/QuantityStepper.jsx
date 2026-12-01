import './QuantityStepper.css';

const LABELS = {
  fr: { group: 'Quantité de', remove: 'Retirer', decrease: 'Diminuer la quantité de', increase: 'Augmenter la quantité de' },
  en: { group: 'Quantity of', remove: 'Remove', decrease: 'Decrease the quantity of', increase: 'Increase the quantity of' },
};

/**
 * QuantityStepper — « − 1 + » control (Figma « Quantité », phone cart page).
 *
 * Props:
 *   quantity    – current quantity
 *   name        – item name, for the accessible labels
 *   onDecrease  – () => void   (at 1, this removes the item)
 *   onIncrease  – () => void
 *   lang        – 'fr' | 'en'
 */
export default function QuantityStepper({ quantity, name, onDecrease, onIncrease, lang = 'fr' }) {
  const l = LABELS[lang] ?? LABELS.fr;

  return (
    <div className="quantity-stepper" role="group" aria-label={`${l.group} ${name}`}>
      <button
        type="button"
        className="quantity-stepper__btn"
        onClick={onDecrease}
        aria-label={`${quantity === 1 ? l.remove : l.decrease} ${name}`}
      >
        −
      </button>
      <span className="quantity-stepper__value" aria-live="polite">{quantity}</span>
      <button
        type="button"
        className="quantity-stepper__btn quantity-stepper__btn--add"
        onClick={onIncrease}
        aria-label={`${l.increase} ${name}`}
      >
        +
      </button>
    </div>
  );
}
