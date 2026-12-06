import { useTranslation } from 'react-i18next';
import { formatPrice } from '../../../utils/formatPrice';
import { getUnitPriceCents } from '../../../utils/cartLine';

/**
 * ItemSlot — a single menu card
 * Props:
 *   item        – one item object from item_list.json
 *   defaultMode – 'menu' | 'single' (decides which price is displayed)
 *   onClick     – () => void  (open the popup)
 */
export default function ItemSlot({ item, defaultMode, onClick }) {
  const { i18n } = useTranslation();
  const lang = i18n.language in item.name ? i18n.language : 'fr';

  return (
    <article
      className="item-slot"
      onClick={onClick}
      tabIndex={0}
      role="button"
      aria-label={item.name[lang]}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
    >
      <img
        className="item-slot__img"
        src={item.image}
        alt={item.name[lang]}
        loading="lazy"
        onError={(e) => { e.currentTarget.src = 'https://placehold.co/300x225?text=No+image'; }}
      />
      <div className="item-slot__body">
        <span className="item-slot__name">{item.name[lang]}</span>
        <span className="item-slot__desc">{item.description[lang]}</span>
        <span className="item-slot__price">
          {formatPrice(getUnitPriceCents(item, defaultMode))}
        </span>
      </div>
    </article>
  );
}