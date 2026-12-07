import { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import PhoneScreen from '../../components/phone_components/phone_screen/PhoneScreen.jsx';
import { ArrowRightIcon, GroupIcon } from '../../components/phone_components/icons/PhoneIcons.jsx';
import { useCatalogue } from '../../data/useCatalogue';
import { usePhoneOrder } from '../../context/usePhoneOrder';
import { useCart } from '../../context/useCart';
import { formatPrice } from '../../utils/formatPrice';
import { buildCartLine, getLineDetail } from '../../utils/cartLine';
import { getPhoneLineTitle } from '../../utils/phoneCart';
import QuantityStepper from '../../components/quantity_stepper/QuantityStepper';
import { MAX_GUEST_NAME_LENGTH } from '../../data/account';
import './PhoneCart.css';

const SUGGESTED_FOOD_ID = 'dessert-005';

/** Figma « Smartphone - panier et validation » */
export default function PhoneCart() {
  const navigate = useNavigate();
  const { restaurant, confirmOrder, account, guestName } = usePhoneOrder();
  const { lines, totalCents, updateQuantity, addLine, clearCart } = useCart();
  const { items } = useCatalogue();

  const dessert = items.find((i) => i.id === SUGGESTED_FOOD_ID);
  const hasDessert = lines.some((line) => line.itemId?.startsWith('dessert-'));
  const isEmpty = lines.length === 0;

  // Guests (not signed in) give a first name: shown at the kiosk and to friends
  const isGuest = !account;
  const [name, setName] = useState(guestName);
  const [nameError, setNameError] = useState(false);
  const nameInput = useRef(null);

  const validate = () => {
    const customerName = isGuest ? name.trim() : account.name;
    if (!customerName) {
      setNameError(true);
      nameInput.current?.focus();
      nameInput.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    confirmOrder(lines, totalCents, customerName);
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
                      <QuantityStepper
                        quantity={line.quantity}
                        name={title}
                        onDecrease={() => updateQuantity(line.key, -1)}
                        onIncrease={() => updateQuantity(line.key, 1)}
                      />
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
            <button type="button" onClick={() => addLine(buildCartLine({ item: dessert, mode: 'single', quantity: 1 }))}>
              + Ajouter
            </button>
          </section>
        )}

        {!isEmpty && isGuest && (
          <section className="phone-cart__name">
            <label htmlFor="phone-cart-name" className="phone-kicker">Votre prénom</label>
            <p>Vous n’êtes pas connecté : indiquez un prénom pour retrouver votre commande à la borne.</p>
            <input
              id="phone-cart-name"
              ref={nameInput}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim()) setNameError(false);
              }}
              placeholder="Ex. : Camille"
              autoComplete="given-name"
              maxLength={MAX_GUEST_NAME_LENGTH}
              aria-invalid={nameError}
              aria-describedby={nameError ? 'phone-cart-name-error' : undefined}
              className={nameError ? 'phone-cart__name-input--error' : undefined}
            />
            {nameError && (
              <p id="phone-cart-name-error" className="phone-cart__name-error" role="alert">
                Indiquez votre prénom pour valider la précommande.
              </p>
            )}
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
