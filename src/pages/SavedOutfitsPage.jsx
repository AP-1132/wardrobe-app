import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useOutfits } from "../hooks/useOutfits";
import { useWardrobe } from "../hooks/useWardrobe";
import Button from "../components/common/Button";
import ConfirmationDialogue from "../components/common/ConfirmationDialogue";
import OutfitCard from "../components/outfits/OutfitCard";

export default function SavedOutfitsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    outfits,
    loading: outfitsLoading,
    error: outfitsError,
    updateOutfit,
    deleteOutfit,
  } = useOutfits();
  const { items: wardrobeItems, loading: wardrobeLoading } = useWardrobe();

  const [outfitToDelete, setOutfitToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [bannerMessage, setBannerMessage] = useState(
    location.state?.banner || "",
  );

  const isLoading = outfitsLoading || wardrobeLoading;

  const handleView = (outfit) => {
    navigate(`/outfits/${outfit.id}`);
  };

  const handleRename = async (outfitId, newName) => {
    try {
      setActionError("");
      await updateOutfit(outfitId, { name: newName });
    } catch (err) {
      console.error("Failed to rename outfit:", err);
      setActionError("Failed to rename outfit. Please try again.");
    }
  };

  const handleEdit = (outfit) => {
    navigate(`/outfits/${outfit.id}/edit`);
  };

  const handleConfirmDelete = async () => {
    if (!outfitToDelete) return;
    const deletedName = outfitToDelete.name;

    try {
      setIsDeleting(true);
      setActionError("");
      await deleteOutfit(outfitToDelete.id);
      setOutfitToDelete(null);
      setBannerMessage(`${deletedName} Successfully Deleted`);
    } catch (err) {
      console.error("Failed to delete outfit:", err);
      setActionError("Failed to delete outfit. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">My Outfits</h1>
          <p className="page-header__subtitle">
            {outfits.length} saved {outfits.length === 1 ? "outfit" : "outfits"}
          </p>
        </div>

        <div className="page-header__actions">
          <Link to="/outfits/new">
            <Button>+ Create Outfit</Button>
          </Link>
          <Link to="/generator">
            <Button variant="secondary">Generate Outfit</Button>
          </Link>
        </div>
      </div>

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

      {(outfitsError || actionError) && (
        <div className="form-error" role="alert">
          {outfitsError || actionError}
        </div>
      )}

      {isLoading ? (
        <div className="page-loading" role="status" aria-live="polite">
          Loading saved outfits...
        </div>
      ) : outfits.length === 0 ? (
        <div className="wardrobe-status">
          <p>You haven&apos;t saved any outfits yet.</p>
          <Link to="/outfits/new">
            <Button>Create Your First Outfit</Button>
          </Link>
        </div>
      ) : (
        <div className="outfits-grid">
          {outfits.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              wardrobeItems={wardrobeItems}
              onView={handleView}
              onRename={handleRename}
              onEdit={handleEdit}
              onDelete={(selected) => setOutfitToDelete(selected)}
            />
          ))}
        </div>
      )}

      <ConfirmationDialogue
        isOpen={Boolean(outfitToDelete)}
        title="Delete this outfit?"
        message={
          outfitToDelete
            ? `"${outfitToDelete.name}" will be removed from your saved outfits. Your clothing pieces will remain in your wardrobe.`
            : ""
        }
        confirmLabel="Delete Outfit"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setOutfitToDelete(null);
        }}
      />
    </section>
  );
}
