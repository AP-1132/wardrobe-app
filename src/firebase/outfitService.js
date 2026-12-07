import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "./config";

function outfitsCollectionRef(userId) {
  return collection(db, "users", userId, "outfits");
}

export async function getOutfits(userId) {
  const q = query(outfitsCollectionRef(userId), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

export async function createOutfit(userId, outfitData) {
  const payload = {
    name: outfitData.name,
    headwearId: outfitData.headwearId || "",
    topId: outfitData.topId || "",
    jacketId: outfitData.jacketId || "",
    pantsId: outfitData.pantsId || "",
    shoeId: outfitData.shoeId || "",
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(outfitsCollectionRef(userId), payload);

  return {
    id: docRef.id,
    ...payload,
    createdAt: new Date(),
  };
}

export async function updateOutfit(userId, outfitId, updates) {
  const outfitRef = doc(db, "users", userId, "outfits", outfitId);

  const payload = {
    ...updates,
    updatedAt: serverTimestamp(),
  };

  await updateDoc(outfitRef, payload);

  return {
    id: outfitId,
    ...updates,
  };
}

export async function deleteOutfit(userId, outfitId) {
  const outfitRef = doc(db, "users", userId, "outfits", outfitId);
  await deleteDoc(outfitRef);
}
