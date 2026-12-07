import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./config";

export async function registerWithEmail(email, password, displayName = "") {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password,
  );
  const trimmedName = displayName.trim();

  if (trimmedName) {
    await updateProfile(credential.user, { displayName: trimmedName });
  }

  await setDoc(doc(db, "users", credential.user.uid), {
    name: trimmedName,
    email: credential.user.email,
    createdAt: serverTimestamp(),
  });

  return credential.user;
}

export async function updateUserDisplayName(newName) {
  if (!auth.currentUser) throw new Error("No authenticated user.");
  const trimmed = newName.trim();

  await updateProfile(auth.currentUser, { displayName: trimmed });
  await updateDoc(doc(db, "users", auth.currentUser.uid), {
    name: trimmed,
  });

  return auth.currentUser;
}

export async function loginWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
