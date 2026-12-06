import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './ItemList.css';
import ProductCard from '../../product_card/ProductCard';
import ItemPopup from './ItemPopup';
import { trackAddedItem, trackClickedItem } from '../../../utils/tracker';
import {
  scoreItemByTags,
  sortItemsByRecommendedTags,
  useRecommendedTags,
} from '../../../utils/globalRecommendations';

/**
 * ItemList — dumb display component, knows nothing about categories or the JSON file.
 *
 * Props:
 *   items           – array of item objects to display (filtered by parent)
 *   title           – section heading string
 *   subtitle        – optional sub-heading string
 *   menuOptions     – { sides, drinks }
 *   defaultMode     – 'menu' | 'single'
 *   recommendedTags – optional override tags (defaults to globalRecommendations)
 */
export default function ItemList({
  items = [],
  title,
  subtitle,
  menuOptions,
  defaultMode = 'single',
  recommendedTags: propRecommendedTags,
}) {
  const [selected, setSelected] = useState(null);
  const { i18n } = useTranslation();
  const lang = i18n.language;

  const globalTags = useRecommendedTags();
  const activeTags = propRecommendedTags ?? globalTags;

  const orderedItems = useMemo(
    () => sortItemsByRecommendedTags(items, activeTags),
    [items, activeTags],
  );

  if (orderedItems.length === 0) {
    return (
      <section className="item-list">
        {title && (
          <div className="item-list__header">
            <h2 className="item-list__title">{title}</h2>
            {subtitle && <p className="item-list__subtitle">{subtitle}</p>}
          </div>
        )}
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
          {lang === 'fr' ? 'Aucun article dans cette catégorie.' : 'No items in this category.'}
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="item-list">
        {title && (
          <div className="item-list__header">
            <h2 className="item-list__title">{title}</h2>
            {subtitle && <p className="item-list__subtitle">{subtitle}</p>}
          </div>
        )}

        <div className="item-list__track">
          {orderedItems.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              mode={defaultMode}
              menuOptions={menuOptions}
              lang={lang}
              isRecommended={scoreItemByTags(item, activeTags) > 0}
              onOpen={() => { trackClickedItem(item); setSelected(item); }}
              onAdded={(addedItem) => trackAddedItem(addedItem, { mode: defaultMode })}
            />
          ))}
        </div>
      </section>

      {selected && (
        <ItemPopup
          item={selected}
          menuOptions={menuOptions}
          defaultMode={defaultMode}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
