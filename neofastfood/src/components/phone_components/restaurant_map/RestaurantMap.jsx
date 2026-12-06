import fondDeCarte from "../../../assets/phone_map/fond-de-carte.svg";
import repere from "../../../assets/phone_map/repere.svg";
import repereSelectionne from "../../../assets/phone_map/repere-selectionne.svg";
import votrePosition from "../../../assets/phone_map/votre-position.svg";
import iconeRecentrer from "../../../assets/phone_map/icone-recentrer.svg";
import { RESTAURANTS } from "../../../data/restaurants";
import "./RestaurantMap.css";

// The map drawing is 353 × 200 (Figma frame "Carte des NEO à proximité").
// Positions are given in those units and converted to % so the card can scale.
const MAP_W = 353;
const MAP_H = 200;

const USER_POSITION = { x: 213, y: 127 };

const pct = (value, total) => `${(value / total) * 100}%`;

export default function RestaurantMap({
    restaurants = RESTAURANTS,
    selectedId,
    onSelect,
    onRecenter,
}) {
    const selected = restaurants.find((r) => r.id === selectedId);
    // Put the label on the left of the pin when the pin is on the right side of the map
    const labelOnLeft = selected && selected.mapX > MAP_W * 0.6;

    return (
        <div className="restaurant-map" role="group" aria-label="Carte des NEO à proximité">
            <img className="restaurant-map__background" src={fondDeCarte} alt="" />

            <img
                className="restaurant-map__user"
                src={votrePosition}
                alt="Votre position"
                style={{ left: pct(USER_POSITION.x, MAP_W), top: pct(USER_POSITION.y, MAP_H) }}
            />

            {restaurants.map((r) => {
                const isSelected = r.id === selectedId;
                return (
                    <button
                        key={r.id}
                        type="button"
                        className={`restaurant-map__pin${isSelected ? " restaurant-map__pin--selected" : ""}`}
                        style={{ left: pct(r.mapX, MAP_W), top: pct(r.mapY, MAP_H) }}
                        onClick={() => onSelect?.(r.id)}
                        aria-pressed={isSelected}
                        aria-label={`${r.name}, ${r.distance}`}
                    >
                        <img src={isSelected ? repereSelectionne : repere} alt="" />
                    </button>
                );
            })}

            {selected && (
                <div
                    className={`restaurant-map__label${labelOnLeft ? " restaurant-map__label--left" : ""}`}
                    style={{ left: pct(selected.mapX, MAP_W), top: pct(selected.mapY, MAP_H) }}
                >
                    <span className="restaurant-map__label-name">{selected.name}</span>
                    <span className="restaurant-map__label-distance">{selected.distance}</span>
                </div>
            )}

            <button
                type="button"
                className="restaurant-map__recenter"
                onClick={onRecenter}
                aria-label="Recentrer la carte"
            >
                <img src={iconeRecentrer} alt="" />
            </button>
        </div>
    );
}
