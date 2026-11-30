import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../../context/useCart';
import { formatPrice } from '../../../utils/formatPrice';
import './ItemPopup.css';
import { getUnitPriceCents, buildCartLine } from '../../../utils/cartLine';

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 20;
const NO_OPTIONS = { sides: [], drinks: [] };
const MODES = ['single', 'menu'];
const handleAddToCart = () => {
  const side = isMenu ? menuOptions.sides.find((o) => o.id === sideId) : null;
  const drink = isMenu ? menuOptions.drinks.find((o) => o.id === drinkId) : null;

  addLine(buildCartLine({ item, mode, side, drink, quantity }));
  onClose();
};

/** Single-choice group of options (side or drink). */
function OptionGroup({ label, options, selectedId, onChange, lang }) {
  return (
    <div className="item-popup__group">
      <p className="item-popup__group-label">{label}</p>
      <div className="item-popup__options" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={option.id === selectedId}
            className={
              'item-popup__option' +
              (option.id === selectedId ? ' item-popup__option--selected' : '')
            }
            onClick={() => onChange(option.id)}
          >
            {option.name[lang] ?? option.name.fr}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * ItemPopup — bottom-sheet modal showing full item details.
 *
 * Props:
 *   item        – item object from item_list.json
 *   menuOptions – { sides: item[], drinks: item[] } resolved by the parent
 *   defaultMode – 'menu' | 'single' (initial selection for eligible items)
 *   onClose     – () => void
 */
export default function ItemPopup({
  item,
  menuOptions = NO_OPTIONS,
  defaultMode = 'single',
  onClose,
}) {
  const { t, i18n } = useTranslation();
  const { addLine } = useCart();
  const lang = i18n.language in item.name ? i18n.language : 'fr';

  const canBeMenu =
    Boolean(item.isMenu) &&
    menuOptions.sides.length > 0 &&
    menuOptions.drinks.length > 0;

  const [mode, setMode] = useState(
    canBeMenu && defaultMode === 'menu' ? 'menu' : 'single',
  );
  const [quantity, setQuantity] = useState(MIN_QUANTITY);
  const [sideId, setSideId] = useState(menuOptions.sides[0]?.id ?? null);
  const [drinkId, setDrinkId] = useState(menuOptions.drinks[0]?.id ?? null);

  const isMenu = mode === 'menu';
  const unitPriceCents = getUnitPriceCents(item, mode);

  /* Close on backdrop click */
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleAddToCart = () => {
    const side = isMenu ? menuOptions.sides.find((o) => o.id === sideId) : null;
    const drink = isMenu ? menuOptions.drinks.find((o) => o.id === drinkId) : null;

    addLine({
      key: [item.id, mode, side?.id ?? '', drink?.id ?? ''].join('|'),
      itemId: item.id,
      mode,
      name: item.name,
      unitPriceCents,
      quantity,
      side: side ? { id: side.id, name: side.name } : null,
      drink: drink ? { id: drink.id, name: drink.name } : null,
    });
    onClose();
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
            aria-label={t('popupClose')}
          >
            ←
          </button>
        </div>

        {/* ── Scrollable content ──────────────────────────── */}
        <div className="item-popup__content">

          <div className="item-popup__header">
            <h2 className="item-popup__name">{item.name[lang]}</h2>
            <span className="item-popup__price">{formatPrice(unitPriceCents)}</span>
          </div>

          <p className="item-popup__desc">{item.description[lang]}</p>

          {item.calories > 0 && (
            <p className="item-popup__calories">{item.calories} kcal</p>
          )}

          {item.tags?.length > 0 && (
            <div className="item-popup__tags" aria-label="Tags">
              {item.tags.map((tag) => (
                <span key={tag} className="item-popup__tag">{tag}</span>
              ))}
            </div>
          )}

          {/* Alone / menu switch, only for items that can be a menu */}
          {canBeMenu && (
            <div
              className="item-popup__modes"
              role="radiogroup"
              aria-label={t('popupMode')}
            >
              {MODES.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={mode === value}
                  className={
                    'item-popup__mode' +
                    (mode === value ? ' item-popup__mode--selected' : '')
                  }
                  onClick={() => setMode(value)}
                >
                  {t(value === 'menu' ? 'popupModeMenu' : 'popupModeAlone')}
                </button>
              ))}
            </div>
          )}

          {isMenu && (
            <>
              <OptionGroup
                label={t('popupSide')}
                options={menuOptions.sides}
                selectedId={sideId}
                onChange={setSideId}
                lang={lang}
              />
              <OptionGroup
                label={t('popupDrink')}
                options={menuOptions.drinks}
                selectedId={drinkId}
                onChange={setDrinkId}
                lang={lang}
              />
            </>
          )}

        </div>

        {/* ── CTA footer ──────────────────────────────────── */}
        <div className="item-popup__footer">
          <div className="item-popup__qty" role="group" aria-label={t('popupQuantity')}>
            <button
              type="button"
              className="item-popup__qty-btn"
              onClick={() => setQuantity((q) => Math.max(MIN_QUANTITY, q - 1))}
              disabled={quantity <= MIN_QUANTITY}
              aria-label={t('popupDecrease')}
            >
              −
            </button>
            <span className="item-popup__qty-value" aria-live="polite">{quantity}</span>
            <button
              type="button"
              className="item-popup__qty-btn"
              onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
              disabled={quantity >= MAX_QUANTITY}
              aria-label={t('popupIncrease')}
            >
              +
            </button>
          </div>

          <button className="item-popup__add-btn" onClick={handleAddToCart}>
            {t('popupAdd', { price: formatPrice(unitPriceCents * quantity) })}
          </button>
          <button className="item-popup__cancel-btn" onClick={onClose}>
            {t('popupCancel')}
          </button>
        </div>

      </div>
    </div>
  );
}