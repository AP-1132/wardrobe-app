import { useEffect, useRef, useState } from "react";
import { CATEGORIES, FIT_OPTIONS } from "../../utils/constants";
import Button from "../common/Button";
import MeasurementFields from "./MeasurementFields";

function formatBytes(bytes) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export default function ClothingForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  error = "",
}) {
  const isEditing = Boolean(initialData);
  const fileInputRef = useRef(null);

  const [name, setName] = useState(initialData?.name || "");
  const [category, setCategory] = useState(initialData?.category || "tops");
  const [fit, setFit] = useState(initialData?.fit || FIT_OPTIONS[0].value);
  const [measurements, setMeasurements] = useState(
    initialData?.measurements || {},
  );
  const [imageFile, setImageFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState("");
  const [removedExisting, setRemovedExisting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState("");

  const previewUrl =
    localPreviewUrl || (!removedExisting ? initialData?.imageUrl : "") || "";

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    if (newCategory !== initialData?.category) {
      setMeasurements({});
    } else {
      setMeasurements(initialData?.measurements || {});
    }
  };

  const applyFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setValidationError("Please select a valid image file.");
      return;
    }
    setValidationError("");
    setRemovedExisting(false);
    setImageFile(file);
    setLocalPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setLocalPreviewUrl("");
    setRemovedExisting(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setValidationError("");

    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError("Item name is required.");
      return;
    }

    if (!previewUrl) {
      setValidationError("Please upload a photo for this item.");
      return;
    }

    const cleanedMeasurements = Object.fromEntries(
      Object.entries(measurements).filter(
        ([, val]) => val !== "" && val !== null && val !== undefined,
      ),
    );

    onSubmit({
      name: trimmedName,
      category,
      fit,
      measurements: cleanedMeasurements,
      imageFile,
    });
  };

  const displayError = validationError || error;

  return (
    <form className="clothing-form-layout" onSubmit={handleSubmit} noValidate>
      {displayError && (
        <div className="form-error clothing-form-layout__error" role="alert">
          {displayError}
        </div>
      )}

      {/* Left Column: Image Upload */}
      <div className="clothing-form-layout__media">
        <span className="clothing-form-layout__section-label">Item image</span>

        <input
          ref={fileInputRef}
          id="clothing-image"
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={isSubmitting}
          onChange={(event) => applyFile(event.target.files?.[0])}
        />

        {previewUrl ? (
          <div className="upload-preview">
            <div className="upload-preview__frame">
              <img src={previewUrl} alt={name || "Clothing preview"} />
            </div>

            <div className="upload-preview__actions">
              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={() => fileInputRef.current?.click()}
              >
                Replace image
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={handleRemoveImage}
              >
                Remove
              </Button>
            </div>

            {imageFile && (
              <p className="upload-preview__meta">
                {imageFile.name} · {formatBytes(imageFile.size)}
              </p>
            )}
          </div>
        ) : (
          <div
            className={`upload-dropzone ${
              isDragging ? "upload-dropzone--dragging" : ""
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              applyFile(event.dataTransfer.files?.[0]);
            }}
          >
            <div className="upload-dropzone__icon">🖼️</div>
            <p className="upload-dropzone__title">
              Drag and drop your image here
            </p>
            <p className="upload-dropzone__hint">JPG, PNG, HEIC · Up to 8 MB</p>
            <Button
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload
            </Button>
          </div>
        )}

        <p className="upload-helper">
          Use a clear photo of one item on a neutral background.
        </p>
      </div>

      {/* Right Column: Item Details Card */}
      <div className="clothing-form-layout__details">
        <div className="info-card">
          <h2 className="info-card__heading">Item details</h2>

          <div className="form-group">
            <label htmlFor="clothing-name" className="form-label">
              Item Name
            </label>
            <input
              id="clothing-name"
              type="text"
              className="form-input"
              placeholder="e.g. Black Carhartt Hoodie"
              value={name}
              disabled={isSubmitting}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="clothing-category" className="form-label">
              Category
            </label>
            <select
              id="clothing-category"
              className="form-select"
              value={category}
              disabled={isSubmitting}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="clothing-fit" className="form-label">
              Fit
            </label>
            <select
              id="clothing-fit"
              className="form-select"
              value={fit}
              disabled={isSubmitting}
              onChange={(event) => setFit(event.target.value)}
            >
              {FIT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="clothing-form-measurements">
            <h3 className="clothing-form-measurements__title">Measurements</h3>
            <p className="clothing-form-measurements__hint">
              All measurements are optional.
            </p>
            <MeasurementFields
              category={category}
              measurements={measurements}
              onChange={setMeasurements}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="form-actions form-actions--left">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Save Item"}
          </Button>
          {onCancel && (
            <Button
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
