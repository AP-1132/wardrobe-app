import { OUTFIT_SLOTS } from "../../utils/constants";

export default function OutfitDisplay({ outfit = {}, wardrobeItems = [] }) {
  const itemLookup = Object.fromEntries(wardrobeItems.map((i) => [i.id, i]));

  const pieces = OUTFIT_SLOTS.map((slot) => {
    const itemId = outfit[slot.field];
    const item = itemId ? itemLookup[itemId] || null : null;
    return { ...slot, item };
  }).filter((slot) => slot.item !== null);

  if (pieces.length === 0) {
    return (
      <div className="outfit-collage outfit-collage--empty">
        No clothing pieces selected yet.
      </div>
    );
  }

  return (
    <div className={`outfit-collage outfit-collage--count-${pieces.length}`}>
      {pieces.map((piece) => (
        <div key={piece.field} className="outfit-collage__tile">
          {piece.item.imageUrl ? (
            <img
              src={piece.item.imageUrl}
              alt={piece.item.name}
              loading="lazy"
            />
          ) : (
            <span className="outfit-collage__fallback">{piece.item.name}</span>
          )}
        </div>
      ))}
    </div>
  );
}
