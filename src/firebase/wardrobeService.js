import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./config";
import { OUTFIT_SLOTS } from "../utils/constants";
import { deleteClothingImage, uploadClothingImage } from "./storageService";

function wardrobeCollectionRef(userId) {
  return collection(db, "users", userId, "wardrobe");
}

export async function getWardrobeItems(userId) {
  const q = query(wardrobeCollectionRef(userId), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

export async function addWardrobeItem(userId, itemData) {
  const { name, category, fit, measurements = {}, imageFile } = itemData;
  const newItemRef = doc(wardrobeCollectionRef(userId));

  let imageUrl = "";
  let imagePath = "";

  if (imageFile) {
    const uploaded = await uploadClothingImage(
      userId,
      newItemRef.id,
      imageFile,
    );
    imageUrl = uploaded.imageUrl;
    imagePath = uploaded.imagePath;
  }

  const payload = {
    name,
    category,
    fit,
    measurements,
    imageUrl,
    imagePath,
    createdAt: serverTimestamp(),
  };

  await setDoc(newItemRef, payload);

  return {
    id: newItemRef.id,
    ...payload,
    createdAt: new Date(),
  };
}

export async function updateWardrobeItem(
  userId,
  itemId,
  updates,
  existingItem,
) {
  const { name, category, fit, measurements = {}, imageFile } = updates;
  const itemRef = doc(db, "users", userId, "wardrobe", itemId);

  let imageUrl = existingItem?.imageUrl || "";
  let imagePath = existingItem?.imagePath || "";
  const oldImagePath = existingItem?.imagePath || "";

  if (imageFile) {
    // Upload new image before deleting the old one
    const uploaded = await uploadClothingImage(userId, itemId, imageFile);
    imageUrl = uploaded.imageUrl;
    imagePath = uploaded.imagePath;
  }

  const payload = {
    name,
    category,
    fit,
    measurements,
    imageUrl,
    imagePath,
    updatedAt: serverTimestamp(),
  };

  await updateDoc(itemRef, payload);

  if (imageFile && oldImagePath && oldImagePath !== imagePath) {
    try {
      await deleteClothingImage(oldImagePath);
    } catch (err) {
      console.warn("Could not delete previous image from storage:", err);
    }
  }

  return {
    ...existingItem,
    id: itemId,
    name,
    category,
    fit,
    measurements,
    imageUrl,
    imagePath,
  };
}

export async function deleteWardrobeItem(userId, item) {
  const batch = writeBatch(db);

  // Remove references to the deleted clothing piece from any saved outfits
  const outfitsSnap = await getDocs(collection(db, "users", userId, "outfits"));

  outfitsSnap.forEach((outfitDoc) => {
    const data = outfitDoc.data();
    const outfitUpdates = {};

    for (const slot of OUTFIT_SLOTS) {
      if (data[slot.field] === item.id) {
        outfitUpdates[slot.field] = "";
      }
    }

    if (Object.keys(outfitUpdates).length > 0) {
      outfitUpdates.updatedAt = serverTimestamp();
      batch.update(outfitDoc.ref, outfitUpdates);
    }
  });

  // Delete the wardrobe item document
  const itemRef = doc(db, "users", userId, "wardrobe", item.id);
  batch.delete(itemRef);

  await batch.commit();

  // Delete the image from Cloud Storage so unused files are not left behind
  if (item.imagePath) {
    try {
      await deleteClothingImage(item.imagePath);
    } catch (err) {
      console.warn("Could not delete clothing image from storage:", err);
    }
  }
}
