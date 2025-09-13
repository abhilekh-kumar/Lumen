"use client";

import React, { useEffect, useState } from "react";
import {
  User,
  Book,
  Shield,
  ArrowRight,
  UploadCloud,
  AlertCircle,
} from "lucide-react";
import type { StudentData } from "@/types/student";

// Firestore: save ONLY name, grade (class), board
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// Local image helpers
import { studentImageKey } from "@/lib/student";

// ---------- SVG avatars ----------
const Avatar1 = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    role="img"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
  >
    <mask
      id="mask__beam"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="36"
      height="36"
    >
      <rect width="36" height="36" rx="72" fill="#FFFFFF" />
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#7C3AED" />
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(0 0) rotate(324 18 18) scale(1)"
        fill="#FFFFFF"
        rx="36"
      />
      <g transform="translate(-4 -4) rotate(4 18 18)">
        <path
          d="M15 21c2 1 4 1 6 0"
          stroke="#000000"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#000000" />
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#000000" />
      </g>
    </g>
  </svg>
);
const Avatar2 = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    role="img"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
  >
    <mask
      id="mask__beam"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="36"
      height="36"
    >
      <rect width="36" height="36" rx="72" fill="#FFFFFF" />
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#0EA5E9" />
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(4 4) rotate(344 18 18) scale(1.1)"
        fill="#FFFFFF"
        rx="36"
      />
      <g transform="translate(-2 -1) rotate(4 18 18)">
        <path d="M13,24 a1,1 0 0,0 20,0" fill="#000000"></path>
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#000000" />
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#000000" />
      </g>
    </g>
  </svg>
);
const Avatar3 = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    role="img"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
  >
    <mask
      id="mask__beam"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="36"
      height="36"
    >
      <rect width="36" height="36" rx="72" fill="#FFFFFF" />
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#10B981" />
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(8 8) rotate(10 18 18) scale(1.2)"
        fill="#F59E0B"
        rx="36"
      />
      <g transform="translate(4 -4) rotate(0 18 18)">
        <path
          d="M15 21c2 1 4 1 6 0"
          stroke="#000000"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#000000" />
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#000000" />
      </g>
    </g>
  </svg>
);
const Avatar4 = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    role="img"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
  >
    <mask
      id="mask__beam"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="36"
      height="36"
    >
      <rect width="36" height="36" rx="72" fill="#FFFFFF" />
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#F59E0B" />
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(0 0) rotate(323 18 18) scale(1.2)"
        fill="#EC4899"
        rx="6"
      />
      <g transform="translate(0 -5) rotate(9 18 18)">
        <path
          d="M15 21c2 1 4 1 6 0"
          stroke="#000000"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF" />
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF" />
      </g>
    </g>
  </svg>
);
const Avatar5 = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    role="img"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
  >
    <mask
      id="mask__beam"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="36"
      height="36"
    >
      <rect width="36" height="36" rx="72" fill="#FFFFFF" />
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#EC4899" />
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(3 7) rotate(345 18 18) scale(1)"
        fill="#7C3AED"
        rx="36"
      />
      <g transform="translate(1 -5) rotate(5 18 18)">
        <path d="M13,24 a1,1 0 0,0 10,0" fill="#FFFFFF" />
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF" />
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF" />
      </g>
    </g>
  </svg>
);

const premadeAvatars = [
  { id: "avatar1", Component: Avatar1 },
  { id: "avatar2", Component: Avatar2 },
  { id: "avatar3", Component: Avatar3 },
  { id: "avatar4", Component: Avatar4 },
  { id: "avatar5", Component: Avatar5 },
];

async function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

interface RegisterStudentScreenProps {
  parentUid: string;
  theme?: "light" | "dark";
  onRegister: (data: StudentData) => void;
  onCancel: () => void;
  studentDetails?: StudentData | null;
}

