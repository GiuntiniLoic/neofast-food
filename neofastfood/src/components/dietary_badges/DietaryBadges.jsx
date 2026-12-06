import './DietaryBadges.css';

// Icon attributions (not rendered):
// Vegan: https://www.flaticon.com/free-icons/vegan - Chelpanoff - Flaticon
// Gluten free: https://www.flaticon.com/free-icons/gluten-free - revolutionizzed_1 - Flaticon

export function hasVeganTag(item) {
  return item.tags?.some((tag) => tag.toLowerCase() === 'vegan');
}

export function hasGlutenFreeTag(item) {
  return item.tags?.some((tag) => tag.toLowerCase() === 'sans-gluten');
}

export default function DietaryBadges({ item, size = 'card' }) {
  const vegan = hasVeganTag(item);
  const glutenFree = hasGlutenFreeTag(item);
  if (!vegan && !glutenFree) return null;

  return (
    <div className={`dietary-badges dietary-badges--${size}`} aria-label="Dietary information">
      {vegan && (
        <img
          className="dietary-badge"
          src="/dietary/vegan.svg"
          alt="Vegan"
          title="Vegan"
        />
      )}
      {glutenFree && (
        <img
          className="dietary-badge"
          src="/dietary/gluten-free.svg"
          alt="Gluten free"
          title="Gluten free"
        />
      )}
    </div>
  );
}
