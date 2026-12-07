import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import PhoneScreen from '../../components/phone_components/phone_screen/PhoneScreen.jsx';
import NeoLogo from '../../components/phone_components/neo_logo/NeoLogo.jsx';
import OrderQrCode from '../../components/phone_components/qr_code/OrderQrCode.jsx';
import RestaurantMap from '../../components/phone_components/restaurant_map/RestaurantMap.jsx';
import { ArrowRightIcon, CopyIcon, ShareIcon } from '../../components/phone_components/icons/PhoneIcons.jsx';
import { USER_MAP_POSITION, formatDistance, getDistanceMeters } from '../../data/restaurants';
import { usePhoneOrder } from '../../context/usePhoneOrder';
import { formatPrice } from '../../utils/formatPrice';
import { getPhoneLineTitle } from '../../utils/phoneCart';
import '../phone_catalogue/PhoneCatalogue.css';
import './PhoneConfirmation.css';

/**
 * Friends who joined the group order (demo data of the Figma).
 * amountCents === null means « still choosing »: not validated yet.
 * mapX / mapY = where they are on the map drawing.
 */
const FRIENDS = [
  { id: 'lucie', name: 'Lucie', initial: 'L', items: 'Le Veggie', amountCents: 1090, tone: 'yellow', mapX: 66, mapY: 160 },
  { id: 'baptiste', name: 'Baptiste', initial: 'B', items: 'En train de choisir…', amountCents: null, tone: 'pink', mapX: 52, mapY: 44 },
];

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Figma « Smartphone - code et partage » */
export default function PhoneConfirmation() {
  const { restaurant, confirmedOrder, account } = usePhoneOrder();
  const [feedback, setFeedback] = useState(null); // 'link' | 'code' | 'error'
  const feedbackTimer = useRef(null);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  if (!confirmedOrder) {
    return (
      <PhoneScreen>
        <div className="phone-confirmation">
          <div className="phone-confirmation__title">
            <h1>Aucune précommande.</h1>
            <p>Choisissez un NEO et validez votre panier pour obtenir votre code.</p>
          </div>
          <Link to="/phone" className="phone-cta">Choisir un restaurant</Link>
        </div>
      </PhoneScreen>
    );
  }

  const { code, lines, totalCents } = confirmedOrder;
  // Name given at validation (account or guest first name)
  const customerName = confirmedOrder.customerName ?? account?.name ?? '';
  const shareUrl = `${window.location.origin}/phone?commande=${code}`;
  const myItems = lines.map(getPhoneLineTitle).join(', ');
  const participants = [
    { id: 'me', name: customerName ? `${customerName} (vous)` : 'Vous', initial: (customerName || 'Vous')[0].toUpperCase(), items: myItems, amountCents: totalCents, tone: 'red', ...USER_MAP_POSITION },
    ...FRIENDS,
  ];
  // Only people who validated their pre-order appear on the map
  const validated = participants
    .filter((p) => p.amountCents != null)
    .map((p) => ({ ...p, distance: formatDistance(getDistanceMeters(p, restaurant)) }));
  const stillChoosing = participants.filter((p) => p.amountCents == null);
  const groupTotal = participants.reduce((sum, p) => sum + (p.amountCents ?? 0), 0);

  const flash = (kind) => {
    clearTimeout(feedbackTimer.current);
    setFeedback(kind);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 2000);
  };

  const shareLink = async () => {
    const text = `Rejoins ma précommande chez ${restaurant.name} avec le code ${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Précommande NEO', text, url: shareUrl });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return; // the user closed the share sheet
      }
    }
    flash((await copyText(shareUrl)) ? 'link' : 'error');
  };

  const copyCode = async () => flash((await copyText(code)) ? 'code' : 'error');

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(restaurant.address)}`;

  return (
    <PhoneScreen
      footer={
        <div className="phone-cart-summary">
          <div>
            <p className="phone-cart-summary__label">Total du groupe</p>
            <p className="phone-cart-summary__total">{formatPrice(groupTotal)}</p>
          </div>
          <a className="phone-cta phone-cta--compact" href={directionsUrl} target="_blank" rel="noreferrer">
            Itinéraire vers NEO
            <ArrowRightIcon size={16} />
          </a>
        </div>
      }
    >
      <div className="phone-confirmation">
        <header className="phone-confirmation__header">
          <NeoLogo />
          <span className="phone-kicker phone-confirmation__status">Précommande validée</span>
        </header>

        <div className="phone-confirmation__title">
          <h1>{customerName ? `C’est noté, ${customerName} !` : 'C’est noté !'}</h1>
          <p>En arrivant, présentez ce code à la borne : votre commande s’y affichera.</p>
        </div>

        <section className="phone-confirmation__code" aria-label="Code de précommande">
          <p className="phone-kicker phone-confirmation__kicker">Votre code de précommande</p>
          <div className="phone-confirmation__code-row">
            <OrderQrCode value={code} />
            <div>
              <p className="phone-confirmation__code-value">{code}</p>
              <p className="phone-confirmation__code-place">{restaurant.name} · {restaurant.district}</p>
              <p className="phone-confirmation__code-validity">Valable aujourd’hui jusqu’à 23 h</p>
            </div>
          </div>
          <p className="phone-confirmation__help">Sur la borne, touchez « Scanner un QR code ».</p>
        </section>

        <section className="phone-confirmation__share">
          <h2>Commandez à plusieurs</h2>
          <p>Vos amis ajoutent leurs plats à la même précommande. Vous réglez ensemble à la borne.</p>
          <div className="phone-confirmation__share-actions">
            <button type="button" className="phone-confirmation__share-link" onClick={shareLink}>
              <ShareIcon />
              {feedback === 'link' ? 'Lien copié !' : 'Partager le lien'}
            </button>
            <button type="button" className="phone-confirmation__copy" onClick={copyCode}>
              <CopyIcon />
              {feedback === 'code' ? 'Code copié !' : 'Copier le code'}
            </button>
          </div>
          {feedback === 'error' && (
            <p className="phone-confirmation__error" role="alert">
              Copie impossible : notez le code {code}.
            </p>
          )}
        </section>

        <section className="phone-confirmation__map" aria-label="Le groupe sur la carte">
          <h2>Le groupe autour de {restaurant.name}</h2>
          <p>Où se trouvent ceux qui ont validé leur précommande.</p>
          <RestaurantMap
            restaurants={[restaurant]}
            selectedId={restaurant.id}
            people={validated}
            label={`Position du groupe par rapport à ${restaurant.name}`}
          />
          <ul className="phone-confirmation__map-legend">
            {validated.map((p) => (
              <li key={p.id}>
                <span className={`phone-confirmation__avatar phone-confirmation__avatar--${p.tone}`} aria-hidden="true">
                  {p.initial}
                </span>
                {p.name.replace(' (vous)', '')} · {p.distance}
              </li>
            ))}
          </ul>
          {stillChoosing.length > 0 && (
            <p className="phone-confirmation__map-waiting">
              {stillChoosing.map((p) => p.name).join(', ')} apparaîtr{stillChoosing.length > 1 ? 'ont' : 'a'} sur la carte après validation.
            </p>
          )}
        </section>

        <section className="phone-confirmation__participants">
          <h2>Dans cette précommande  ·  {participants.length} personnes</h2>
          <ul>
            {participants.map((p) => (
              <li key={p.id}>
                <span className={`phone-confirmation__avatar phone-confirmation__avatar--${p.tone}`} aria-hidden="true">
                  {p.initial}
                </span>
                <span className="phone-confirmation__person">
                  <strong>{p.name}</strong>
                  <span>{p.items}</span>
                </span>
                <span className="phone-confirmation__amount">
                  {p.amountCents == null ? '—' : formatPrice(p.amountCents)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PhoneScreen>
  );
}
