import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import {
  createOutfit,
  deleteOutfit,
  getOutfits,
  updateOutfit,
} from "../firebase/outfitService";

export function useOutfits() {
  const { currentUser } = useAuth();
  const [outfits, setOutfits] = useState([]);
  const [loadedUid, setLoadedUid] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;

    let cancelled = false;

    getOutfits(currentUser.uid)
      .then((data) => {
        if (!cancelled) {
          setOutfits(data);
          setError("");
          setLoadedUid(currentUser.uid);
        }
      })
      .catch((err) => {
        console.error("Error loading outfits:", err);
        if (!cancelled) {
          setError("Failed to load your saved outfits.");
          setLoadedUid(currentUser.uid);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const refreshOutfits = useCallback(async () => {
    if (!currentUser) return;

    try {
      setError("");
      const data = await getOutfits(currentUser.uid);
      setOutfits(data);
      setLoadedUid(currentUser.uid);
    } catch (err) {
      console.error("Error loading outfits:", err);
      setError("Failed to load your saved outfits.");
    }
  }, [currentUser]);

  const saveNewOutfit = useCallback(
    async (outfitData) => {
      if (!currentUser) throw new Error("You must be signed in.");
      const created = await createOutfit(currentUser.uid, outfitData);
      setOutfits((prev) => [created, ...prev]);
      return created;
    },
    [currentUser],
  );

  const editOutfit = useCallback(
    async (outfitId, updates) => {
      if (!currentUser) throw new Error("You must be signed in.");
      const updated = await updateOutfit(currentUser.uid, outfitId, updates);
      setOutfits((prev) =>
        prev.map((outfit) =>
          outfit.id === outfitId ? { ...outfit, ...updated } : outfit,
        ),
      );
      return updated;
    },
    [currentUser],
  );

  const removeOutfit = useCallback(
    async (outfitId) => {
      if (!currentUser) throw new Error("You must be signed in.");
      await deleteOutfit(currentUser.uid, outfitId);
      setOutfits((prev) => prev.filter((outfit) => outfit.id !== outfitId));
    },
    [currentUser],
  );

  const loading = Boolean(currentUser) && loadedUid !== currentUser.uid;

  return {
    outfits: currentUser ? outfits : [],
    loading,
    error: currentUser ? error : "",
    refreshOutfits,
    createOutfit: saveNewOutfit,
    updateOutfit: editOutfit,
    deleteOutfit: removeOutfit,
  };
}
