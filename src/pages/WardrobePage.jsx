import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useWardrobe } from "../hooks/useWardrobe";
import { useOutfits } from "../hooks/useOutfits";
import { OUTFIT_SLOTS } from "../utils/constants";
import Button from "../components/common/Button";
import CategorySelector from "../components/common/CategorySelector";
import ConfirmationDialogue from "../components/common/ConfirmationDialogue";
import ClothingGrid from "../components/wardrobe/ClothingGrid";

export default function WardrobePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const { items, loading, error, removeItem } = useWardrobe();
  const { outfits, refreshOutfits } = useOutfits();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [bannerMessage, setBannerMessage] = useState(
    location.state?.banner || "",
  );

  const displayName = currentUser?.displayName?.trim() || "User";

  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const affectedOutfitCount = useMemo(() => {
    if (!itemToDelete) return 0;
    return outfits.filter((outfit) =>
      OUTFIT_SLOTS.some((slot) => outfit[slot.field] === itemToDelete.id),
    ).length;
  }, [itemToDelete, outfits]);

  const handleView = (item) => {
    navigate(`/wardrobe/${item.id}`);
  };

  const handleEdit = (item) => {
    navigate(`/wardrobe/${item.id}/edit`);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const deletedName = itemToDelete.name;

    try {
      setIsDeleting(true);
      setDeleteError("");
      await removeItem(itemToDelete);
      await refreshOutfits();
      setItemToDelete(null);
      setBannerMessage(`${deletedName} Successfully Deleted`);
    } catch (err) {
      console.error("Failed to delete clothing item:", err);
      setDeleteError("Failed to delete this item. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{displayName}&apos;s Wardrobe</h1>
          <p className="page-header__subtitle">
            {items.length} {items.length === 1 ? "item" : "items"} in your
            wardrobe
          </p>
        </div>

        <Link to="/wardrobe/new">
          <Button>+ Add Item</Button>
        </Link>
      </div>

      <CategorySelector
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        includeAll
      />

      {bannerMessage && (
        <div className="status-banner status-banner--success" role="status">
          <span>✓ {bannerMessage}</span>
          <button
            type="button"
            className="status-banner__close"
            onClick={() => setBannerMessage("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {(error || deleteError) && (
        <div className="form-error" role="alert">
          {error || deleteError}
        </div>
      )}

      <ClothingGrid
        items={filteredItems}
        isLoading={loading}
        emptyMessage={
          selectedCategory === "all"
            ? "Add your first wardrobe item to get started."
            : "No pieces in this category yet."
        }
        onSelect={handleView}
        selectable
        onEdit={handleEdit}
        onDelete={(item) => setItemToDelete(item)}
      />

      <ConfirmationDialogue
        isOpen={Boolean(itemToDelete)}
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
          if (!isDeleting) setItemToDelete(null);
        }}
      />
    </section>
  );
}
