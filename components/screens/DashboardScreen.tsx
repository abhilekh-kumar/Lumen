"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Gamepad2,
  Settings,
  User,
  BarChart,
  Target,
  Clock,
  Star,
  Heart,
  CheckCircle,
} from "lucide-react";

import RegisterStudentScreen from "@/components/screens/RegisterStudent";
import GameScreen from "@/components/screens/GameScreen";
import LearnPage from "@/components/screens/LearnPage";

import { StudentData } from "@/types/student";
import { GameStatus } from "@/types/gamestatus";
import { useTheme } from "@/theme/ThemeProvider";

// NEW: sign out + router
import { useRouter } from "next/navigation";
import { logout } from "@/lib/authClient"; // wraps signOut(auth)

// NEW: helpers for local avatar/photo
import { studentImageKey } from "@/lib/student";

const AnimationStyles: React.FC = () => (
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
    @keyframes progress-circle-anim {
      from {
        stroke-dashoffset: var(--circumference);
      }
      to {
        stroke-dashoffset: var(--offset);
      }
    }
    .animate-progress-circle {
      animation: progress-circle-anim 1s 0.5s ease-out forwards;
    }
    @keyframes progress-bar-anim {
      from {
        width: 0%;
      }
      to {
        width: var(--percentage);
      }
    }
    .animate-progress-bar {
      animation: progress-bar-anim 1s 0.5s ease-out forwards;
    }
  `}</style>
);

const CircularProgress: React.FC<any> = ({
  percentage,
  label,
  colorClass,
  size = 120,
  valueText,
}) => {
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const style = {
    "--circumference": circumference,
    "--offset": offset,
  } as React.CSSProperties;
  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <div style={{ width: size, height: size }} className="relative">
        <svg className="w-full h-full" viewBox={`0 0 ${size} ${size}`}>
          <circle
            className="text-gray-200/50 dark:text-slate-700/50"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <circle
            className={`${colorClass} animate-progress-circle`}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={style}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-xl font-bold">
          {valueText || `${percentage}%`}
        </div>
      </div>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </p>
    </div>
  );
};

const LinearProgress: React.FC<any> = ({ percentage, label, colorClass }) => {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
          {label}
        </p>
        <p className={`text-sm font-bold ${colorClass}`}>{percentage}%</p>
      </div>
      <div className="w-full bg-gray-200/50 dark:bg-slate-700/50 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full ${colorClass} animate-progress-bar`}
          style={{ "--percentage": `${percentage}%` } as React.CSSProperties}
        />
      </div>
    </div>
  );
};

const Lifebar: React.FC<any> = ({ currentLives, maxLives = 5 }) => (
  <div className="flex items-center gap-1.5">
    <span className="font-semibold text-xs hidden sm:inline">Life:</span>
    <div className="flex items-center gap-1">
      {[...Array(maxLives)].map((_, index) => (
        <Heart
          key={index}
          className={`w-5 h-5 transition-colors duration-300 ${
            index < currentLives
              ? "text-red-500 fill-red-500"
              : "text-gray-300 dark:text-slate-600"
          }`}
        />
      ))}
    </div>
  </div>
);

const Points: React.FC<any> = ({ value }) => (
  <div className="flex items-center gap-1.5">
    <span className="font-semibold text-xs hidden sm:inline">Points:</span>
    <div className="flex items-center gap-1 font-bold text-amber-500">
      <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
      <span className="text-sm">{value.toLocaleString()}</span>
    </div>
  </div>
);

