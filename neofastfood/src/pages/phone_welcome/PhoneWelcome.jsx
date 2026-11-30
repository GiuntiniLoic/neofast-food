import "./PhoneWelcome.css";
import { useMemo, useState } from "react";
import { useNavigate } from 'react-router';
import PhoneScreen from "../../components/phone_components/phone_screen/PhoneScreen.jsx";
import NeoLogo from "../../components/phone_components/neo_logo/NeoLogo.jsx";
import RestaurantMap from "../../components/phone_components/restaurant_map/RestaurantMap.jsx";
import { AccountIcon, ArrowRightIcon, SearchIcon } from "../../components/phone_components/icons/PhoneIcons.jsx";
import { RESTAURANTS, DEFAULT_RESTAURANT_ID } from "../../data/restaurants";
import { usePhoneOrder } from "../../context/usePhoneOrder";

const SORTS = {
    distance: { label: "distance", compare: (a, b) => a.distanceMeters - b.distanceMeters },
    attente: { label: "attente", compare: (a, b) => a.waitMinutes - b.waitMinutes },
};

/** Lower-case, accent-free text for the search. */
const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Figma « Smartphone - choix du restaurant » */
export default function PhoneWelcome() {
    const navigate = useNavigate();
    const { restaurant, selectRestaurant } = usePhoneOrder();
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("distance");

    const visibleRestaurants = useMemo(() => {
        const q = normalize(query.trim());
        return RESTAURANTS
            .filter((r) => !q || normalize(`${r.name} ${r.address}`).includes(q))
            .sort(SORTS[sort].compare);
    }, [query, sort]);

    const toggleSort = () => setSort((s) => (s === "distance" ? "attente" : "distance"));

    return (
        <PhoneScreen
            footer={
                <button type="button" className="phone-cta" onClick={() => navigate("/phone/catalogue")}>
                    Commander chez {restaurant.name}
                    <ArrowRightIcon size={16} />
                </button>
            }
        >
            <div className="phone-welcome">
                <header className="phone-welcome__header">
                    <NeoLogo />
                    <button type="button" className="phone-welcome__account">
                        <AccountIcon />
                        Mon compte
                    </button>
                </header>

                <div className="phone-welcome__title">
                    <h1>Où allez-vous manger ?</h1>
                    <p>Choisissez votre NEO et commandez avant d’arriver.</p>
                </div>

                <label className="phone-welcome__search">
                    <SearchIcon />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Rechercher une adresse, une ville…"
                        aria-label="Rechercher une adresse, une ville"
                    />
                </label>

                <RestaurantMap
                    selectedId={restaurant.id}
                    onSelect={selectRestaurant}
                    onRecenter={() => selectRestaurant(DEFAULT_RESTAURANT_ID)}
                />

                <div className="phone-welcome__list-title">
                    <h2>{visibleRestaurants.length} NEO à proximité</h2>
                    <button type="button" onClick={toggleSort}>
                        Trier : {SORTS[sort].label}
                    </button>
                </div>

                <ul className="phone-welcome__list">
                    {visibleRestaurants.map((r) => {
                        const isSelected = r.id === restaurant.id;
                        return (
                            <li key={r.id}>
                                <button
                                    type="button"
                                    className={`restaurant-row${isSelected ? " restaurant-row--selected" : ""}`}
                                    onClick={() => selectRestaurant(r.id)}
                                    aria-pressed={isSelected}
                                >
                                    <span className="restaurant-row__infos">
                                        <span className="restaurant-row__name">{r.name}</span>
                                        <span className="restaurant-row__address">{r.address}</span>
                                        <span className="restaurant-row__meta">
                                            {r.distance} · {r.travel}  ·  Attente ~{r.waitMinutes} min
                                        </span>
                                    </span>
                                    <ArrowRightIcon />
                                </button>
                            </li>
                        );
                    })}
                    {visibleRestaurants.length === 0 && (
                        <li className="phone-welcome__empty">Aucun NEO ne correspond à « {query} ».</li>
                    )}
                </ul>
            </div>
        </PhoneScreen>
    );
}
