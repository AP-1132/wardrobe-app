import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useOutfits } from "../hooks/useOutfits";
import { useWardrobe } from "../hooks/useWardrobe";
import { OUTFIT_SLOTS } from "../utils/constants";
import Button from "../components/common/Button";
import ConfirmationDialogue from "../components/common/ConfirmationDialogue";
import OutfitDisplay from "../components/outfits/OutfitDisplay";

function formatSavedDate(createdAt) {
  if (!createdAt) return "Saved recently";
  const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Saved recently";
  return `Saved ${date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })}`;
}

export default function OutfitDetailPage() {
  const { outfitId } = useParams();
  const navigate = useNavigate();

  const {
    outfits,
    loading: outfitsLoading,
    updateOutfit,
    deleteOutfit,
  } = useOutfits();
  const { items: wardrobeItems, loading: wardrobeLoading } = useWardrobe();

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const outfit = outfits.find((entry) => entry.id === outfitId) || null;
  const isLoading = outfitsLoading || wardrobeLoading;

  if (isLoading) {
    return (
      <section className="page-container">
        <div className="page-loading" role="status" aria-live="polite">
          Loading outfit details...
        </div>
      </section>
    );
  }

  if (!outfit) {
    return (
      <section className="page-container">
        <div className="page-empty">
          <h1>Outfit Not Found</h1>
          <p>This saved outfit may have been deleted.</p>
          <Link to="/outfits">
            <Button variant="secondary">← Back to Outfits</Button>
          </Link>
        </div>
      </section>
    );
  }

  const itemLookup = Object.fromEntries(wardrobeItems.map((i) => [i.id, i]));
  const activeSlots = OUTFIT_SLOTS.map((slot) => ({
    ...slot,
    item: outfit[slot.field] ? itemLookup[outfit[slot.field]] || null : null,
  }));
  const pieceCount = activeSlots.filter((slot) => slot.item !== null).length;

  const handleRemoveSlot = async (slotField) => {
    await updateOutfit(outfit.id, { [slotField]: "" });
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      const deletedName = outfit.name;
      await deleteOutfit(outfit.id);
      navigate("/outfits", {
        state: { banner: `${deletedName} Successfully Deleted` },
      });
    } catch (err) {
      console.error("Failed to delete outfit:", err);
      setIsDeleting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{outfit.name}</h1>
          <p className="page-header__subtitle">
            {pieceCount} {pieceCount === 1 ? "piece" : "pieces"} ·{" "}
            {formatSavedDate(outfit.createdAt)}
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

      <div className="outfit-detail">
        <div className="outfit-detail__collage">
          <OutfitDisplay outfit={outfit} wardrobeItems={wardrobeItems} />
        </div>

        <div className="outfit-detail__sidebar">
          <div className="info-card">
            <h2 className="info-card__heading">Pieces in this outfit</h2>

            <div className="slot-rows">
              {activeSlots.map((slot) => {
                const isOptional =
                  slot.category === "headwear" || slot.category === "jackets";
                if (!slot.item) return null;

                return (
                  <div key={slot.field} className="slot-row">
                    <Link
                      to={`/wardrobe/${slot.item.id}`}
                      className="slot-row__main"
                    >
                      <div className="slot-row__thumb">
                        {slot.item.imageUrl ? (
                          <img src={slot.item.imageUrl} alt={slot.item.name} />
                        ) : (
                          <span>—</span>
                        )}
                      </div>
                      <div className="slot-row__text">
                        <span className="slot-row__label">
                          {slot.label}
                          {isOptional ? " · optional" : ""}
                        </span>
                        <span className="slot-row__name">{slot.item.name}</span>
                      </div>
                    </Link>

                    <button
                      type="button"
                      className="slot-row__remove"
                      onClick={() => handleRemoveSlot(slot.field)}
                      aria-label={`Remove ${slot.item.name} from outfit`}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="split-detail__actions">
            <Button onClick={() => navigate(`/outfits/${outfit.id}/edit`)}>
              Edit Outfit
            </Button>
            <Button variant="secondary" onClick={() => setIsDeleteOpen(true)}>
              Delete Outfit
            </Button>
          </div>
        </div>
      </div>

      <ConfirmationDialogue
        isOpen={isDeleteOpen}
        title="Delete this outfit?"
        message={`"${outfit.name}" will be removed from your saved outfits.`}
        confirmLabel="Delete Outfit"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setIsDeleteOpen(false);
        }}
      />
    </section>
  );
}
