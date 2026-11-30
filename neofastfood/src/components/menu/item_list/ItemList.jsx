import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './ItemList.css';
import ItemSlot from './ItemSlot';
import ItemPopup from './ItemPopup';
import { trackClickedItem } from '../../../utils/tracker';

/**
 * ItemList — dumb display component, knows nothing about categories or the JSON file.
 *
 * Props:
 *   items    – array of item objects to display (filtered by parent)
 *   title    – section heading string
 *   subtitle – optional sub-heading string
 *   defaultMode - 'menu' | 'single'
 */
// signature
export default function ItemList({
  items = [],
  title,
  subtitle,
  menuOptions,
  defaultMode = 'single',
}) {
  const [selected, setSelected] = useState(null);
  const { i18n } = useTranslation();
  const lang = i18n.language;

  if (items.length === 0) {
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
          {items.map((item) => (
            <ItemSlot
              key={item.id}
              item={item}
              defaultMode={defaultMode}
              onClick={() => { trackClickedItem(item); setSelected(item); }}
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
