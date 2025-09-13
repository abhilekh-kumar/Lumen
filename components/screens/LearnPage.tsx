"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpen } from "lucide-react";

import MiniGamesHub from "@/components/screens/MiniGames/MiniGamesHub";

import { useTheme } from "@/theme/ThemeProvider";

// ---- Types for mock DB ----
type User = { id: string; classIds: string[] };
type ClassDoc = { id: string; label: string };
type Subject = { id: string; classId: string; name: string };
type Chapter = { id: string; subjectId: string; title: string };

type DbShape = {
  users: User[];
  classes: ClassDoc[];
  subjects: Subject[];
  chapters: Chapter[];
};

interface LearnPageProps {
  userId: string; // e.g., "user_demo"
}

// LearnWindow Component
const LearnWindow = () => {
  const [dailyGoal, setDailyGoal] = useState<number | "">("");
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});

  const questions = [
    {
      id: 1,
      question: "What is the place value of 5 in 4567?",
      options: ["5 ones", "5 tens", "5 hundreds", "5 thousands"],
      correct: "5 hundreds",
    },
    {
      id: 2,
      question: "Which is the largest 4-digit number?",
      options: ["9999", "1000", "9000", "9990"],
      correct: "9999",
    },
    {
      id: 3,
      question: "What is 1234 in Roman numerals?",
      options: ["MCCXXXIV", "MCD", "MCCXXXV", "MCCXXXIV"],
      correct: "MCCXXXIV",
    },
    {
      id: 4,
      question: "How many thousands are there in 1 lakh?",
      options: ["10", "100", "1000", "10000"],
      correct: "100",
    },
    {
      id: 5,
      question: "What is the successor of 999?",
      options: ["998", "999", "1000", "1001"],
      correct: "1000",
    },
  ];

  const handleAnswerChange = (id: number, option: string) => {
    setAnswers((prev) => ({ ...prev, [id]: option }));
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Video Section */}
      <section className="w-full">
        <h2 className="text-2xl font-bold mb-2">
          Number System Video (Khan Academy)
        </h2>
        <iframe
          width="100%"
          height="400"
          src="https://www.youtube.com/embed/P6Q9bcmJYys" // Example Khan Academy video on Number Systems
          title="Khan Academy Number System"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </section>

      {/* Daily Goal Section */}
      <section className="w-full mt-4">
        <h2 className="text-xl font-bold mb-2">Set Your Daily Study Goal</h2>
        <input
          type="number"
          value={dailyGoal}
          onChange={(e) =>
            setDailyGoal(e.target.value ? Number(e.target.value) : "")
          }
          placeholder="Enter hours (e.g., 2)"
          className="border border-gray-300 p-2 rounded w-full max-w-xs"
          min="0"
          step="0.5"
        />
      </section>

      {/* Questions Section */}
      <section className="w-full mt-4">
        <h2 className="text-xl font-bold mb-2">Practice Questions (MCQ)</h2>
        {questions.map((q) => (
          <div key={q.id} className="mb-6 border-b pb-4">
            <p className="font-semibold mb-2">{q.question}</p>
            {q.options.map((option, index) => (
              <div key={index} className="flex items-center mb-1">
                <input
                  type="radio"
                  id={`${q.id}-${index}`}
                  name={`question-${q.id}`}
                  value={option}
                  checked={answers[q.id] === option}
                  onChange={() => handleAnswerChange(q.id, option)}
                  className="mr-2"
                />
                <label htmlFor={`${q.id}-${index}`}>{option}</label>
              </div>
            ))}
            {answers[q.id] && (
              <p
                className={`mt-2 ${
                  answers[q.id] === q.correct
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {answers[q.id] === q.correct
                  ? "Correct!"
                  : "Incorrect. Try again!"}
              </p>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

const LearnPage: React.FC<LearnPageProps> = ({ userId }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [data, setData] = useState<DbShape | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [showLearnWindow, setShowLearnWindow] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/db.json", { cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to load db.json (${res.status})`);
        const json = (await res.json()) as DbShape;
        if (alive) setData(json);
      } catch (e: any) {
        if (alive) setErr(e?.message ?? "Failed to load data");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const { user, classMap, subjectsForUser, chaptersBySubject } = useMemo(() => {
    if (!data) {
      return {
        user: undefined as User | undefined,
        classMap: new Map<string, ClassDoc>(),
        subjectsForUser: [] as Subject[],
        chaptersBySubject: new Map<string, Chapter[]>(),
      };
    }
    const user = data.users.find((u) => u.id === userId);
    const classMap = new Map<string, ClassDoc>(
      data.classes.map((c) => [c.id, c])
    );
    const classIds = user?.classIds ?? [];
    const subjectsForUser = data.subjects.filter((s) =>
      classIds.includes(s.classId)
    );
    const chaptersBySubject = new Map<string, Chapter[]>();
    for (const subj of subjectsForUser) {
      chaptersBySubject.set(
        subj.id,
        data.chapters.filter((c) => c.subjectId === subj.id)
      );
    }
    return { user, classMap, subjectsForUser, chaptersBySubject };
  }, [data, userId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center mt-10">
        <div
          className={`p-10 rounded-[18px] ${
            isDark ? "bg-slate-900/80" : "bg-white/80"
          } backdrop-blur-sm`}
        >
          <p className={isDark ? "text-slate-300" : "text-slate-700"}>
            Loading subjects and chapters…
          </p>
        </div>
      </div>
    );
  }

  if (err || !data) {
    return (
      <div className="flex justify-center items-center mt-10">
        <div
          className={`p-10 rounded-[18px] ${
            isDark ? "bg-slate-900/80" : "bg-white/80"
          } backdrop-blur-sm`}
        >
          <p className="text-red-500 font-semibold">
            Error: {err ?? "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  if (!user || subjectsForUser.length === 0) {
    return (
      <div className="flex justify-center items-center mt-10">
        <div
          className={`p-10 rounded-[18px] ${
            isDark ? "bg-slate-900/80" : "bg-white/80"
          } backdrop-blur-sm text-center`}
        >
          <BookOpen className="w-10 h-10 text-sky-500 mx-auto mb-3" />
          <p className={isDark ? "text-slate-300" : "text-slate-700"}>
            No subjects found for the enrolled classes yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Compact subjects and chapters */}
      <div className="space-y-6">
        {subjectsForUser.map((subj) => {
          const cls = classMap.get(subj.classId);
          const chapters = chaptersBySubject.get(subj.id) ?? [];
          return (
            <div
              key={subj.id}
              className="gradient-anim relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80"
            >
              <div
                className={`p-5 rounded-[18px] ${
                  isDark ? "bg-slate-900/80" : "bg-white/80"
                } backdrop-blur-sm`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3
                      className={`text-lg font-bold ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {subj.name}
                    </h3>
                    <p
                      className={`text-xs ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {cls?.label ?? subj.classId}
                    </p>
                  </div>
                  <BookOpen className="w-5 h-5 text-sky-500" />
                </div>

                {chapters.length === 0 ? (
                  <p className={isDark ? "text-slate-400" : "text-slate-500"}>
                    No chapters available yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {chapters.map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() => console.log("Open chapter:", ch.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-sm leading-tight transition-colors
                          ${
                            isDark
                              ? "border-slate-700 hover:border-sky-500 hover:bg-slate-800/60 text-slate-200"
                              : "border-gray-200 hover:border-sky-500 hover:bg-sky-50 text-slate-800"
                          }`}
                      >
                        {ch.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Start Learning Button */}
      <div className="mt-6">
        <button
          onClick={() => setShowLearnWindow(true)}
          className={`px-6 py-3 font-semibold rounded-full shadow-lg transition-all duration-300 text-white bg-sky-500 hover:scale-105`}
        >
          Start Learning
        </button>
      </div>

      {showLearnWindow && (
        <div className="mt-6 p-4 border rounded-lg">
          <LearnWindow />
          <button
            onClick={() => setShowLearnWindow(false)}
            className="mt-4 px-4 py-2 bg-gray-300 rounded"
          >
            Close
          </button>
        </div>
      )}

      {/* Always show the mini physics game */}
      <div className="mt-4">
        <MiniGamesHub height={280} />
      </div>
    </>
  );
};

export default LearnPage;