// SVG avatars (restored)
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
      <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#7C3AED"></rect>
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(0 0) rotate(324 18 18) scale(1)"
        fill="#FFFFFF"
        rx="36"
      ></rect>
      <g transform="translate(-4 -4) rotate(4 18 18)">
        <path
          d="M15 21c2 1 4 1 6 0"
          stroke="#000000"
          fill="none"
          strokeLinecap="round"
        ></path>
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#000000"></rect>
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#000000"></rect>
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
      <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#0EA5E9"></rect>
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(4 4) rotate(344 18 18) scale(1.1)"
        fill="#FFFFFF"
        rx="36"
      ></rect>
      <g transform="translate(-2 -1) rotate(4 18 18)">
        <path d="M13,24 a1,1 0 0,0 20,0" fill="#000000"></path>
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#000000"></rect>
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#000000"></rect>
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
      <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#10B981"></rect>
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(8 8) rotate(10 18 18) scale(1.2)"
        fill="#F59E0B"
        rx="36"
      ></rect>
      <g transform="translate(4 -4) rotate(0 18 18)">
        <path
          d="M15 21c2 1 4 1 6 0"
          stroke="#000000"
          fill="none"
          strokeLinecap="round"
        ></path>
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#000000"></rect>
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#000000"></rect>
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
      <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#F59E0B"></rect>
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(0 0) rotate(323 18 18) scale(1.2)"
        fill="#EC4899"
        rx="6"
      ></rect>
      <g transform="translate(0 -5) rotate(9 18 18)">
        <path
          d="M15 21c2 1 4 1 6 0"
          stroke="#000000"
          fill="none"
          strokeLinecap="round"
        ></path>
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF"></rect>
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF"></rect>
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
      <rect width="36" height="36" rx="72" fill="#FFFFFF"></rect>
    </mask>
    <g mask="url(#mask__beam)">
      <rect width="36" height="36" fill="#EC4899"></rect>
      <rect
        x="0"
        y="0"
        width="36"
        height="36"
        transform="translate(3 7) rotate(345 18 18) scale(1)"
        fill="#7C3AED"
        rx="36"
      ></rect>
      <g transform="translate(1 -5) rotate(5 18 18)">
        <path d="M13,24 a1,1 0 0,0 10,0" fill="#FFFFFF"></path>
        <rect x="14" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF"></rect>
        <rect x="20" y="14" width="1.5" height="2" rx="1" fill="#FFFFFF"></rect>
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

