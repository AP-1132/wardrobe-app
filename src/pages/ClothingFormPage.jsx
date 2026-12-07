import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useWardrobe } from "../hooks/useWardrobe";
import Button from "../components/common/Button";
import ClothingForm from "../components/wardrobe/ClothingForm";

export default function ClothingFormPage() {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(itemId);

  const { items, loading, addItem, updateItem } = useWardrobe();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const existingItem = isEditing
    ? items.find((item) => item.id === itemId) || null
    : null;

  const handleSubmit = async (formData) => {
    try {
      setIsSubmitting(true);
      setSubmitError("");

      if (isEditing) {
        await updateItem(itemId, formData, existingItem);
        navigate(`/wardrobe/${itemId}`);
      } else {
        await addItem(formData);
        navigate("/wardrobe", {
          state: { banner: `${formData.name} Added to Wardrobe` },
        });
      }
    } catch (err) {
      console.error("Error saving clothing piece:", err);
      setSubmitError(
        "Unable to save your item. Your details are still here. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing && loading) {
    return (
      <section className="page-container">
        <div className="page-loading" role="status" aria-live="polite">
          Loading clothing details...
        </div>
      </section>
    );
  }

  if (isEditing && !loading && !existingItem) {
    return (
      <section className="page-container">
        <div className="page-empty">
          <h1>Clothing Piece Not Found</h1>
          <p>This item may have been deleted or does not exist.</p>
          <Link to="/wardrobe">
            <Button variant="secondary">← Back to Wardrobe</Button>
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
            {isEditing ? "Edit Item" : "Add Wardrobe Item"}
          </h1>
          <p className="page-header__subtitle">
            {isEditing
              ? "Update the details of your wardrobe item."
              : "Add a photo and the details that matter to you."}
          </p>
        </div>
      </div>

      <div className="page-back-row">
        <Link to={isEditing ? `/wardrobe/${itemId}` : "/wardrobe"}>
          <Button variant="secondary" size="sm">
            ← Back to Wardrobe
          </Button>
        </Link>
      </div>

      <ClothingForm
        key={itemId || "new"}
        initialData={existingItem}
        onSubmit={handleSubmit}
        onCancel={() =>
          navigate(isEditing ? `/wardrobe/${itemId}` : "/wardrobe")
        }
        isSubmitting={isSubmitting}
        error={submitError}
      />
    </section>
  );
}
