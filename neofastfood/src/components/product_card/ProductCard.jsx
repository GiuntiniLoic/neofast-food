import { formatPrice } from '../../utils/formatPrice';
import { getUnitPriceCents } from '../../utils/cartLine';
import { useCartItem } from '../../context/useCartItem';
import QuantityStepper from '../quantity_stepper/QuantityStepper';
import DietaryBadges from '../dietary_badges/DietaryBadges';
import './ProductCard.css';

const LABELS = {
  fr: { see: 'Voir', add: 'Ajouter au panier :', recommended: 'Recommandé' },
  en: { see: 'See', add: 'Add to cart:', recommended: 'Recommended' },
};

/**
 * ProductCard — Figma « Smartphone / Carte produit », shared by the
 * smartphone catalogue and the kiosk menu.
 * Shows a red « + » while the item is not in the cart, then a « − N + »
 * stepper with the quantity already in the cart (all variants together).
 *
 * Props:
 *   item         – item from item_list.json
 *   mode         – 'menu' | 'single' (price shown and variant added by « + »)
 *   menuOptions  – { sides, drinks } (default side / drink of a quick menu)
 *   lang         – 'fr' | 'en'
 *   onOpen       – () => void  open the details popup
 *   onAdded      – (item) => void  optional, after a quick add (e.g. a toast)
 */
export default function ProductCard({
  item,
  mode,
  menuOptions,
  lang = 'fr',
  isRecommended = false,
  onOpen,
  onAdded,
}) {
  const { quantity, add, remove } = useCartItem(item, mode, menuOptions);
  const name = item.name[lang] ?? item.name.fr;
  const description = item.description[lang] ?? item.description.fr;
  const l = LABELS[lang] ?? LABELS.fr;

  const handleAdd = () => {
    add();
    onAdded?.(item);
  };

  return (
    <article className={`product-card${quantity > 0 ? ' product-card--in-cart' : ''}`}>
      <DietaryBadges item={item} />
      <button type="button" className="product-card__open" onClick={onOpen} aria-label={`${l.see} ${name}`}>
        <div className="product-card__img-wrapper">
          <img
            className="product-card__img"
            src={item.image}
            alt=""
            loading="lazy"
            onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
          />
          {isRecommended && (
            <span className="product-card__badge">{l.recommended}</span>
          )}
        </div>
        <span className="product-card__name">{name}</span>
        <span className="product-card__desc">{description}</span>
      </button>
      <div className="product-card__bottom">
        <span className="product-card__price">{formatPrice(getUnitPriceCents(item, mode))}</span>
        {quantity > 0 ? (
          <QuantityStepper
            quantity={quantity}
            name={name}
            lang={lang}
            onDecrease={remove}
            onIncrease={handleAdd}
          />
        ) : (
          <button type="button" className="product-card__add" onClick={handleAdd} aria-label={`${l.add} ${name}`}>
            +
          </button>
        )}
      </div>
    </article>
  );
}
