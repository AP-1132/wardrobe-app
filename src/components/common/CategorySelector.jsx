import { CATEGORIES } from '../../utils/constants';

export default function CategorySelector({
  selectedCategory,
  onSelectCategory,
  includeAll = false,
  categories = CATEGORIES,
  disabled = false,
}) {
  const options = includeAll
    ? [{ value: 'all', label: 'All' }, ...categories]
    : categories;

  return (
    <div className="category-selector" role="tablist" aria-label="Clothing categories">
      {options.map((category) => {
        const isActive = selectedCategory === category.value;
        return (
          <button
            key={category.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            className={`category-selector__btn ${
              isActive ? 'category-selector__btn--active' : ''
            }`}
            onClick={() => onSelectCategory(category.value)}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}