import fondDeCarte from "../../../assets/phone_map/fond-de-carte.svg";
import repere from "../../../assets/phone_map/repere.svg";
import repereSelectionne from "../../../assets/phone_map/repere-selectionne.svg";
import votrePosition from "../../../assets/phone_map/votre-position.svg";
import iconeRecentrer from "../../../assets/phone_map/icone-recentrer.svg";
import { RESTAURANTS, USER_MAP_POSITION } from "../../../data/restaurants";
import "./RestaurantMap.css";

// The map drawing is 353 × 200 (Figma frame "Carte des NEO à proximité").
// Positions are given in those units and converted to % so the card can scale.
const MAP_W = 353;
const MAP_H = 200;

const pct = (value, total) => `${(value / total) * 100}%`;

/**
 * RestaurantMap — Figma « Carte des NEO à proximité ».
 *
 * Props:
 *   restaurants  – restaurants to pin (default: all)
 *   selectedId   – highlighted restaurant (big pin + label)
 *   onSelect     – (id) => void; without it the pins are not clickable
 *   onRecenter   – () => void; without it the recenter button is hidden
 *   people       – optional [{ id, name, initial, tone, mapX, mapY, distance }]:
 *                  avatars linked to the selected restaurant by a dotted line.
 *                  When given, they replace the « Votre position » dot.
 *   label        – accessible name of the map
 */
export default function RestaurantMap({
    restaurants = RESTAURANTS,
    selectedId,
    onSelect,
    onRecenter,
    people,
    label = "Carte des NEO à proximité",
}) {
    const selected = restaurants.find((r) => r.id === selectedId);
    // Put the label on the left of the pin when the pin is on the right side of the map
    const labelOnLeft = selected && selected.mapX > MAP_W * 0.6;

    return (
        <div className="restaurant-map" role="group" aria-label={label}>
            <img className="restaurant-map__background" src={fondDeCarte} alt="" />

            {people && selected && (
                <svg
                    className="restaurant-map__routes"
                    viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    {people.map((p) => (
                        <line
                            key={p.id}
                            x1={p.mapX}
                            y1={p.mapY}
                            x2={selected.mapX}
                            y2={selected.mapY - 6}
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                </svg>
            )}

            {!people && (
                <img
                    className="restaurant-map__user"
                    src={votrePosition}
                    alt="Votre position"
                    style={{ left: pct(USER_MAP_POSITION.mapX, MAP_W), top: pct(USER_MAP_POSITION.mapY, MAP_H) }}
                />
            )}

            {restaurants.map((r) => {
                const isSelected = r.id === selectedId;
                const className = `restaurant-map__pin${isSelected ? " restaurant-map__pin--selected" : ""}`;
                const style = { left: pct(r.mapX, MAP_W), top: pct(r.mapY, MAP_H) };
                const pin = <img src={isSelected ? repereSelectionne : repere} alt="" />;
                if (!onSelect) {
                    return (
                        <span key={r.id} className={`${className} restaurant-map__pin--static`} style={style} role="img" aria-label={r.name}>
                            {pin}
                        </span>
                    );
                }
                return (
                    <button
                        key={r.id}
                        type="button"
                        className={className}
                        style={style}
                        onClick={() => onSelect(r.id)}
                        aria-pressed={isSelected}
                        aria-label={`${r.name}, ${r.distance}`}
                    >
                        {pin}
                    </button>
                );
            })}

            {people?.map((p) => (
                <span
                    key={p.id}
                    className={`restaurant-map__person restaurant-map__person--${p.tone}`}
                    style={{ left: pct(p.mapX, MAP_W), top: pct(p.mapY, MAP_H) }}
                    role="img"
                    aria-label={`${p.name}, à ${p.distance} du restaurant`}
                >
                    {p.initial}
                </span>
            ))}

            {selected && (
                <div
                    className={`restaurant-map__label${labelOnLeft ? " restaurant-map__label--left" : ""}`}
                    style={{ left: pct(selected.mapX, MAP_W), top: pct(selected.mapY, MAP_H) }}
                >
                    <span className="restaurant-map__label-name">{selected.name}</span>
                    {!people && <span className="restaurant-map__label-distance">{selected.distance}</span>}
                </div>
            )}

            {onRecenter && (
                <button
                    type="button"
                    className="restaurant-map__recenter"
                    onClick={onRecenter}
                    aria-label="Recentrer la carte"
                >
                    <img src={iconeRecentrer} alt="" />
                </button>
            )}
        </div>
    );
}
