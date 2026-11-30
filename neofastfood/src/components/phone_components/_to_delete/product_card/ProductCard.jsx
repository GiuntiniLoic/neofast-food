import { formatPrice } from '../../../utils/formatPrice';
import './ProductCard.css';

/**
 * ProductCard — Figma « Smartphone / Carte produit » (170 × 201).
 *
 * Props:
 *   item        – item from item_list.json
 *   priceCents  – price to display (menu or single price, decided by the parent)
 *   onOpen      – () => void  open the details (popup)
 *   onQuickAdd  – () => void  the red « + » button
 */
export default function ProductCard({ item, priceCents, onOpen, onQuickAdd }) {
  const name = item.name.fr;

  return (
    <article className="product-card">
      <button type="button" className="product-card__open" onClick={onOpen} aria-label={`Voir ${name}`}>
        <img
          className="product-card__img"
          src={item.image}
          alt=""
          loading="lazy"
          onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
        />
        <span className="product-card__name">{name}</span>
        <span className="product-card__desc">{item.description.fr}</span>
      </button>
      <div className="product-card__bottom">
        <span className="product-card__price">{formatPrice(priceCents)}</span>
        <button
          type="button"
          className="product-card__add"
          onClick={onQuickAdd}
          aria-label={`Ajouter ${name} au panier`}
        >
          +
        </button>
      </div>
    </article>
  );
}
