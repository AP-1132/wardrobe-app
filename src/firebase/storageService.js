import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { storage } from "./config";

export async function uploadClothingImage(userId, itemId, file) {
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const imagePath = `users/${userId}/wardrobe/${itemId}/${Date.now()}_${sanitizedName}`;
  const storageRef = ref(storage, imagePath);

  await uploadBytes(storageRef, file);
  const imageUrl = await getDownloadURL(storageRef);

  return { imageUrl, imagePath };
}

export async function deleteClothingImage(imagePath) {
  if (!imagePath) return;

  const storageRef = ref(storage, imagePath);
  await deleteObject(storageRef);
}
