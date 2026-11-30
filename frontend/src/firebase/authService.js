
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  signOut
} from "firebase/auth";

import {
  auth,
  googleProvider,
  authPersistence
} from "./firebase";

export async function registerUser({ name, email, password }) {
  await authPersistence;

  const result = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await updateProfile(result.user, {
    displayName: name.trim()
  });

  return result.user;
}

export async function loginUser({ email, password }) {
  await authPersistence;

  const result = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return result.user;
}

export async function loginWithGoogle() {
  await authPersistence;

  const result = await signInWithPopup(
    auth,
    googleProvider
  );

  return result.user;
}

export async function resetPassword(email) {
  if (!email?.trim()) {
    throw new Error("Please enter your email address first.");
  }

  await sendPasswordResetEmail(auth, email.trim());

  return true;
}

export async function logoutUser() {
  await signOut(auth);
}
