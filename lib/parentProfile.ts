// src/lib/parentProfile.ts
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "@/lib/firebase";

export type ParentProfile = {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  dob?: string | null; // required to proceed
  phone?: string | null; // optional
  createdAt?: any;
  updatedAt?: any;
};

export async function ensureParentProfile(user: User): Promise<ParentProfile> {
  const ref = doc(db, "parents", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const profile: ParentProfile = {
      uid: user.uid,
      email: user.email ?? null,
      displayName: user.displayName ?? null,
      dob: null,
      phone: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profile, { merge: true });
    return profile;
  }
  return snap.data() as ParentProfile;
}
