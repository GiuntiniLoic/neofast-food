import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import PhoneScreen from '../../components/phone_components/phone_screen/PhoneScreen.jsx';
import NeoLogo from '../../components/phone_components/neo_logo/NeoLogo.jsx';
import ProductCard from '../../components/phone_components/product_card/ProductCard.jsx';
import ItemPopup from '../../components/menu/item_list/ItemPopup';
import { ArrowRightIcon, ChevronDownIcon, PinIcon } from '../../components/phone_components/icons/PhoneIcons.jsx';
import { useCatalogue } from '../../data/useCatalogue';
import { CUSTOMER_NAME } from '../../data/restaurants';
import { usePhoneOrder } from '../../context/usePhoneOrder';
import { useCart } from '../../context/useCart';
import { formatPrice } from '../../utils/formatPrice';
import { getUnitPriceCents } from '../../utils/cartLine';
import { buildCartLine, formatArticleCount } from '../../utils/phoneCart';
import './PhoneCatalogue.css';

const CATEGORIES = [
  { id: 'all', label: 'Nos menus' },
  { id: 'Burgers', label: 'Burgers' },
  { id: 'Drinks', label: 'Boissons' },
  { id: 'Desserts', label: 'Desserts' },
  { id: 'Snacks', label: 'Snacks' },
  { id: 'Salads', label: 'Salades' },
  { id: 'Shared', label: 'À partager' },
];

const SECTION_TITLES = {
  all: { title: 'Recommandé pour vous', subtitle: `D’après vos dernières commandes, ${CUSTOMER_NAME}` },
  Burgers: { title: 'Nos burgers', subtitle: 'Viande, volaille ou veggie — à vous de choisir' },
  Drinks: { title: 'Boissons', subtitle: 'Fraîches, chaudes, pétillantes…' },
  Desserts: { title: 'Desserts', subtitle: 'Pour finir en beauté' },
  Snacks: { title: 'Snacks & petites faims', subtitle: 'Pour grignoter ou accompagner' },
  Salads: { title: 'Salades', subtitle: 'Fraîcheur et légèreté au programme' },
  Shared: { title: 'À partager', subtitle: 'Gourmandise collective' },
};

/** Menus recommended on « Nos menus » (same order as the Figma). */
const RECOMMENDED_IDS = ['burger-001', 'burger-003', 'burger-005', 'burger-002', 'burger-010', 'burger-016'];
const OFFER_ITEM_ID = 'burger-001';

function getItems(items, categoryId) {
  if (categoryId === 'all') {
    return RECOMMENDED_IDS.map((id) => items.find((i) => i.id === id)).filter(Boolean);
  }
  return items.filter((item) => item.category === categoryId);
}

/** Figma « Smartphone - catalogue » */
export default function PhoneCatalogue() {
  const navigate = useNavigate();
  const { restaurant } = usePhoneOrder();
  const { addLine, totalCount, totalCents } = useCart();
  const { items, menuOptions } = useCatalogue();

  const [category, setCategory] = useState('all');
  const [popupItem, setPopupItem] = useState(null);
  const [toast, setToast] = useState(null);
  const productsRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const mode = category === 'all' ? 'menu' : 'single';
  const displayedItems = getItems(items, category);
  const { title, subtitle } = SECTION_TITLES[category];
  const offerItem = items.find((i) => i.id === OFFER_ITEM_ID);

  const showToast = (text) => {
    clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  };

  const quickAdd = (item) => {
    addLine(buildCartLine(item, mode, menuOptions));
    showToast(`${item.name.fr} ajouté au panier`);
  };

  const selectCategory = (id) => {
    setCategory(id);
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <PhoneScreen
      header={
        <header className="phone-catalogue__header">
          <NeoLogo />
          <button
            type="button"
            className="phone-catalogue__restaurant"
            onClick={() => navigate('/phone')}
            aria-label={`Retrait chez ${restaurant.name}, changer de restaurant`}
          >
            <span className="phone-catalogue__pin"><PinIcon /></span>
            <span className="phone-catalogue__restaurant-text">
              <span>Retrait chez</span>
              <strong>{restaurant.name}</strong>
            </span>
            <ChevronDownIcon />
          </button>
        </header>
      }
      footer={
        <div className="phone-cart-summary">
          <div>
            <p className="phone-cart-summary__label">Votre panier  ·  {formatArticleCount(totalCount)}</p>
            <p className="phone-cart-summary__total">{formatPrice(totalCents)}</p>
          </div>
          <button type="button" className="phone-cta phone-cta--compact" onClick={() => navigate('/phone/panier')}>
            Voir mon panier
            <ArrowRightIcon size={16} />
          </button>
        </div>
      }
    >
      <section className="phone-catalogue__welcome">
        <h1>À vous de vous régaler.</h1>
        <p>Précommande  ·  Choisissez vos envies</p>
      </section>

      <section className="phone-catalogue__offer">
        <div className="phone-catalogue__offer-text">
          <p className="phone-kicker">Le duo qui fait plaisir</p>
          <h2>Deux fois<br />plus gourmand.</h2>
          <p className="phone-catalogue__offer-detail">2 menus classiques</p>
          <button
            type="button"
            className="phone-catalogue__offer-btn"
            onClick={() => offerItem && setPopupItem(offerItem)}
          >
            Découvrir l’offre  →
          </button>
        </div>
        {offerItem && <img className="phone-catalogue__offer-img" src={offerItem.image} alt="Deux menus classiques" />}
      </section>

      <nav className="phone-catalogue__tabs" aria-label="Catégories" ref={productsRef}>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`phone-catalogue__tab${c.id === category ? ' phone-catalogue__tab--active' : ''}`}
            aria-pressed={c.id === category}
            onClick={() => selectCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </nav>

      <section className="phone-catalogue__products">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <div className="phone-catalogue__grid">
          {displayedItems.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              priceCents={getUnitPriceCents(item, mode)}
              onOpen={() => setPopupItem(item)}
              onQuickAdd={() => quickAdd(item)}
            />
          ))}
        </div>
      </section>

      {toast && (
        <p className="phone-catalogue__toast" role="status">{toast}</p>
      )}

      {popupItem && (
        <ItemPopup
          item={popupItem}
          menuOptions={menuOptions}
          defaultMode={mode === 'menu' || popupItem.id === OFFER_ITEM_ID ? 'menu' : 'single'}
          onClose={() => setPopupItem(null)}
        />
      )}
    </PhoneScreen>
  );
}
