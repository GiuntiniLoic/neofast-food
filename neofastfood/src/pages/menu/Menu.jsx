import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './Menu.css';
import ScrollingMenu from '../../components/menu/scrolling_menu/ScrollingMenu';
import ItemList from '../../components/menu/item_list/ItemList';
import { CATEGORIES, SECTION_TITLES } from '../../data/categories';
import { useCatalogue } from '../../data/useCatalogue';

/* ── Helpers ──────────────────────────────────────────────────────────── */
const FEATURED_IDS = ['burger-001', 'burger-002', 'burger-003', 'burger-005', 'burger-010', 'burger-016'];

function getItems(allItems, categoryId) {
  if (categoryId === 'all') {
    // Curated selection of menus (no standalone drinks or sides)
    return FEATURED_IDS.map((id) => allItems.find((i) => i.id === id)).filter(Boolean);
  }
  return allItems.filter((item) => item.category === categoryId);
}

/* ── Component ───────────────────────────────────────────────────────── */
export default function Menu() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language in { fr: 1, en: 1 } ? i18n.language : 'fr';

  const { items: allItems, menuOptions } = useCatalogue();
  const [activeCategory, setActiveCategory] = useState('all');

  const displayedItems = getItems(allItems, activeCategory);
  const { title, subtitle } = SECTION_TITLES[lang]?.[activeCategory] ?? {};

  /* Localise category tab labels */
  const categories = CATEGORIES.map((c) => ({
    ...c,
    label: c.label[lang] ?? c.label.fr,
  }));

  return (
    <main className="menu">

      {/* ── Brand header ───────────────────────────────── */}
      <div className="menu__brand">
        <p className="menu__brand-name">{t('brand')}</p>
        <p>{t('brandSub')}</p>
      </div>

      {/* ── Invite copy ────────────────────────────────── */}
      <div className="menu__intro">
        <p className="menu__intro-invite">{t('invite')}</p>
        <p className="menu__intro-details">{t('details')}</p>
      </div>

      {/* ── Scrollable category tabs ────────────────────── */}
      <ScrollingMenu
        categories={categories}
        active={activeCategory}
        onSelect={setActiveCategory}
      />

      {/* ── Item grid ──────────────────────────────────── */}
      <ItemList
        items={displayedItems}
        title={title}
        subtitle={subtitle}
        menuOptions={menuOptions}
        defaultMode={activeCategory === 'all' ? 'menu' : 'single'}
      />

    </main>
  );
}
