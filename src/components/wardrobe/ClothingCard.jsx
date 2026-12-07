import { useEffect, useRef, useState } from "react";
import { CATEGORIES, FIT_OPTIONS } from "../../utils/constants";

export default function ClothingCard({
  item,
  onEdit,
  onDelete,
  onSelect,
  isSelected = false,
  selectable = false,
  showActions = true,
}) {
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

  const categoryLabel =
    CATEGORIES.find((c) => c.value === item.category)?.label || item.category;

  const fitLabel =
    FIT_OPTIONS.find((f) => f.value === item.fit)?.label || item.fit;

  const handleCardClick = () => {
    if (selectable && onSelect) {
      onSelect(item);
    }
  };

  return (
    <article
      className={`clothing-card ${
        selectable ? "clothing-card--selectable" : ""
      } ${isSelected ? "clothing-card--selected" : ""}`}
      onClick={handleCardClick}
    >
      <div className="clothing-card__image-wrapper">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="clothing-card__image"
            loading="lazy"
          />
        ) : (
          <div className="clothing-card__placeholder">No Image</div>
        )}

        {isSelected && (
          <span className="clothing-card__check" aria-label="Selected">
            ✓
          </span>
        )}

        {showActions && (onEdit || onDelete) && (
          <div
            ref={menuRef}
            className="clothing-card__menu-wrap"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="card-overflow-btn"
              aria-label={`Actions for ${item.name}`}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              ···
            </button>

            {menuOpen && (
              <div className="overflow-menu" role="menu">
                {onSelect && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelect(item);
                    }}
                  >
                    View item
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(item);
                    }}
                  >
                    Edit Item
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    role="menuitem"
                    className="overflow-menu__danger"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(item);
                    }}
                  >
                    Delete Item
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="clothing-card__body">
        <h3 className="clothing-card__title">{item.name}</h3>
        <span className="clothing-card__cat-text">{categoryLabel}</span>
        {showActions && fitLabel && (
          <span
            className={`clothing-card__fit clothing-card__fit--${item.fit}`}
          >
            {fitLabel}
          </span>
        )}
      </div>
    </article>
  );
}
