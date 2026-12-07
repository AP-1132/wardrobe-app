import { useEffect, useRef, useState } from "react";
import { OUTFIT_SLOTS } from "../../utils/constants";
import Button from "../common/Button";
import OutfitDisplay from "./OutfitDisplay";

function formatDate(createdAt) {
  if (!createdAt) return "Saved recently";
  const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Saved recently";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function OutfitCard({
  outfit,
  wardrobeItems = [],
  onView,
  onEdit,
  onRename,
  onDelete,
}) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftName, setDraftName] = useState(outfit.name || "");
  const [isSavingName, setIsSavingName] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutsideClick);
    return () => window.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  const itemIds = new Set(wardrobeItems.map((i) => i.id));
  const pieceCount = OUTFIT_SLOTS.filter(
    (slot) => outfit[slot.field] && itemIds.has(outfit[slot.field]),
  ).length;

  const handleRenameSubmit = async (event) => {
    event.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === outfit.name) {
      setIsRenaming(false);
      setDraftName(outfit.name || "");
      return;
    }

    try {
      setIsSavingName(true);
      await onRename(outfit.id, trimmed);
      setIsRenaming(false);
    } finally {
      setIsSavingName(false);
    }
  };

  return (
    <article className="outfit-card">
      <div
        className="outfit-card__collage-link"
        onClick={() => onView && onView(outfit)}
      >
        <OutfitDisplay outfit={outfit} wardrobeItems={wardrobeItems} />
      </div>

      <div className="outfit-card__meta">
        {isRenaming ? (
          <form
            className="outfit-card__rename-form"
            onSubmit={handleRenameSubmit}
          >
            <input
              type="text"
              className="form-input"
              value={draftName}
              aria-label="Outfit name"
              disabled={isSavingName}
              onChange={(event) => setDraftName(event.target.value)}
              autoFocus
            />
            <Button type="submit" size="sm" disabled={isSavingName}>
              Save
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isSavingName}
              onClick={() => {
                setIsRenaming(false);
                setDraftName(outfit.name || "");
              }}
            >
              Cancel
            </Button>
          </form>
        ) : (
          <div className="outfit-card__title-row">
            <div>
              <h3 className="outfit-card__title">{outfit.name}</h3>
              <p className="outfit-card__subtitle">
                {pieceCount} {pieceCount === 1 ? "piece" : "pieces"} ·{" "}
                {formatDate(outfit.createdAt)}
              </p>
            </div>

            <div ref={menuRef} className="clothing-card__menu-wrap">
              <button
                type="button"
                className="card-overflow-btn card-overflow-btn--flat"
                aria-label={`Actions for ${outfit.name}`}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                ···
              </button>

              {menuOpen && (
                <div className="overflow-menu" role="menu">
                  {onRename && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setDraftName(outfit.name || "");
                        setIsRenaming(true);
                      }}
                    >
                      Rename
                    </button>
                  )}
                  {onEdit && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(outfit);
                      }}
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      role="menuitem"
                      className="overflow-menu__danger"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(outfit);
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="outfit-card__actions">
        {onView && (
          <Button variant="ghost" size="sm" onClick={() => onView(outfit)}>
            View
          </Button>
        )}
        {onEdit && (
          <Button variant="ghost" size="sm" onClick={() => onEdit(outfit)}>
            ✎ Edit
          </Button>
        )}
      </div>
    </article>
  );
}
