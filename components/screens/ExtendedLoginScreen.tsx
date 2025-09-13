"use client";

import React, { useState } from "react";
import { ArrowRight, Calendar, Phone } from "lucide-react";
import { useTheme } from "@/theme/ThemeProvider";

// Firebase
import { auth, db } from "@/lib/firebase";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  collection,
  getDocs,
  deleteDoc,
} from "firebase/firestore";
import {
  deleteUser,
  reauthenticateWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";

// Optional export for parent state typing
export type ParentProfile = {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  dob?: string | null; // required to proceed
  phone?: string | null; // optional
  createdAt?: any;
  updatedAt?: any;
};

interface ExtendedLoginScreenProps {
  userUid: string;
  initialDob?: string;
  initialPhone?: string;
  onComplete: (profile: ParentProfile) => void;
}

// Utilities
function calcAgeFromDob(dob: string): number {
  // dob = "YYYY-MM-DD"
  const [y, m, d] = dob.split("-").map(Number);
  const birth = new Date(y, (m || 1) - 1, d || 1);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const mm = today.getMonth() - birth.getMonth();
  if (mm < 0 || (mm === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

async function deleteParentFirestore(uid: string) {
  // Delete subcollection: parents/{uid}/students/*
  const studentsCol = collection(db, "parents", uid, "students");
  const studentsSnap = await getDocs(studentsCol); // list docs to delete iteratively
  for (const docSnap of studentsSnap.docs) {
    await deleteDoc(docSnap.ref);
  }
  // Delete parent profile document
  await deleteDoc(doc(db, "parents", uid));
}

async function deleteAuthUserWithReauth() {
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

// --- Self-Contained Animations ---
const AnimationStyles = () => (
  <style jsx global>{`
    @keyframes gradient-move {
      0%,
      100% {
        background-position: 0% 50%;
      }
      50% {
        background-position: 100% 50%;
      }
    }
    .gradient-anim {
      background-size: 200% 200%;
      animation: gradient-move 8s ease infinite;
    }
    @keyframes fade-in-screen {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    .animate-fade-in-screen {
      animation: fade-in-screen 0.5s ease-in-out;
    }
  `}</style>
);

const ExtendedLoginScreen: React.FC<ExtendedLoginScreenProps> = ({
  userUid,
  initialDob = "",
  initialPhone = "",
  onComplete,
}) => {
  const [dob, setDob] = useState(initialDob);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [underageMsg, setUnderageMsg] = useState<string | null>(null);

  // Theme
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Require DOB; phone is optional
  const canContinue = Boolean(dob);

  const handleSubmit = async () => {
    if (!canContinue || saving) return;
    setSaving(true);
    setError(null);
    setUnderageMsg(null);

    try {
      // 1) Age check
      const age = calcAgeFromDob(dob);
      if (age < 18) {
        // Block usage, show message, then delete data and account
        setUnderageMsg(
          "You cannot use this app. You must be at least 18 years old."
        );
        await deleteParentFirestore(userUid); // remove Firestore data while still authed
        await deleteAuthUserWithReauth(); // then delete Auth user (reauth if needed)
        return; // onAuthStateChanged upstream will handle redirect after deletion
      }

      // 2) Save profile for 18+ (phone optional)
      const ref = doc(db, "parents", userUid);
      const normalizedPhone = phone.trim() === "" ? null : phone.trim();

      await setDoc(
        ref,
        {
          dob,
          phone: normalizedPhone,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      // 3) Reload profile and bubble up
      const snap = await getDoc(ref);
      onComplete({
        uid: userUid,
        ...(snap.data() as Partial<ParentProfile>),
      } as ParentProfile);
    } catch (e: any) {
      setError(e?.message ?? "Failed to save details. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in-screen
      bg-[length:400%_400%] gradient-anim
      ${
        isDark
          ? "bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900"
          : "bg-gradient-to-br from-sky-200 via-amber-100 to-sky-300"
      }`}
    >
      <AnimationStyles />

      <div className="gradient-anim relative rounded-[32px] p-[3px] w-full max-w-md bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80">
        <div
          className={`w-full p-8 rounded-[29px] backdrop-blur-xl ${
            isDark ? "bg-slate-900/80" : "bg-white/60"
          }`}
        >
          <h2
            className={`text-2xl font-bold mb-2 ${
              isDark ? "text-white" : "text-slate-800"
            }`}
          >
            A Few More Details
          </h2>
          <p className={`${isDark ? "text-slate-400" : "text-slate-500"} mb-6`}>
            Please provide the following to complete your profile.
          </p>

          {/* Underage blocking message */}
          {underageMsg && (
            <p className="mb-4 text-sm text-center text-red-500">
              {underageMsg}
            </p>
          )}

          {/* Date of Birth Input */}
          <div className="mb-4">
            <label
              htmlFor="dob"
              className={`block text-sm font-medium mb-1 ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Date of Birth
            </label>
            <div className="relative">
              <Calendar
                className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              />
              <input
                type="date"
                id="dob"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-lg border text-base transition-colors
                  ${
                    isDark
                      ? "bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white/50 border-slate-300 text-slate-900 placeholder:text-slate-400"
                  }
                  focus:ring-2 focus:ring-sky-500 focus:outline-none`}
              />
            </div>
          </div>

          {/* Phone Number Input (optional) */}
          <div>
            <label
              htmlFor="phone"
              className={`block text-sm font-medium mb-1 ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Phone Number (optional)
            </label>
            <div className="relative">
              <Phone
                className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              />
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., +91 98765 43210"
                className={`w-full pl-10 pr-4 py-2 rounded-lg border text-base transition-colors
                  ${
                    isDark
                      ? "bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                      : "bg-white/50 border-slate-300 text-slate-900 placeholder:text-slate-400"
                  }
                  focus:ring-2 focus:ring-sky-500 focus:outline-none`}
              />
            </div>
            <p
              className={`mt-2 text-xs text-center px-2 ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              We need this to share your child's progress on your WhatsApp.
            </p>
          </div>

          {/* Error */}
          {error && (
            <p className="mt-4 text-sm text-center text-red-500">{error}</p>
          )}

          {/* Continue Button */}
          <div className="mt-8">
            <button
              onClick={handleSubmit}
              disabled={!canContinue || saving || Boolean(underageMsg)}
              className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-full shadow-lg transition-all duration-300 text-white
                ${
                  !canContinue || saving || Boolean(underageMsg)
                    ? "bg-gray-500/50 text-gray-300 cursor-not-allowed"
                    : "bg-sky-500 hover:scale-105"
                }`}
            >
              <span>{saving ? "Saving..." : "Continue"}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExtendedLoginScreen;
