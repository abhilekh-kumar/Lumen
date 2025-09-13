"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  RefreshCcw,
} from "lucide-react";

import RegisterStudentScreen from "@/components/screens/RegisterStudent";
import GameScreen from "@/components/screens/GameScreen";
import LearnPage from "@/components/screens/LearnPage";

import { StudentData } from "@/types/student";
import { GameStatus } from "@/types/gamestatus";
import { useTheme } from "@/theme/ThemeProvider";

import { useRouter } from "next/navigation";
import { logout } from "@/lib/authClient";

import { studentImageKey } from "@/lib/student";

/* ... AnimationStyles, CircularProgress, LinearProgress, Lifebar, Points, Avatar1..5, premadeAvatars, NotificationModal stay unchanged ... */

interface AnalyticsData {
  studyHoursPercentage: number;
  questionsAnswered: { answered: number; total: number };
  chaptersLeft: number; // percentage 0-100
  focusTiming: number; // hours
}

interface DashboardScreenProps {
  parentUid: string;
  initialStudent?: (StudentData & { id?: string }) | null;
  initialAvatarNeeded?: boolean;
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

  const [registeredStudent, setRegisteredStudent] = useState<
    (StudentData & { id?: string }) | null
  >(initialStudent || null);
  const [gameStatus, setGameStatus] = useState<GameStatus | null>(
    initialGameStatus ?? { lives: 5, points: 100 }
  );
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    initialAnalytics ?? null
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
  const [showAvatarPrompt, setShowAvatarPrompt] = useState<boolean>(
    Boolean(initialStudent && initialAvatarNeeded)
  );

  const router = useRouter();
  const handleSignOut = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    await logout();
    router.push("/");
  };

  // Always create fake analytics for demos once a student exists
  useEffect(() => {
    if (registeredStudent && !analyticsData) {
      setHasStartedClass(true);
      setAnalyticsData({
        studyHoursPercentage: 72,
        questionsAnswered: { answered: 18, total: 25 },
        chaptersLeft: 60,
        focusTiming: 2.3,
      });
    }
  }, [registeredStudent, analyticsData]);

  const regenerateMockAnalytics = () => {
    // Simple randomized demo values
    const answered = Math.floor(10 + Math.random() * 20);
    const total = Math.max(answered, Math.floor(20 + Math.random() * 10));
    const studyPct = Math.floor(40 + Math.random() * 60);
    const syllabusPct = Math.floor(30 + Math.random() * 70);
    const focusHrs = Number((1 + Math.random() * 3.5).toFixed(1));
    setAnalyticsData({
      studyHoursPercentage: studyPct,
      questionsAnswered: { answered, total },
      chaptersLeft: syllabusPct,
      focusTiming: focusHrs,
    });
  };

  const handleRegisterStudent = (data: StudentData & { id?: string }) => {
    setRegisteredStudent(data);
    setGameStatus({ lives: 5, points: 100 }); // free credit reflected in header immediately
    // Seed fake analytics right away
    setHasStartedClass(true);
    setAnalyticsData({
      studyHoursPercentage: 65,
      questionsAnswered: { answered: 12, total: 20 },
      chaptersLeft: 55,
      focusTiming: 1.8,
    });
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
            currentGameStatus={gameStatus || { lives: 5, points: 100 }}
          />
        );
      case "learn":
        return <LearnPage userId="user_demo" />;
      case "settings":
        return (
          <div className="flex justify-center items-center mt-10">
            {/* settings UI unchanged */}
            <div
              className={`p-10 rounded-[18px] ${
                isDark ? "bg-slate-900/80" : "bg-white/80"
              } backdrop-blur-sm text-center`}
            >
              <h2 className="text-2xl font-bold mb-4">Theme</h2>
              {/* ...rest of settings ... */}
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

        // With fake analytics seeded above
        if (hasStartedClass && analyticsData) {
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
            <div className="space-y-6">
              <div className="flex items-center justify-end">
                <button
                  onClick={regenerateMockAnalytics}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500 text-white hover:opacity-90"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Regenerate mock analytics
                </button>
              </div>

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
            </div>
          );
        }

        // fallback message if something is off
        return (
          <div className="text-center mt-10">
            <p>Analytics data is currently unavailable.</p>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-screen w-full">
      {/* ...background layers unchanged... */}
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
                {/* nav buttons unchanged */}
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
