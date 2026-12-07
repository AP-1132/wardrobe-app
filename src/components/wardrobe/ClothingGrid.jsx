import ClothingCard from './ClothingCard';

export default function ClothingGrid({
  items = [],
  isLoading = false,
  emptyMessage = 'No clothing pieces found in this category.',
  onEdit,
  onDelete,
  onSelect,
  selectedIds = [],
  selectable = false,
  showActions = true,
}) {
  if (isLoading) {
    return (
      <div className="wardrobe-status" role="status" aria-live="polite">
        Loading clothing items...
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="wardrobe-status">{emptyMessage}</div>;
  }

  return (
    <div className="clothing-grid">
      {items.map((item) => (
        <ClothingCard
          key={item.id}
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
          onSelect={onSelect}
          selectable={selectable}
          isSelected={selectedIds.includes(item.id)}
          showActions={showActions}
        />
      ))}
    </div>
  );
}