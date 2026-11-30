import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import './Menu.css';
import ScrollingMenu from '../../components/menu/scrolling_menu/ScrollingMenu';
import ItemList from '../../components/menu/item_list/ItemList';
import { CATEGORIES, SECTION_TITLES } from '../../data/categories';
import { useCatalogue } from '../../data/useCatalogue';
import GroupOrder from '../../components/menu/group_order/GroupOrder';
import GroupOrderPrompt from '../../components/menu/group_order/GroupOrderPrompt';
import OrderTypePrompt from '../../components/order/OrderTypePrompt';
import { useCart } from '../../context/useCart';
import { useOrderMode } from '../../context/useOrderMode';
import {
  getGroupOrderTriggerCategory,
  getRecommendations,
} from '../../utils/recommendations';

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

  const { items: allItems, menuOptions } = useCatalogue();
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