// src/lib/accountDeletion.ts
import { auth } from "@/lib/firebase";
import { db } from "@/lib/firebase";
import { collection, doc, getDocs, deleteDoc } from "firebase/firestore";
import {
  deleteUser,
  reauthenticateWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";

// Delete student's subcollection docs then the parent doc
export async function deleteParentFirestore(uid: string) {
  // Delete students subcollection docs (iterate & delete) [client-side]
  const studentsCol = collection(db, "parents", uid, "students");
  const studentsSnap = await getDocs(studentsCol);
  for (const d of studentsSnap.docs) {
    await deleteDoc(d.ref);
  }
  // Delete the parent doc
  await deleteDoc(doc(db, "parents", uid));
}

// Delete Auth user with reauth fallback for "requires-recent-login"
export async function deleteAuthUserWithReauth() {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await deleteUser(user); // may throw requires-recent-login
  } catch (e: any) {
    if (e?.code === "auth/requires-recent-login") {
      const provider = new GoogleAuthProvider();
      await reauthenticateWithPopup(user, provider);
      await deleteUser(user);
    } else {
      throw e;
    }
  }
}
