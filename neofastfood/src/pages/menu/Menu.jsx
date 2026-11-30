import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import './Menu.css';
import ScrollingMenu from '../../components/menu/scrolling_menu/ScrollingMenu';
import ItemList from '../../components/menu/item_list/ItemList';
import GroupOrder from '../../components/menu/group_order/GroupOrder';
import GroupOrderPrompt from '../../components/menu/group_order/GroupOrderPrompt';
import OrderTypePrompt from '../../components/order/OrderTypePrompt';
import { useCart } from '../../context/useCart';
import { useOrderMode } from '../../context/useOrderMode';
import {
  getGroupOrderTriggerCategory,
  getRecommendations,
} from '../../utils/recommendations';

/* ── Category definitions ─────────────────────────────────────────────── */
const CATEGORIES = [
  { id: 'all', label: { fr: 'Nos menus', en: 'All menus' }, groupLabel: { fr: 'Votre commande', en: 'Your order' } },
  { id: 'Burgers',  label: { fr: 'Burgers',       en: 'Burgers'    } },
  { id: 'Snacks',   label: { fr: 'Snacks',        en: 'Snacks'     } },
  { id: 'Drinks',   label: { fr: 'Boissons',      en: 'Drinks'     } },
  { id: 'Salads',   label: { fr: 'Salades',       en: 'Salads'     } },
  { id: 'Desserts', label: { fr: 'Desserts',      en: 'Desserts'   } },
  { id: 'Shared',   label: { fr: 'À partager',    en: 'To share'   } },
];

const SECTION_TITLES = {
  fr: {
    all:      { title: 'Les incontournables',   subtitle: 'Menu = burger + frites + boisson' },
    Burgers:  { title: 'Nos burgers',           subtitle: 'Viande, volaille ou veggie — à vous de choisir' },
    Snacks:   { title: 'Snacks & petites faims',subtitle: 'Pour grignoter ou accompagner' },
    Drinks:   { title: 'Boissons',              subtitle: 'Fraîches, chaudes, pétillantes…' },
    Salads:   { title: 'Salades',               subtitle: 'Fraîcheur et légèreté au programme' },
    Desserts: { title: 'Desserts',              subtitle: 'Pour finir en beauté' },
    Shared:   { title: 'À partager',            subtitle: 'Gourmandise collective' },
  },
  en: {
    all:      { title: 'The must-haves',        subtitle: 'Menu = burger + fries + drink' },
    Burgers:  { title: 'Our burgers',           subtitle: 'Beef, chicken or veggie — you choose' },
    Snacks:   { title: 'Snacks & bites',        subtitle: 'For nibbling or as a side' },
    Drinks:   { title: 'Drinks',                subtitle: 'Cold, sparkling, or boosted…' },
    Salads:   { title: 'Salads',                subtitle: 'Light and fresh' },
    Desserts: { title: 'Desserts',              subtitle: 'End on a sweet note' },
    Shared:   { title: 'To share',              subtitle: 'Group indulgence' },
  },
};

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
  const navigate = useNavigate();
  const { lines } = useCart();
  const {
    isGroup,
    orderType,
    setOrderType,
    groupPromptShown,
    groupPromptOpen,
    markGroupPromptShown,
    dismissGroupPrompt,
    switchToGroup,
  } = useOrderMode();
  const lang = i18n.language in { fr: 1, en: 1 } ? i18n.language : 'fr';

  const [allItems, setAllItems] = useState([]);
  const [menuOptionIds, setMenuOptionIds] = useState({ sides: [], drinks: [] });
  const [activeCategory, setActiveCategory] = useState('all');
  const [isOrderTypePromptOpen, setIsOrderTypePromptOpen] = useState(false);

  /* Fetch the item catalogue once on mount */
  useEffect(() => {
    fetch('/item_list.json')
      .then((r) => r.json())
      .then((data) => {
        setAllItems(data.items ?? []);
        setMenuOptionIds(data.menuOptions ?? { sides: [], drinks: [] });
      })
      .catch((err) => console.error('Failed to load item_list.json', err));
  }, []);

  /* Resolve menu option ids into full item objects */
  const menuOptions = useMemo(() => {
    const resolve = (ids) =>
      ids.map((id) => allItems.find((item) => item.id === id)).filter(Boolean);
    return {
      sides: resolve(menuOptionIds.sides ?? []),
      drinks: resolve(menuOptionIds.drinks ?? []),
    };
  }, [allItems, menuOptionIds]);

  /* Suggestions follow the cart content (group mode only) */
  const recommendations = useMemo(
    () => (isGroup ? getRecommendations({ items: allItems, lines, featuredIds: FEATURED_IDS }) : []),
    [isGroup, allItems, lines],
  );

  useEffect(() => {
    if (isGroup || groupPromptShown) return;
    const triggerCategory = getGroupOrderTriggerCategory({ items: allItems, lines });
    if (triggerCategory) markGroupPromptShown();
  }, [allItems, lines, isGroup, groupPromptShown, markGroupPromptShown]);

  const isGroupOrderTab = isGroup && activeCategory === 'all';
  const displayedItems = getItems(allItems, activeCategory);
  const { title, subtitle } = SECTION_TITLES[lang]?.[activeCategory] ?? {};

  /* Localise category tab labels ("Votre commande" in group mode) */
  const categories = CATEGORIES.map((c) => {
    const labels = isGroup && c.groupLabel ? c.groupLabel : c.label;
    return { ...c, label: labels[lang] ?? labels.fr };
  });

  return (
    <main className="menu">

      {/* ── Brand header (+ add a person in group mode) ─── */}
      <header className="menu__header">
        <div className="menu__brand">
          <p className="menu__brand-name">{t('brand')}</p>
          <p>{t('brandSub')}</p>
        </div>
        <div className="menu__header-actions">
          {orderType && (
            <button
              type="button"
              className="menu__order-type"
              onClick={() => setIsOrderTypePromptOpen(true)}
            >
              {t(orderType === 'onsite' ? 'orderTypeOnsite' : 'orderTypeTakeaway')}
            </button>
          )}
          {isGroup && (
            <button
              type="button"
              className="menu__add-person"
              onClick={() => navigate('/scan')}
            >
              {t('addPerson')}
            </button>
          )}
        </div>
      </header>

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

      {/* ── Content ────────────────────────────────────── */}
      {isGroupOrderTab ? (
        <GroupOrder
          lines={lines}
          items={allItems}
          recommendations={recommendations}
          menuOptions={menuOptions}
        />
      ) : (
        <ItemList
          items={displayedItems}
          title={title}
          subtitle={subtitle}
          menuOptions={menuOptions}
          defaultMode={activeCategory === 'all' ? 'menu' : 'single'}
        />
      )}

      {groupPromptOpen && (
        <GroupOrderPrompt
          onAccept={() => {
            dismissGroupPrompt();
            setActiveCategory('all');
            switchToGroup();
          }}
          onDismiss={dismissGroupPrompt}
        />
      )}

      {(!orderType || isOrderTypePromptOpen) && (
        <OrderTypePrompt
          orderType={orderType}
          onSelect={(value) => {
            setOrderType(value);
            setIsOrderTypePromptOpen(false);
          }}
          onDismiss={() => setIsOrderTypePromptOpen(false)}
        />
      )}

    </main>
  );
}