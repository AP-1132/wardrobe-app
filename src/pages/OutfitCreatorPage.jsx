import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useWardrobe } from "../hooks/useWardrobe";
import { useOutfits } from "../hooks/useOutfits";
import { CATEGORIES, OUTFIT_SLOTS } from "../utils/constants";
import Button from "../components/common/Button";
import CategorySelector from "../components/common/CategorySelector";
import ClothingGrid from "../components/wardrobe/ClothingGrid";
import OutfitDisplay from "../components/outfits/OutfitDisplay";

function OutfitCreatorForm({
  isEditing,
  outfitId,
  initialOutfit,
  wardrobeItems,
  createOutfit,
  updateOutfit,
}) {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("tops");
  const [outfitName, setOutfitName] = useState(initialOutfit?.name || "");
  const [selections, setSelections] = useState({
    headwearId: initialOutfit?.headwearId || "",
    topId: initialOutfit?.topId || "",
    jacketId: initialOutfit?.jacketId || "",
    pantsId: initialOutfit?.pantsId || "",
    shoeId: initialOutfit?.shoeId || "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeSlot = OUTFIT_SLOTS.find((s) => s.category === activeCategory);
  const categoryItems = wardrobeItems.filter(
    (item) => item.category === activeCategory,
  );
  const selectedIds = Object.values(selections).filter(Boolean);
  const itemLookup = Object.fromEntries(wardrobeItems.map((i) => [i.id, i]));

  const handleToggleItem = (item) => {
    const slot = OUTFIT_SLOTS.find((s) => s.category === item.category);
    if (!slot) return;

    setSelections((prev) => ({
      ...prev,
      [slot.field]: prev[slot.field] === item.id ? "" : item.id,
    }));
  };

  const handleClearSlot = (slotField) => {
    setSelections((prev) => ({ ...prev, [slotField]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = outfitName.trim();
    if (!trimmedName) {
      setError("Please enter an outfit name.");
      return;
    }

    if (selectedIds.length === 0) {
      setError("Please select at least one piece for your outfit.");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        name: trimmedName,
        ...selections,
      };

      if (isEditing) {
        await updateOutfit(outfitId, payload);
        navigate(`/outfits/${outfitId}`);
      } else {
        await createOutfit(payload);
        navigate("/outfits", {
          state: { banner: `${trimmedName} Saved` },
        });
      }
    } catch (err) {
      console.error("Failed to save outfit:", err);
      setError("Failed to save outfit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="outfit-creator" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <div className="outfit-creator__layout">
        <div className="outfit-creator__left">
          <h2 className="outfit-creator__subheading">Choose your pieces</h2>

          <CategorySelector
            selectedCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            categories={CATEGORIES}
          />

          <p className="outfit-creator__helper">
            Choose one item per category. Selected pieces show a checkmark.
          </p>

          <ClothingGrid
            items={categoryItems}
            emptyMessage={`No ${activeCategory} in your wardrobe yet.`}
            selectable
            selectedIds={
              activeSlot && selections[activeSlot.field]
                ? [selections[activeSlot.field]]
                : []
            }
            onSelect={handleToggleItem}
            showActions={false}
          />
        </div>

        <aside className="outfit-creator__sidebar">
          <h2 className="outfit-creator__subheading">Your outfit</h2>

          <OutfitDisplay outfit={selections} wardrobeItems={wardrobeItems} />

          <div className="slot-rows">
            {OUTFIT_SLOTS.map((slot) => {
              const selectedItem = selections[slot.field]
                ? itemLookup[selections[slot.field]]
                : null;
              const isOptional =
                slot.category === "headwear" || slot.category === "jackets";

              return (
                <div key={slot.field} className="slot-row">
                  <button
                    type="button"
                    className="slot-row__main"
                    onClick={() => setActiveCategory(slot.category)}
                  >
                    <div className="slot-row__thumb">
                      {selectedItem?.imageUrl ? (
                        <img
                          src={selectedItem.imageUrl}
                          alt={selectedItem.name}
                        />
                      ) : (
                        <span>+</span>
                      )}
                    </div>
                    <div className="slot-row__text">
                      <span className="slot-row__label">
                        {slot.label}
                        {isOptional ? " · optional" : ""}
                      </span>
                      <span className="slot-row__name">
                        {selectedItem ? selectedItem.name : "Select an item"}
                      </span>
                    </div>
                  </button>

                  {selectedItem && (
                    <button
                      type="button"
                      className="slot-row__remove"
                      onClick={() => handleClearSlot(slot.field)}
                      aria-label={`Remove ${selectedItem.name}`}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="form-group">
            <label htmlFor="outfit-name" className="form-label">
              Outfit Name
            </label>
            <input
              id="outfit-name"
              type="text"
              className="form-input"
              placeholder="e.g., Fall Weekend"
              value={outfitName}
              disabled={isSubmitting}
              onChange={(event) => setOutfitName(event.target.value)}
              required
            />
          </div>

          <div className="form-actions form-actions--left">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Update Outfit"
                  : "Save Outfit"}
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                navigate(isEditing ? `/outfits/${outfitId}` : "/outfits")
              }
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </aside>
      </div>
    </form>
  );
}

export default function OutfitCreatorPage() {
  const { outfitId } = useParams();
  const isEditing = Boolean(outfitId);

  const { items: wardrobeItems, loading: wardrobeLoading } = useWardrobe();
  const {
    outfits,
    loading: outfitsLoading,
    createOutfit,
    updateOutfit,
  } = useOutfits();

  const existingOutfit = isEditing
    ? outfits.find((outfit) => outfit.id === outfitId) || null
    : null;

  if (wardrobeLoading || (isEditing && outfitsLoading)) {
    return (
      <section className="page-container">
        <div className="page-loading" role="status" aria-live="polite">
          Loading outfit creator...
        </div>
      </section>
    );
  }

  if (isEditing && !outfitsLoading && !existingOutfit) {
    return (
      <section className="page-container">
        <div className="page-empty">
          <h1>Outfit Not Found</h1>
          <p>This saved outfit could not be found.</p>
          <Link to="/outfits">
            <Button variant="secondary">← Back to Outfits</Button>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            {isEditing ? "Edit Outfit" : "Create Outfit"}
          </h1>
          <p className="page-header__subtitle">
            Build an outfit using pieces from your wardrobe.
          </p>
        </div>
      </div>

      <div className="page-back-row">
        <Link to="/outfits">
          <Button variant="secondary" size="sm">
            ← Back to Outfits
          </Button>
        </Link>
      </div>

      <OutfitCreatorForm
        key={outfitId || "new"}
        isEditing={isEditing}
        outfitId={outfitId}
        initialOutfit={existingOutfit}
        wardrobeItems={wardrobeItems}
        createOutfit={createOutfit}
        updateOutfit={updateOutfit}
      />
    </section>
  );
}