const RegisterStudentScreen: React.FC<RegisterStudentScreenProps> = ({
  parentUid,
  theme = "light",
  onRegister,
  onCancel,
  studentDetails,
}) => {
  const [image, setImage] = useState<File | string | null>(
    studentDetails?.image || null
  );
  const [imagePreview, setImagePreview] = useState<string | null>(
    typeof studentDetails?.image === "string"
      ? (studentDetails?.image as string)
      : studentDetails?.image
      ? URL.createObjectURL(studentDetails.image as File)
      : null
  );
  const [name, setName] = useState(studentDetails?.name || "");
  const [grade, setGrade] = useState(studentDetails?.grade || "");
  const [board, setBoard] = useState(studentDetails?.board || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    grade?: string;
    board?: string;
  }>({});

  const isDark = theme === "dark";
  const isEditMode = !!studentDetails;

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || files.length === 0) return;
    const file = files.item(0);
    if (!file) return;
    if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAvatarSelect = (avatarId: string) => {
    if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    setImage(avatarId);
    setImagePreview(avatarId);
  };

  const validate = () => {
    const fe: { name?: string; grade?: string; board?: string } = {};
    if (!name.trim()) fe.name = "Please enter the child's full name.";
    if (!grade.trim()) fe.grade = "Please select a class.";
    if (!board.trim()) fe.board = "Please select a board.";
    setFieldErrors(fe);
    return Object.keys(fe).length === 0;
  };

  const handleSubmit = async () => {
    if (saving) return;
    setError(null);

    if (!validate()) {
      return;
    }

    if (
      !parentUid ||
      typeof parentUid !== "string" ||
      parentUid.trim() === ""
    ) {
      setError("Missing parent UID. Please re-login and try again.");
      return;
    }

    setSaving(true);
    try {
      const studentsCol = collection(db, "parents", parentUid, "students");
      const created = await addDoc(studentsCol, {
        name: name.trim(),
        grade: grade.trim(),
        board: board.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        points: 100, // Initial 100 points free credit for new student
      });

      const key = studentImageKey(parentUid, created.id);
      if (image instanceof File) {
        const dataUrl = await readFileAsDataURL(image);
        localStorage.setItem(key, dataUrl);
      } else if (typeof image === "string") {
        localStorage.setItem(key, `avatar:${image}`);
      }

      onRegister({
        image,
        name: name.trim(),
        grade: grade.trim(),
        board: board.trim(),
      });
    } catch (e: any) {
      setError(e?.message ?? "Failed to register student.");
    } finally {
      setSaving(false);
    }
  };

  const renderAvatarPreview = () => {
    if (imagePreview) {
      if (imagePreview.startsWith("blob:")) {
        return (
          <img
            src={imagePreview}
            alt="Student preview"
            className="w-full h-full rounded-full object-cover"
          />
        );
      }
      const Selected = premadeAvatars.find(
        (a) => a.id === imagePreview
      )?.Component;
      if (Selected) return <Selected />;
    }
    return (
      <div className="text-center">
        <UploadCloud className="w-8 h-8 mx-auto text-slate-400" />
        <span className="text-xs text-slate-400 mt-1">Upload Photo</span>
      </div>
    );
  };

  if (isEditMode) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-md">
          <div
            className={`p-8 rounded-[18px] h-full ${
              isDark ? "bg-slate-900/80" : "bg-white/80"
            } backdrop-blur-sm text-center`}
          >
            <h2
              className={`text-3xl font-bold mb-4 ${
                isDark ? "text-white" : "text-slate-800"
              }`}
            >
              View Student
            </h2>
            <p
              className={`text-xl ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Coming Soon
            </p>
            <button
              onClick={onCancel}
              className={`mt-6 px-6 py-2 font-semibold rounded-full transition-colors ${
                isDark ? "hover:bg-slate-700" : "hover:bg-gray-200"
              }`}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-start pt-10">
      <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-2xl">
        <div
          className={`p-8 rounded-[18px] h-full ${
            isDark ? "bg-slate-900/80" : "bg-white/80"
          } backdrop-blur-sm`}
        >
          <h2
            className={`text-3xl font-bold mb-2 ${
              isDark ? "text-white" : "text-slate-800"
            }`}
          >
            Register Student
          </h2>
          <p className={`${isDark ? "text-slate-400" : "text-slate-500"} mb-8`}>
            Enter your child's details to begin their learning journey.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="flex flex-col items-center justify-center">
              <label
                htmlFor="student-image"
                className="w-40 h-40 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors hover:border-sky-500 hover:bg-sky-500/10"
              >
                {renderAvatarPreview()}
              </label>
              <input
                type="file"
                id="student-image"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />

              <div className="mt-4 text-center">
                <p
                  className={`text-sm mb-2 ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Or choose an avatar
                </p>
                <div className="flex items-center justify-center gap-2">
                  {premadeAvatars.map(({ id, Component }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleAvatarSelect(id)}
                      className={`w-12 h-12 rounded-full transition-all duration-200 ${
                        imagePreview === id
                          ? "ring-4 ring-offset-2 ring-sky-500"
                          : "ring-0"
                      }`}
                      aria-label={`Choose ${id}`}
                    >
                      <Component />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className={`block text-sm font-medium mb-1 ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  />
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border text-base ${
                      isDark
                        ? "bg-slate-800/50 border-slate-700 text-white"
                        : "bg-white/50 border-slate-300 text-slate-900"
                    } focus:ring-2 focus:ring-sky-500 focus:outline-none`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="grade"
                  className={`block text-sm font-medium mb-1 ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  Class / Grade
                </label>
                <div className="relative">
                  <Book
                    className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  />
                  <select
                    id="grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border text-base appearance-none ${
                      isDark
                        ? "bg-slate-800/50 border-slate-700 text-white"
                        : "bg-white/50 border-slate-300 text-slate-900"
                    } focus:ring-2 focus:ring-sky-500 focus:outline-none`}
                  >
                    <option value="">Select Class</option>
                    {Array.from({ length: 7 }, (_, i) => String(i + 6)).map(
                      (g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      )
                    )}
                  </select>
                </div>
                {fieldErrors.grade && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {fieldErrors.grade}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="board"
                  className={`block text-sm font-medium mb-1 ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  Board
                </label>
                <div className="relative">
                  <Shield
                    className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  />
                  <select
                    id="board"
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border text-base appearance-none ${
                      isDark
                        ? "bg-slate-800/50 border-slate-700 text-white"
                        : "bg-white/50 border-slate-300 text-slate-900"
                    } focus:ring-2 focus:ring-sky-500 focus:outline-none`}
                  >
                    <option value="">Select Board</option>
                    {[
                      "CBSE",
                      "ICSE",
                      "State Board",
                      "IB",
                      "IGCSE",
                      "Other",
                    ].map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                {fieldErrors.board && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {fieldErrors.board}
                  </p>
                )}
              </div>
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <div className="mt-8 flex items-center justify-end gap-4">
            <button
              onClick={onCancel}
              className={`px-6 py-2 font-semibold rounded-full transition-colors ${
                isDark ? "hover:bg-slate-700" : "hover:bg-gray-200"
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-full shadow-lg transition-all duration-300 text-white ${
                saving
                  ? "bg-gray-500/50 text-gray-300 cursor-not-allowed"
                  : "bg-sky-500 hover:scale-105"
              }`}
            >
              {saving ? "Saving..." : "Register Student"}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterStudentScreen;
