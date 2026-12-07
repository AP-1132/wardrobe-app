import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWardrobe } from "../hooks/useWardrobe";
import { useOutfits } from "../hooks/useOutfits";
import { EMPTY_OUTFIT_SELECTIONS, OUTFIT_SLOTS } from "../utils/constants";
import { generateRandomOutfit } from "../utils/randomOutfit";
import Button from "../components/common/Button";
import ClothingGrid from "../components/wardrobe/ClothingGrid";

const GENERATOR_SLOT_ORDER = [
  { field: "topId", category: "tops", label: "Top" },
  { field: "pantsId", category: "pants", label: "Pants" },
  { field: "shoeId", category: "shoes", label: "Shoes" },
  { field: "jacketId", category: "jackets", label: "Jacket" },
  { field: "headwearId", category: "headwear", label: "Headwear" },
];

const DEFAULT_ENABLED_SLOTS = {
  topId: true,
  pantsId: true,
  shoeId: true,
  jacketId: true,
  headwearId: true,
};

const DEFAULT_LOCKED_SLOTS = {
  topId: false,
  pantsId: false,
  shoeId: false,
  jacketId: false,
  headwearId: false,
};

export default function RandomGeneratorPage() {
  const navigate = useNavigate();
  const { items: wardrobeItems, loading } = useWardrobe();
  const { createOutfit } = useOutfits();

  const [enabledSlots, setEnabledSlots] = useState(DEFAULT_ENABLED_SLOTS);
  const [lockedSlots, setLockedSlots] = useState(DEFAULT_LOCKED_SLOTS);
  const [generatedOutfit, setGeneratedOutfit] = useState(
    EMPTY_OUTFIT_SELECTIONS,
  );
  const [hasGenerated, setHasGenerated] = useState(false);

  const [pickerSlot, setPickerSlot] = useState(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const itemLookup = Object.fromEntries(wardrobeItems.map((i) => [i.id, i]));

  const handleToggleCategory = (slotField) => {
    setEnabledSlots((prev) => {
      const next = !prev[slotField];
      if (!next) {
        setGeneratedOutfit((curr) => ({ ...curr, [slotField]: "" }));
        setLockedSlots((curr) => ({ ...curr, [slotField]: false }));
      }
      return { ...prev, [slotField]: next };
    });
  };

  const handlePickLockedItem = (item) => {
    if (!pickerSlot) return;
    setGeneratedOutfit((prev) => ({ ...prev, [pickerSlot.field]: item.id }));
    setLockedSlots((prev) => ({ ...prev, [pickerSlot.field]: true }));
    setPickerSlot(null);
    setPickerSearch("");
  };

  const handleToggleLock = (slotField) => {
    setLockedSlots((prev) => ({
      ...prev,
      [slotField]: !prev[slotField],
    }));
  };

  const handleClearLocked = (slotField) => {
    setLockedSlots((prev) => ({ ...prev, [slotField]: false }));
    setGeneratedOutfit((prev) => ({ ...prev, [slotField]: "" }));
  };

  const handleGenerate = () => {
    setError("");
    if (!Object.values(enabledSlots).some(Boolean)) {
      setError("Please select at least one category to include.");
      return;
    }

    const result = generateRandomOutfit({
      wardrobeItems,
      enabledSlots,
      lockedSlots,
      currentOutfit: generatedOutfit,
    });

    setGeneratedOutfit(result);
    setHasGenerated(true);
  };

  const handleSaveGenerated = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = outfitName.trim();
    if (!trimmedName) {
      setError("Please enter a name for this outfit.");
      return;
    }

    try {
      setIsSaving(true);
      await createOutfit({
        name: trimmedName,
        ...generatedOutfit,
      });
      navigate("/outfits", {
        state: { banner: `${trimmedName} Saved` },
      });
    } catch (err) {
      console.error("Failed to save generated outfit:", err);
      setError("Failed to save outfit. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="page-container">
        <div className="page-loading" role="status" aria-live="polite">
          Loading your wardrobe...
        </div>
      </section>
    );
  }

  const generatedPieces = OUTFIT_SLOTS.map((slot) => ({
    ...slot,
    item: generatedOutfit[slot.field]
      ? itemLookup[generatedOutfit[slot.field]] || null
      : null,
  })).filter((slot) => slot.item !== null);

  const pickerItems = pickerSlot
    ? wardrobeItems.filter(
        (item) =>
          item.category === pickerSlot.category &&
          item.name.toLowerCase().includes(pickerSearch.toLowerCase()),
      )
    : [];

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Generate Outfit</h1>
          <p className="page-header__subtitle">
            Create a random combination using pieces from your wardrobe.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <div className="generator-layout">
        {/* Left Controls Column */}
        <div className="generator-layout__controls">
          <div className="info-card">
            <h2 className="info-card__heading">Outfit Options</h2>
            <p className="info-card__sub">Choose the categories to include.</p>

            <div className="checkbox-list">
              {GENERATOR_SLOT_ORDER.map((slot) => (
                <label key={slot.field} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={enabledSlots[slot.field]}
                    onChange={() => handleToggleCategory(slot.field)}
                  />
                  <span>{slot.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="info-card">
            <h2 className="info-card__heading">Lock an Item</h2>
            <p className="info-card__sub">
              Choose any pieces you already know you want to wear.
            </p>

            <div className="lock-list">
              {GENERATOR_SLOT_ORDER.filter(
                (slot) => enabledSlots[slot.field],
              ).map((slot) => {
                const isLocked = lockedSlots[slot.field];
                const lockedItem =
                  isLocked && generatedOutfit[slot.field]
                    ? itemLookup[generatedOutfit[slot.field]]
                    : null;

                return (
                  <div key={slot.field} className="lock-list__group">
                    <span className="lock-list__label">{slot.label}</span>

                    {lockedItem ? (
                      <div className="slot-row">
                        <div className="slot-row__main">
                          <div className="slot-row__thumb">
                            {lockedItem.imageUrl ? (
                              <img
                                src={lockedItem.imageUrl}
                                alt={lockedItem.name}
                              />
                            ) : (
                              <span>—</span>
                            )}
                          </div>
                          <div className="slot-row__text">
                            <span className="slot-row__label">
                              {slot.label}
                            </span>
                            <span className="slot-row__name">
                              {lockedItem.name}
                            </span>
                            <span className="slot-row__meta">
                              Locked for regeneration
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="slot-row__remove"
                          onClick={() => handleClearLocked(slot.field)}
                          title="Unlock and clear piece"
                          aria-label={`Unlock ${lockedItem.name}`}
                        >
                          🔓
                        </button>
                      </div>
                    ) : (
                      <Button
                        variant="secondary"
                        className="btn--full"
                        onClick={() => {
                          setPickerSlot(slot);
                          setPickerSearch("");
                        }}
                      >
                        + Choose Item
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Result Column */}
        <div className="generator-layout__result">
          {!hasGenerated ? (
            <>
              <h2 className="outfit-creator__subheading">Ready when you are</h2>
              <p className="generator-layout__sub">
                Set your options, lock any favorites, then generate an outfit.
              </p>

              <div className="generator-empty-box">
                <div className="generator-empty-box__icon">⇄</div>
                <h3>A fresh combination, from your wardrobe</h3>
                <p>
                  Your top, pants and shoes will appear here. Add a jacket or
                  headwear for an extra layer.
                </p>
                <Button onClick={handleGenerate}>Generate Outfit</Button>
              </div>

              <div>
                <Button onClick={handleGenerate}>⇄ Generate Outfit</Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="outfit-creator__subheading">Your combination</h2>
              <p className="generator-layout__sub">
                {generatedPieces.length}{" "}
                {generatedPieces.length === 1 ? "piece" : "pieces"} · Locked
                pieces stay in place when you regenerate.
              </p>

              {generatedPieces.length === 0 ? (
                <div className="wardrobe-status">
                  No matching items were found in the enabled categories.
                </div>
              ) : (
                <div className="generator-cards">
                  {generatedPieces.map((slot) => {
                    const isLocked = lockedSlots[slot.field];
                    return (
                      <article
                        key={slot.field}
                        className="generator-piece-card"
                      >
                        <div className="generator-piece-card__media">
                          {slot.item.imageUrl ? (
                            <img
                              src={slot.item.imageUrl}
                              alt={slot.item.name}
                            />
                          ) : (
                            <div className="clothing-card__placeholder">
                              No Image
                            </div>
                          )}

                          <button
                            type="button"
                            className={`generator-piece-card__lock ${
                              isLocked
                                ? "generator-piece-card__lock--active"
                                : ""
                            }`}
                            onClick={() => handleToggleLock(slot.field)}
                            aria-label={
                              isLocked
                                ? `Unlock ${slot.item.name}`
                                : `Lock ${slot.item.name}`
                            }
                            title={isLocked ? "Locked" : "Lock piece"}
                          >
                            {isLocked ? "🔒" : "🔓"}
                          </button>
                        </div>

                        <div className="generator-piece-card__body">
                          <span className="generator-piece-card__cat">
                            {slot.label}
                          </span>
                          <h3 className="generator-piece-card__name">
                            {slot.item.name}
                          </h3>
                          {isLocked && (
                            <span className="generator-piece-card__locked-label">
                              Locked
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <div className="generator-note">
                Everything here is already in your wardrobe. Regenerate to try a
                different combination, or save this one for later.
              </div>

              <div className="generator-actions">
                <Button onClick={handleGenerate}>⇄ Regenerate</Button>
                <Button
                  variant="secondary"
                  disabled={generatedPieces.length === 0}
                  onClick={() => setIsSaveModalOpen(true)}
                >
                  Save Outfit
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Choose Item Modal */}
      {pickerSlot && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={() => setPickerSlot(null)}
        >
          <div
            className="dialog dialog--wide"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dialog__header-row">
              <h2 className="dialog__title">Choose {pickerSlot.label}</h2>
              <button
                type="button"
                className="dialog__close"
                onClick={() => setPickerSlot(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <input
              type="search"
              className="form-input"
              placeholder="Search your wardrobe..."
              value={pickerSearch}
              onChange={(event) => setPickerSearch(event.target.value)}
            />

            <div className="dialog__scroll-body">
              <ClothingGrid
                items={pickerItems}
                emptyMessage={`No ${pickerSlot.label.toLowerCase()} items found.`}
                selectable
                selectedIds={
                  generatedOutfit[pickerSlot.field]
                    ? [generatedOutfit[pickerSlot.field]]
                    : []
                }
                onSelect={handlePickLockedItem}
                showActions={false}
              />
            </div>
          </div>
        </div>
      )}

      {/* Save Outfit Modal */}
      {isSaveModalOpen && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onClick={() => {
            if (!isSaving) setIsSaveModalOpen(false);
          }}
        >
          <form
            className="dialog"
            role="dialog"
            aria-modal="true"
            onSubmit={handleSaveGenerated}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dialog__header-row">
              <h2 className="dialog__title">Save Outfit</h2>
              <button
                type="button"
                className="dialog__close"
                disabled={isSaving}
                onClick={() => setIsSaveModalOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="form-group">
              <label htmlFor="save-generated-name" className="form-label">
                Outfit Name
              </label>
              <input
                id="save-generated-name"
                type="text"
                className="form-input"
                placeholder="e.g., Fall Weekend"
                value={outfitName}
                disabled={isSaving}
                onChange={(event) => setOutfitName(event.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="dialog__actions">
              <Button
                variant="secondary"
                disabled={isSaving}
                onClick={() => setIsSaveModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
