// src/lib/authClient.ts
import { auth } from "@/lib/firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  User,
  UserCredential,
} from "firebase/auth";

// Configure a single provider instance
const provider = new GoogleAuthProvider();
// Optional: force account chooser each time
provider.setCustomParameters({ prompt: "select_account" });

// Popup-first sign-in with graceful handling and redirect fallback
export async function signInParent(): Promise<UserCredential | null> {
  try {
    const cred = await signInWithPopup(auth, provider);
    return cred;
  } catch (e: any) {
    // User closed the popup: treat as a no-op (not an error)
    if (e?.code === "auth/popup-closed-by-user") {
      return null;
    }
    // Popup blocked or environment not suitable: fallback to redirect
    if (e?.code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return null;
    }
    // As a safety net, try redirect for any other popup error
    await signInWithRedirect(auth, provider);
    return null;
  }
}

// Complete any pending redirect flow at app startup
export async function completeRedirectIfNeeded(): Promise<UserCredential | null> {
  const cred = await getRedirectResult(auth);
  return cred; // null if no pending redirect
}

// Simple auth state watcher
export function watchAuth(callback: (user: User | null) => void) {
  const unsub = onAuthStateChanged(auth, callback);
  return unsub;
}

// Sign out helper
export async function logout(): Promise<void> {
  await signOut(auth);
}
