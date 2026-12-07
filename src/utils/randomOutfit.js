import { OUTFIT_SLOTS } from "./constants";

/**
 * Generates a random outfit from the user's wardrobe while respecting
 * enabled categories and locked/preselected pieces.
 */
export function generateRandomOutfit({
  wardrobeItems = [],
  enabledSlots = {},
  lockedSlots = {},
  currentOutfit = {},
}) {
  const nextOutfit = {};

  for (const slot of OUTFIT_SLOTS) {
    const isEnabled = Boolean(enabledSlots[slot.field]);

    if (!isEnabled) {
      nextOutfit[slot.field] = "";
      continue;
    }

    const isLocked = Boolean(lockedSlots[slot.field]);
    const lockedItemId = currentOutfit[slot.field];

    if (isLocked && lockedItemId) {
      nextOutfit[slot.field] = lockedItemId;
      continue;
    }

    const candidates = wardrobeItems.filter(
      (item) => item.category === slot.category,
    );

    if (candidates.length === 0) {
      nextOutfit[slot.field] = "";
      continue;
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    nextOutfit[slot.field] = candidates[randomIndex].id;
  }

  return nextOutfit;
}
