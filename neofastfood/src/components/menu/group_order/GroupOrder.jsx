import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../../context/useCart';
import { findProfile } from '../../../data/mockProfiles';
import { useDragScroll } from '../../../hooks/useDragScroll';
import { formatPrice } from '../../../utils/formatPrice';
import { getLineDetail, localize } from '../../../utils/cartLine';
import ProfileAvatar from '../../profile/ProfileAvatar';
import ItemList from '../item_list/ItemList';
import './GroupOrder.css';

/** Horizontal list of the cart lines, each tagged with its owner's avatar. */
function OrderTrack({ lines, itemsById, lang }) {
  const { updateQuantity } = useCart();
  const { ref, handlers } = useDragScroll();

  return (
    <ul ref={ref} className="group-order__track" {...handlers}>
      {lines.map((line) => {
        const item = itemsById.get(line.itemId);
        const name = localize(line.name, lang);
        const detail =
          getLineDetail(line, lang) ||
          (item ? localize(item.description, lang) : '');

        return (
          <li key={line.key} className="group-order__card">
            <div className="group-order__img-wrap">
              {item && (
                <img className="group-order__img" src={item.image} alt={name} draggable={false} />
              )}
              <span className="group-order__avatar">
                <ProfileAvatar profile={findProfile(line.ownerId)} size="sm" />
              </span>
            </div>
            <div className="group-order__body">
              <p className="group-order__name">{name}</p>
              <p className="group-order__detail">{detail}</p>
              <div className="group-order__bottom">
                <span className="group-order__price">
                  {formatPrice(line.unitPriceCents)}
                </span>
                <div className="group-order__stepper">
                  <button type="button" onClick={() => updateQuantity(line.key, -1)} aria-label="−">−</button>
                  <span>{line.quantity}</span>
                  <button
                    type="button"
                    className="group-order__plus"
                    onClick={() => updateQuantity(line.key, 1)}
                    aria-label="+"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * GroupOrder — content of the first tab in group mode.
 * Props:
 *   lines           – cart lines
 *   items           – whole catalogue (to find images)
 *   recommendations – items suggested below the order
 *   menuOptions     – forwarded to the item popup
 */
export default function GroupOrder({ lines, items, recommendations, menuOptions }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const itemsById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  return (
    <div className="group-order">
      {lines.length > 0 ? (
        <OrderTrack lines={lines} itemsById={itemsById} lang={lang} />
      ) : (
        <p className="group-order__empty">{t('groupEmpty')}</p>
      )}

      <ItemList
        items={recommendations}
        title={t('groupRecoTitle')}
        menuOptions={menuOptions}
        defaultMode="menu"
      />
    </div>
  );
}