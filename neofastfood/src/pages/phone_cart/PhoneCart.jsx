import { useNavigate, Link } from 'react-router';
import PhoneScreen from '../../components/phone_components/phone_screen/PhoneScreen.jsx';
import { ArrowRightIcon, GroupIcon } from '../../components/phone_components/icons/PhoneIcons.jsx';
import { useCatalogue } from '../../data/useCatalogue';
import { usePhoneOrder } from '../../context/usePhoneOrder';
import { useCart } from '../../context/useCart';
import { formatPrice } from '../../utils/formatPrice';
import { getLineDetail } from '../../utils/cartLine';
import { buildCartLine, getPhoneLineTitle } from '../../utils/phoneCart';
import './PhoneCart.css';

const SUGGESTED_DESSERT_ID = 'dessert-005';

/** Figma « Smartphone - panier et validation » */
export default function PhoneCart() {
  const navigate = useNavigate();
  const { restaurant, confirmOrder } = usePhoneOrder();
  const { lines, totalCents, updateQuantity, addLine, clearCart } = useCart();
  const { items, menuOptions } = useCatalogue();

  const dessert = items.find((i) => i.id === SUGGESTED_DESSERT_ID);
  const hasDessert = lines.some((line) => line.itemId?.startsWith('dessert-'));
  const isEmpty = lines.length === 0;

  const validate = () => {
    confirmOrder(lines, totalCents);
    clearCart();
    navigate('/phone/code');
  };

  return (
    <PhoneScreen
      headerTone="red"
      header={
        <header className="phone-cart__header">
          <div className="phone-cart__nav">
            <Link to="/phone/catalogue">←  Catalogue</Link>
            <span>{restaurant.name.toUpperCase()}</span>
          </div>
          <p className="phone-cart__header-title">Votre précommande</p>
        </header>
      }
      footer={
        <div className="phone-cart__validation">
          <button type="button" className="phone-cta" onClick={validate} disabled={isEmpty}>
            Valider la précommande
            <ArrowRightIcon size={16} />
          </button>
          <p>Paiement sur place : à la borne ou au comptoir.</p>
        </div>
      }
    >
      <div className="phone-cart">
        <div className="phone-cart__title">
          <h1>{isEmpty ? 'Panier vide.' : 'Presque prêt.'}</h1>
          <p>{isEmpty ? 'Ajoutez quelques envies depuis le catalogue.' : 'Vérifiez votre panier avant de valider.'}</p>
        </div>

        {isEmpty ? (
          <Link to="/phone/catalogue" className="phone-cart__back">
            Retour au catalogue  →
          </Link>
        ) : (
          <section className="phone-cart__order" aria-label="Votre commande">
            <p className="phone-kicker phone-cart__kicker">Votre commande</p>

            <ul className="phone-cart__lines">
              {lines.map((line) => {
                const detail = getLineDetail(line, 'fr');
                const title = getPhoneLineTitle(line);
                return (
                  <li key={line.key} className="phone-cart__line">
                    <div className="phone-cart__line-details">
                      <p className="phone-cart__line-name">{title}</p>
                      {detail && <p className="phone-cart__line-detail">{line.name.fr} · {detail}</p>}
                      <div className="phone-cart__qty" role="group" aria-label={`Quantité de ${title}`}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(line.key, -1)}
                          aria-label={line.quantity === 1 ? `Retirer ${title}` : `Diminuer la quantité de ${title}`}
                        >
                          −
                        </button>
                        <span aria-live="polite">{line.quantity}</span>
                        <button
                          type="button"
                          className="phone-cart__qty-add"
                          onClick={() => updateQuantity(line.key, 1)}
                          aria-label={`Augmenter la quantité de ${title}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <p className="phone-cart__line-price">{formatPrice(line.unitPriceCents * line.quantity)}</p>
                  </li>
                );
              })}
            </ul>

            <div className="phone-cart__total">
              <span>Total estimé</span>
              <strong>{formatPrice(totalCents)}</strong>
            </div>
          </section>
        )}

        {!isEmpty && !hasDessert && dessert && (
          <section className="phone-cart__dessert">
            <div>
              <p className="phone-kicker">Une petite douceur ?</p>
              <p className="phone-cart__dessert-title">Pas encore de dessert dans votre panier.</p>
              <p className="phone-cart__dessert-item">
                {dessert.name.fr} · {formatPrice(Math.round(dessert.price * 100))}
              </p>
            </div>
            <button type="button" onClick={() => addLine(buildCartLine(dessert, 'single', menuOptions))}>
              + Ajouter
            </button>
          </section>
        )}

        <section className="phone-cart__group">
          <span className="phone-cart__group-icon"><GroupIcon /></span>
          <div>
            <p className="phone-cart__group-title">Vous mangez à plusieurs ?</p>
            <p>Après validation, partagez un code : vos amis ajoutent leurs envies à cette précommande.</p>
          </div>
        </section>
      </div>
    </PhoneScreen>
  );
}
