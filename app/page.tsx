"use client";

import React, { useEffect, useState } from "react";
import AuthScreen from "@/components/screens/AuthScreen";
import LoadingScreen from "@/components/ui/LoadingScreen";
import ExtendedLoginScreen from "@/components/screens/ExtendedLoginScreen";
import DashboardScreen from "@/components/screens/DashboardScreen";

import type { User } from "firebase/auth";
import {
  watchAuth,
  signInParent,
  completeRedirectIfNeeded,
} from "@/lib/authClient";

// Firestore for parent profile bootstrap
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

// Students helper: latest student + local image key
import { listStudents, studentImageKey } from "@/lib/student";
import type { StudentDoc } from "@/lib/student";

type ParentProfile = {
  uid: string;
  dob?: string | null;
  phone?: string | null;
};

export default function Page() {
  const [user, setUser] = useState<User | null>(null);
  const [authInit, setAuthInit] = useState(true);

  const [profile, setProfile] = useState<ParentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Keep as any to satisfy current DashboardScreen usage (expects id/name/grade/board at minimum)
  const [initialStudent, setInitialStudent] = useState<any | null>(null);
  const [initialAvatarNeeded, setInitialAvatarNeeded] =
    useState<boolean>(false);
  const [studentLoading, setStudentLoading] = useState(false);

  useEffect(() => {
    let active = true;
    let unsub: (() => void) | null = null;

    // 1) Finish any pending redirect sign-in before installing the auth listener [3]
    completeRedirectIfNeeded()
      .catch(() => null)
      .finally(() => {
        if (!active) return;

        // 2) Auth listener after redirect is handled [3]
        unsub = watchAuth(async (u) => {
          if (!active) return;

          setUser(u);
          setAuthInit(false);

          if (!u) {
            setProfile(null);
            setInitialStudent(null);
            setInitialAvatarNeeded(false);
            return;
          }

          // 3) Ensure parent profile exists at parents/{uid} [1]
          setProfileLoading(true);
          try {
            const ref = doc(db, "parents", u.uid);
            const snap = await getDoc(ref); // one-time read [1]
            if (!snap.exists()) {
              await setDoc(
                ref,
                {
                  uid: u.uid,
                  dob: null,
                  phone: null,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                },
                { merge: true }
              );
              const createdSnap = await getDoc(ref); // hydrate after upsert [1]
              setProfile(
                (createdSnap.data() as ParentProfile) ?? {
                  uid: u.uid,
                  dob: null,
                  phone: null,
                }
              );
            } else {
              setProfile(snap.data() as ParentProfile);
            }
          } finally {
            if (active) setProfileLoading(false);
          }

          // 4) Fetch latest student and narrow to a single StudentDoc via Array.isArray guard [1][2]
          setStudentLoading(true);
          try {
            const rowsMaybe = (await listStudents(u.uid, 1)) as unknown; // could be StudentDoc[] from helper
            let mostRecent: StudentDoc | null = null; // target type for downstream use
            if (Array.isArray(rowsMaybe) && rowsMaybe.length > 0) {
              mostRecent = rowsMaybe as unknown as StudentDoc; // safe first element pick
            }

            setInitialStudent(mostRecent);

            if (mostRecent) {
              const key = studentImageKey(u.uid, mostRecent.id);
              const local =
                typeof window !== "undefined"
                  ? localStorage.getItem(key)
                  : null; // string | null [5]
              setInitialAvatarNeeded(!local);
            } else {
              setInitialAvatarNeeded(false);
            }
          } finally {
            if (active) setStudentLoading(false);
          }
        });
      });

    return () => {
      active = false;
      if (unsub) unsub();
    };
  }, []);

  const handleLogin = async () => {
    await signInParent(); // popup-first; redirect fallback handled in auth client [3]
  };

  // Auth bootstrap
  if (authInit) return <LoadingScreen />; // waits for redirect completion + auth state [3]

  // Not signed in
  if (!user) return <AuthScreen onLogin={handleLogin} />; // show login screen [3]

  // Parent profile bootstrap
  if (profileLoading || !profile) return <LoadingScreen />; // wait for parents/{uid} init [1]

  // Extended profile capture
  if (!profile.dob) {
    return (
      <ExtendedLoginScreen
        userUid={user.uid}
        initialDob={profile.dob ?? ""}
        initialPhone={profile.phone ?? ""}
        onComplete={(next) => setProfile(next)}
      />
    );
  }

  // Wait for latest student lookup
  if (studentLoading) return <LoadingScreen />; // avoid rendering dashboard until student check finished [1]

  // Dashboard gets parentUid, latest student (or null), and whether to prompt for avatar locally
  return (
    <DashboardScreen
      parentUid={user.uid}
      initialStudent={initialStudent}
      initialAvatarNeeded={initialAvatarNeeded}
    />
  );
}
