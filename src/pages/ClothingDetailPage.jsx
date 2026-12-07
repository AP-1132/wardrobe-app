import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useWardrobe } from "../hooks/useWardrobe";
import { useOutfits } from "../hooks/useOutfits";
import {
  CATEGORIES,
  FIT_OPTIONS,
  MEASUREMENT_FIELDS,
  OUTFIT_SLOTS,
} from "../utils/constants";
import Button from "../components/common/Button";
import ConfirmationDialogue from "../components/common/ConfirmationDialogue";

function formatDate(createdAt) {
  if (!createdAt) return "Recently added";
  const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Recently added";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function ClothingDetailPage() {
  const { itemId } = useParams();
  const navigate = useNavigate();

  const { items, loading, removeItem } = useWardrobe();
  const { outfits, refreshOutfits } = useOutfits();

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const item = items.find((entry) => entry.id === itemId) || null;

  const affectedOutfitCount = useMemo(() => {
    if (!item) return 0;
    return outfits.filter((outfit) =>
      OUTFIT_SLOTS.some((slot) => outfit[slot.field] === item.id),
    ).length;
  }, [item, outfits]);

  if (loading) {
    return (
      <section className="page-container">
        <div className="page-loading" role="status" aria-live="polite">
          Loading item details...
        </div>
      </section>
    );
  }

  if (!item) {
    return (
      <section className="page-container">
        <div className="page-empty">
          <h1>Item Not Found</h1>
          <p>This clothing piece may have been deleted.</p>
          <Link to="/wardrobe">
            <Button variant="secondary">← Back to Wardrobe</Button>
          </Link>
        </div>
      </section>
    );
  }

  const categoryLabel =
    CATEGORIES.find((c) => c.value === item.category)?.label || item.category;
  const fitLabel =
    FIT_OPTIONS.find((f) => f.value === item.fit)?.label || item.fit;
  const measurementFields = MEASUREMENT_FIELDS[item.category] || [];

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      setDeleteError("");
      const deletedName = item.name;
      await removeItem(item);
      await refreshOutfits();
      navigate("/wardrobe", {
        state: { banner: `${deletedName} Successfully Deleted` },
      });
    } catch (err) {
      console.error("Failed to delete item:", err);
      setDeleteError("Failed to delete this item. Please try again.");
      setIsDeleting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{item.name}</h1>
          <p className="page-header__subtitle">
            A favorite piece, kept in one place.
          </p>
        </div>
      </div>

      <div className="page-back-row">
        <Link to="/wardrobe">
          <Button variant="secondary" size="sm">
            ← Back to Wardrobe
          </Button>
        </Link>
      </div>

      {deleteError && (
        <div className="form-error" role="alert">
          {deleteError}
        </div>
      )}

      <div className="split-detail">
        <div className="split-detail__media">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} />
          ) : (
            <div className="split-detail__placeholder">No Image</div>
          )}
        </div>

        <div className="split-detail__info-column">
          <div className="info-card">
            <h2 className="info-card__heading">Item information</h2>
            <p className="info-card__name">{item.name}</p>
            {fitLabel && (
              <span
                className={`clothing-card__fit clothing-card__fit--${item.fit}`}
              >
                {fitLabel}
              </span>
            )}

            <dl className="info-card__rows">
              <div className="info-card__row">
                <dt>Category</dt>
                <dd>{categoryLabel}</dd>
              </div>

              {measurementFields.map((field) => {
                const value = item.measurements?.[field.key];
                if (value === undefined || value === "") return null;
                return (
                  <div key={field.key} className="info-card__row">
                    <dt>{field.label}</dt>
                    <dd>
                      {value}
                      {field.unit ? ` ${field.unit}` : ""}
                    </dd>
                  </div>
                );
              })}

              <div className="info-card__row">
                <dt>Date Added</dt>
                <dd>{formatDate(item.createdAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="split-detail__actions">
            <Button onClick={() => navigate(`/wardrobe/${item.id}/edit`)}>
              Edit Item
            </Button>
            <Button variant="secondary" onClick={() => setIsDeleteOpen(true)}>
              Delete Item
            </Button>
          </div>
        </div>
      </div>

      <ConfirmationDialogue
        isOpen={isDeleteOpen}
        title="Delete this item?"
        message="This item will be permanently removed from your wardrobe."
        warningList={
          affectedOutfitCount > 0
            ? [
                `This item is currently used in ${affectedOutfitCount} saved ${
                  affectedOutfitCount === 1 ? "outfit" : "outfits"
                }.`,
              ]
            : []
        }
        confirmLabel="Delete Item"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setIsDeleteOpen(false);
        }}
      />
    </section>
  );
}