const NotificationModal = ({
  message,
  onDismiss,
  isDark,
}: {
  message: string;
  onDismiss: () => void;
  isDark: boolean;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
    <div
      className={`gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-sm`}
    >
      <div
        className={`p-6 rounded-[18px] h-full ${
          isDark ? "bg-slate-900/90" : "bg-white/90"
        } backdrop-blur-sm text-center`}
      >
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <p className="font-semibold">{message}</p>
        <button
          onClick={onDismiss}
          className="mt-6 px-6 py-2 font-semibold rounded-full bg-sky-500 text-white"
        >
          OK
        </button>
      </div>
    </div>
  </div>
);

interface AnalyticsData {
  studyHoursPercentage: number;
  questionsAnswered: { answered: number; total: number };
  chaptersLeft: number;
  focusTiming: number;
}

interface DashboardScreenProps {
  parentUid: string;
  initialStudent?: StudentData | null; // should contain at least: id, name, grade, board
  initialAvatarNeeded?: boolean; // true if no local image/avatar stored yet
  initialGameStatus?: GameStatus | null;
  initialAnalytics?: AnalyticsData | null;
  hasStartedClass?: boolean;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({
  parentUid,
  initialStudent = null,
  initialAvatarNeeded = false,
  initialGameStatus = null,
  initialAnalytics = null,
  hasStartedClass: initialHasStartedClass = false,
}) => {
  const [currentView, setCurrentView] = useState<
    "analytics" | "register" | "game" | "learn" | "settings"
  >("analytics");

  const [registeredStudent, setRegisteredStudent] =
    useState<StudentData | null>(initialStudent || null);
  const [gameStatus, setGameStatus] = useState<GameStatus | null>(
    initialGameStatus
  );
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    initialAnalytics
  );
  const [hasStartedClass, setHasStartedClass] = useState<boolean>(
    initialHasStartedClass
  );

  const { theme, mode, setMode, setTheme, toggleTheme } = useTheme();
  const [forcedGameTheme, setForcedGameTheme] = useState(false);

  const [transitionState, setTransitionState] = useState({
    inProgress: false,
    origin: { x: 0, y: 0 },
    newTheme: theme === "dark" ? "game" : "lumen",
  });
  const [notification, setNotification] = useState<string | null>(null);

  // NEW: avatar prompt for existing student with no local image
  const [showAvatarPrompt, setShowAvatarPrompt] = useState<boolean>(
    Boolean(initialStudent && initialAvatarNeeded)
  );

  // Router + Sign out
  const router = useRouter();
  const handleSignOut = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    await logout();
    router.push("/");
  };

  const handleRegisterStudent = (data: StudentData & { id?: string }) => {
    // After successful registration, RegisterStudentScreen already saved local image (data URL or avatar) using the created id
    setRegisteredStudent(data);
    setGameStatus({ lives: 5, points: 100 });
    setCurrentView("analytics");
  };

  const handlePlayGame = (gameId: string, cost: number, duration: number) => {
    if (gameStatus) {
      const newPoints = gameStatus.points - cost;
      setGameStatus((prev) => ({ ...prev!, points: newPoints }));
      setNotification(
        `Success! Your new point balance is ${newPoints.toLocaleString()}.`
      );
    }
  };

  const handleNav = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newView: "analytics" | "register" | "game" | "learn" | "settings"
  ) => {
    const rect = event?.currentTarget.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    const targetTheme =
      newView === "game" ? "game" : theme === "dark" ? "game" : "lumen";
    setTransitionState({ inProgress: true, origin, newTheme: targetTheme });

    setTimeout(() => {
      setForcedGameTheme(newView === "game");
      setCurrentView(newView);
      setTransitionState({ inProgress: false, origin, newTheme: targetTheme });
    }, 800);
  };

  const isDark = forcedGameTheme || theme === "dark";

  // Helper to render the student icon (prefers localStorage image/avatar when student id is known)
  const renderStudentIcon = (): React.ReactNode => {
    const id =
      (registeredStudent as any)?.id ?? (initialStudent as any)?.id ?? null;
    if (id) {
      const key = studentImageKey(parentUid, id);
      const local =
        typeof window !== "undefined" ? localStorage.getItem(key) : null;
      if (local) {
        if (local.startsWith("avatar:")) {
          const avatarId = local.slice("avatar:".length);
          const Selected = premadeAvatars.find(
            (a) => a.id === avatarId
          )?.Component;
          if (Selected) return <Selected />;
        } else {
          // assume data URL
          return (
            <img
              src={local}
              alt="Student"
              className="w-full h-full rounded-full object-cover"
            />
          );
        }
      }
    }
    // Fallback to in-memory image (for same-session newly registered without id on type)
    if (registeredStudent && registeredStudent.image) {
      if (typeof registeredStudent.image === "string") {
        const SelectedAvatar = premadeAvatars.find(
          (a) => a.id === registeredStudent.image
        )?.Component;
        if (SelectedAvatar) return <SelectedAvatar />;
      } else if (registeredStudent.image instanceof File) {
        return (
          <img
            src={URL.createObjectURL(registeredStudent.image)}
            alt={registeredStudent.name}
            className="w-full h-full rounded-full object-cover"
          />
        );
      }
    }
    return <User className="w-6 h-6 text-gray-500" />;
  };

  // Simple avatar prompt (modal) when existing student has no local image saved yet
  const AvatarPrompt: React.FC = () => {
    const sid =
      (registeredStudent as any)?.id ?? (initialStudent as any)?.id ?? null;
    if (!sid) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 w-full max-w-sm">
          <h3 className="text-lg font-semibold mb-3">Choose an avatar</h3>
          <div className="flex items-center justify-center gap-2 mb-4">
            {premadeAvatars.map(({ id, Component }) => (
              <button
                key={id}
                onClick={() => {
                  const key = studentImageKey(parentUid, sid);
                  if (typeof window !== "undefined") {
                    localStorage.setItem(key, `avatar:${id}`);
                  }
                  // reflect in UI immediately
                  setRegisteredStudent((prev) =>
                    prev ? ({ ...prev, image: id } as any) : prev
                  );
                  setShowAvatarPrompt(false);
                }}
                className="w-12 h-12 rounded-full hover:ring-4 ring-sky-500"
                aria-label={`Choose ${id}`}
              >
                <Component />
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAvatarPrompt(false)}
            className="px-4 py-2 rounded-full bg-gray-200 dark:bg-slate-700"
          >
            Not now
          </button>
        </div>
      </div>
    );
  };

  const renderMainContent = (): React.ReactNode => {
    switch (currentView) {
      case "register":
        return (
          <RegisterStudentScreen
            theme={isDark ? "dark" : "light"}
            onRegister={handleRegisterStudent}
            onCancel={() => setCurrentView("analytics")}
            studentDetails={registeredStudent}
            parentUid={parentUid}
          />
        );
      case "game":
        return (
          <GameScreen
            theme={"game"}
            onPlayGame={handlePlayGame}
            currentGameStatus={gameStatus || { lives: 5, points: 0 }}
          />
        );
      case "learn":
        return <LearnPage userId="user_demo" />;
      case "settings":
        return (
          <div className="flex justify-center items-center mt-10">
            <div
              className={`p-10 rounded-[18px] ${
                isDark ? "bg-slate-900/80" : "bg-white/80"
              } backdrop-blur-sm text-center`}
            >
              <h2 className="text-2xl font-bold mb-4">Theme</h2>

              <div className="flex items-center justify-center gap-3 mb-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mode === "system"}
                    onChange={(e) =>
                      setMode(
                        e.target.checked
                          ? "system"
                          : theme === "dark"
                          ? "dark"
                          : "light"
                      )
                    }
                  />
                  <span
                    className={isDark ? "text-slate-300" : "text-slate-700"}
                  >
                    Follow system setting
                  </span>
                </label>
              </div>

              <div
                className={`flex items-center justify-center gap-3 mb-6 ${
                  mode === "system" ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <span className={isDark ? "text-slate-400" : "text-slate-600"}>
                  Light
                </span>
                <label className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={theme === "dark"}
                    onChange={() => toggleTheme()}
                  />
                  <div className="w-12 h-7 bg-gray-300 rounded-full peer-checked:bg-sky-500 transition-colors"></div>
                  <div className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                </label>
                <span className={isDark ? "text-slate-300" : "text-slate-700"}>
                  Dark
                </span>
              </div>

              <div
                className={`flex items-center justify-center gap-3 ${
                  mode === "system" ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <button
                  onClick={() => setTheme("light")}
                  className={`px-5 py-2 rounded-full font-semibold ${
                    theme === "light"
                      ? "bg-sky-500 text-white"
                      : isDark
                      ? "bg-slate-800 text-slate-200"
                      : "bg-gray-200 text-slate-800"
                  }`}
                >
                  Light
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`px-5 py-2 rounded-full font-semibold ${
                    theme === "dark"
                      ? "bg-sky-500 text-white"
                      : isDark
                      ? "bg-slate-800 text-slate-200"
                      : "bg-gray-200 text-slate-800"
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>
          </div>
        );
      case "analytics":
      default:
        if (!registeredStudent) {
          return (
            <div className="flex justify-center items-center mt-10">
              <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-lg">
                <div
                  className={`p-10 rounded-[18px] h-full ${
                    isDark ? "bg-slate-900/80" : "bg-white/80"
                  } backdrop-blur-sm text-center`}
                >
                  <Star className="w-12 h-12 text-amber-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">
                    No Student Registered
                  </h3>
                  <button
                    onClick={() => setCurrentView("register")}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-full shadow-lg transition-transform duration-300 hover:scale-105 bg-sky-500 text-white"
                  >
                    Register Student
                  </button>
                </div>
              </div>
            </div>
          );
        }
        if (!hasStartedClass || !analyticsData) {
          return (
            <div className="flex justify-center items-center mt-10">
              <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-lg">
                <div
                  className={`p-10 rounded-[18px] h-full ${
                    isDark ? "bg-slate-900/80" : "bg-white/80"
                  } backdrop-blur-sm text-center`}
                >
                  <BookOpen className="w-12 h-12 text-sky-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Ready to Begin!</h3>
                  <p
                    className={`${
                      isDark ? "text-slate-400" : "text-slate-500"
                    } mb-6`}
                  >
                    Your child is registered. It's time to start the first
                    class!
                  </p>
                  <button
                    onClick={(e) => {
                      setHasStartedClass(true);
                      handleNav(e, "learn");
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 font-semibold rounded-full shadow-lg transition-transform duration-300 hover:scale-105 bg-green-500 text-white"
                  >
                    Start Studying
                  </button>
                </div>
              </div>
            </div>
          );
        }
        if (analyticsData) {
          const questionsPercentage =
            analyticsData.questionsAnswered.total > 0
              ? Math.round(
                  (analyticsData.questionsAnswered.answered /
                    analyticsData.questionsAnswered.total) *
                    100
                )
              : 0;
          const questionsValueText = `${analyticsData.questionsAnswered.answered}/${analyticsData.questionsAnswered.total}`;
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 shadow-[0_0_25px_rgba(56,189,248,0.2),_0_0_40px_rgba(251,191,36,0.1)]">
                <div
                  className={`p-6 rounded-[18px] h-full ${
                    isDark ? "bg-slate-900/80" : "bg-white/80"
                  } backdrop-blur-sm`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <Clock className="w-6 h-6 text-sky-500" />
                    <h3 className="font-semibold">Study Hours</h3>
                  </div>
                  <div className="flex justify-center">
                    <CircularProgress
                      percentage={analyticsData.studyHoursPercentage}
                      label="Daily Goal"
                      colorClass="text-sky-500"
                    />
                  </div>
                </div>
              </div>
              <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 shadow-[0_0_25px_rgba(56,189,248,0.2),_0_0_40px_rgba(251,191,36,0.1)]">
                <div
                  className={`p-6 rounded-[18px] h-full ${
                    isDark ? "bg-slate-900/80" : "bg-white/80"
                  } backdrop-blur-sm`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <BarChart className="w-6 h-6 text-green-500" />
                    <h3 className="font-semibold">Questions Answered</h3>
                  </div>
                  <div className="flex justify-center">
                    <CircularProgress
                      percentage={questionsPercentage}
                      label="Last Class"
                      colorClass="text-green-500"
                      valueText={questionsValueText}
                    />
                  </div>
                </div>
              </div>
              <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 shadow-[0_0_25px_rgba(56,189,248,0.2),_0_0_40px_rgba(251,191,36,0.1)]">
                <div
                  className={`p-6 rounded-[18px] h-full ${
                    isDark ? "bg-slate-900/80" : "bg-white/80"
                  } backdrop-blur-sm`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <BookOpen className="w-6 h-6 text-amber-500" />
                    <h3 className="font-semibold">Chapter Progress</h3>
                  </div>
                  <LinearProgress
                    percentage={analyticsData.chaptersLeft}
                    label="Syllabus Covered"
                    colorClass="bg-amber-500"
                  />
                </div>
              </div>
              <div className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 shadow-[0_0_25px_rgba(56,189,248,0.2),_0_0_40px_rgba(251,191,36,0.1)]">
                <div
                  className={`p-6 rounded-[18px] h-full flex flex-col ${
                    isDark ? "bg-slate-900/80" : "bg-white/80"
                  } backdrop-blur-sm`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <Target className="w-6 h-6 text-indigo-500" />
                    <h3 className="font-semibold">Focus Timing</h3>
                  </div>
                  <div className="flex-grow flex flex-col items-center justify-center">
                    <p className="text-4xl font-bold text-indigo-500">
                      {analyticsData.focusTiming.toFixed(1)}{" "}
                      <span className="text-2xl font-medium text-gray-500 dark:text-gray-400 ml-1">
                        hrs
                      </span>
                    </p>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">
                      Today's Session
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        }
        return (
          <div className="text-center mt-10">
            <p>Analytics data is currently unavailable.</p>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-screen w-full">
      <AnimationStyles />
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          !forcedGameTheme && theme === "light" ? "opacity-100" : "opacity-0"
        } gradient-anim bg-[length:200%_200%] bg-gradient-to-br from-sky-100 via-amber-50 to-sky-200`}
      ></div>
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          forcedGameTheme || theme === "dark" ? "opacity-100" : "opacity-0"
        } gradient-anim bg-[length:200%_200%] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900`}
      ></div>
      <div
        className={`fixed inset-0 z-50 pointer-events-none transition-[clip-path] duration-700 ease-in-out ${
          transitionState.newTheme === "game"
            ? "gradient-anim bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900"
            : "gradient-anim bg-gradient-to-br from-sky-100 via-amber-50 to-sky-200"
        }`}
        style={{
          clipPath: transitionState.inProgress
            ? `circle(150% at ${transitionState.origin.x}px ${transitionState.origin.y}px)`
            : `circle(0% at ${transitionState.origin.x}px ${transitionState.origin.y}px)`,
        }}
      />
      <div
        className={`relative z-10 min-h-screen ${
          isDark ? "text-white" : "text-slate-800"
        }`}
      >
        <header
          className={`sticky top-0 z-40 w-full backdrop-blur-md border-b ${
            isDark
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white/60 border-gray-200"
          }`}
        >
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-6">
                <button
                  onClick={(e) => handleNav(e, "register")}
                  className={`text-sm font-semibold flex items-center gap-2 transition-colors ${
                    isDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <Star className="w-4 h-4 text-amber-400" />
                  {registeredStudent ? "View Profile" : "Register Student"}
                </button>
                <button
                  onClick={(e) => handleNav(e, "analytics")}
                  className={`text-sm font-semibold flex items-center gap-2 transition-colors ${
                    isDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <BarChart className="w-4 h-4 text-indigo-500" /> Analytics
                  Page
                </button>
                <button
                  onClick={(e) => handleNav(e, "learn")}
                  className={`text-sm font-semibold flex items-center gap-2 transition-colors ${
                    isDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-sky-500" /> Learn
                </button>
                <button
                  onClick={(e) => handleNav(e, "game")}
                  className={`text-sm font-semibold flex items-center gap-2 transition-colors ${
                    isDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <Gamepad2 className="w-4 h-4 text-green-500" /> Game
                </button>
                <button
                  onClick={(e) => handleNav(e, "settings")}
                  className={`text-sm font-semibold flex items-center gap-2 transition-colors ${
                    isDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <Settings className="w-4 h-4 text-gray-500" /> Settings
                </button>
              </div>
              <div className="flex items-center gap-4">
                {registeredStudent && gameStatus && (
                  <div
                    className={`hidden md:flex items-center gap-4 p-2 rounded-full border ${
                      isDark
                        ? "bg-slate-800/40 border-slate-700"
                        : "bg-white/60 border-gray-200"
                    }`}
                  >
                    <Lifebar currentLives={gameStatus.lives} />
                    <div
                      className={`w-px h-5 ${
                        isDark ? "bg-slate-700" : "bg-gray-200"
                      }`}
                    ></div>
                    <Points value={gameStatus.points} />
                  </div>
                )}

                {/* Sign out button */}
                <button
                  onClick={handleSignOut}
                  className={`text-sm font-semibold flex items-center gap-2 transition-colors ${
                    isDark
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-black"
                  }`}
                  aria-label="Sign out"
                >
                  Sign out
                </button>

                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-200 dark:bg-slate-800 ring-2 ring-offset-2 ring-offset-transparent ring-sky-500">
                  {renderStudentIcon()}
                </div>
              </div>
            </div>
          </nav>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">
              {currentView.charAt(0).toUpperCase() + currentView.slice(1)}
            </h1>
          </div>
          {renderMainContent()}
        </main>
      </div>

      {notification && (
        <NotificationModal
          message={notification}
          onDismiss={() => setNotification(null)}
          isDark={isDark}
        />
      )}

      {showAvatarPrompt && <AvatarPrompt />}
    </div>
  );
};

export default DashboardScreen;
