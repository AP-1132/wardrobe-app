import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import {
  addWardrobeItem,
  deleteWardrobeItem,
  getWardrobeItems,
  updateWardrobeItem,
} from "../firebase/wardrobeService";

export function useWardrobe() {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loadedUid, setLoadedUid] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;

    let cancelled = false;

    getWardrobeItems(currentUser.uid)
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setError("");
          setLoadedUid(currentUser.uid);
        }
      })
      .catch((err) => {
        console.error("Error loading wardrobe items:", err);
        if (!cancelled) {
          setError("Failed to load your wardrobe items.");
          setLoadedUid(currentUser.uid);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const refreshWardrobe = useCallback(async () => {
    if (!currentUser) return;

    try {
      setError("");
      const data = await getWardrobeItems(currentUser.uid);
      setItems(data);
      setLoadedUid(currentUser.uid);
    } catch (err) {
      console.error("Error loading wardrobe items:", err);
      setError("Failed to load your wardrobe items.");
    }
  }, [currentUser]);

  const addItem = useCallback(
    async (itemData) => {
      if (!currentUser) throw new Error("You must be signed in.");
      const created = await addWardrobeItem(currentUser.uid, itemData);
      setItems((prev) => [created, ...prev]);
      return created;
    },
    [currentUser],
  );

  const updateItem = useCallback(
    async (itemId, updates, existingItem) => {
      if (!currentUser) throw new Error("You must be signed in.");
      const updated = await updateWardrobeItem(
        currentUser.uid,
        itemId,
        updates,
        existingItem,
      );
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? updated : item)),
      );
      return updated;
    },
    [currentUser],
  );

  const removeItem = useCallback(
    async (item) => {
      if (!currentUser) throw new Error("You must be signed in.");
      await deleteWardrobeItem(currentUser.uid, item);
      setItems((prev) => prev.filter((existing) => existing.id !== item.id));
    },
    [currentUser],
  );

  const loading = Boolean(currentUser) && loadedUid !== currentUser.uid;

  return {
    items: currentUser ? items : [],
    loading,
    error: currentUser ? error : "",
    refreshWardrobe,
    addItem,
    updateItem,
    removeItem,
  };
}
