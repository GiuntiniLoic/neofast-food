import { useTranslation } from 'react-i18next';
import './ItemPopup.css';

/**
 * ItemPopup — bottom-sheet modal showing full item details.
 *
 * Props:
 *   item    – item object from item_list.json
 *   onClose – () => void
 */
export default function ItemPopup({ item, onClose }) {
  const { i18n } = useTranslation();
  const lang = i18n.language in item.name ? i18n.language : 'fr';

  /* Close on backdrop click */
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="item-popup__overlay"
      role="dialog"
      aria-modal="true"
      aria-label={item.name[lang]}
      onClick={handleBackdropClick}
    >
      <div className="item-popup">

        {/* ── Hero image ──────────────────────────────────── */}
        <div className="item-popup__img-wrapper">
          <img
            className="item-popup__img"
            src={item.image}
            alt={item.name[lang]}
            onError={(e) => { e.currentTarget.src = 'https://placehold.co/600x340?text=No+image'; }}
          />
          <button
            className="item-popup__close"
            onClick={onClose}
            aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
          >
            ←
          </button>
        </div>

        {/* ── Scrollable content ──────────────────────────── */}
        <div className="item-popup__content">

          {/* Name + price on the same line */}
          <div className="item-popup__header">
            <h2 className="item-popup__name">{item.name[lang]}</h2>
            <span className="item-popup__price">
              {item.price.toFixed(2).replace('.', ',')} €
            </span>
          </div>

          {/* Description */}
          <p className="item-popup__desc">{item.description[lang]}</p>

          {/* Calories */}
          {item.calories > 0 && (
            <p className="item-popup__calories">
              {item.calories} kcal
            </p>
          )}

          {/* Tags */}
          {item.tags?.length > 0 && (
            <div className="item-popup__tags" aria-label="Tags">
              {item.tags.map((tag) => (
                <span key={tag} className="item-popup__tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

        </div>

        {/* ── CTA footer ──────────────────────────────────── */}
        <div className="item-popup__footer">
          <button
            className="item-popup__add-btn"
            onClick={() => {
              /* Cart feature not yet implemented */
              alert(lang === 'fr' ? 'Panier bientôt disponible !' : 'Cart coming soon!');
            }}
          >
            {lang === 'fr' ? 'Ajouter au panier' : 'Add to cart'}
          </button>
          <button
            className="item-popup__cancel-btn"
            onClick={onClose}
          >
            {lang === 'fr' ? 'Annuler' : 'Cancel'}
          </button>
        </div>

      </div>
    </div>
  );
}
