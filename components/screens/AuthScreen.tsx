"use client";

import React, { useEffect, useState } from "react";
// NEW: read global theme from shared provider
import { useTheme } from "@/theme/ThemeProvider"; // <= add this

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
    @keyframes fade-in-up {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes light-pulse-dark {
      0%,
      100% {
        text-shadow: 0 0 8px #fff, 0 0 15px #fff, 0 0 25px #38bdf8;
      }
      50% {
        text-shadow: 0 0 15px #fff, 0 0 25px #fff, 0 0 40px #38bdf8;
      }
    }
    @keyframes light-sweep {
      0% {
        background-position: -100% 50%;
      }
      100% {
        background-position: 100% 50%;
      }
    }
    @keyframes word-glow-light {
      0%,
      100% {
        text-shadow: 0 0 8px rgba(255, 255, 255, 0.9),
          0 0 12px rgba(251, 191, 36, 0.7);
      }
      50% {
        text-shadow: 0 0 12px rgba(255, 255, 255, 1),
          0 0 18px rgba(251, 191, 36, 1);
      }
    }
    .animate-gradient-move-local {
      animation: gradient-move 8s ease infinite;
    }
    .animate-fade-in-up-local {
      animation: fade-in-up 0.5s ease-out forwards;
      animation-delay: var(--delay);
    }
    .animate-light-pulse-dark-local {
      animation: light-pulse-dark 2.5s ease-in-out infinite;
      animation-delay: var(--delay);
    }
    .animate-light-sweep-local {
      animation: light-sweep 1.2s ease-in-out forwards;
      animation-delay: var(--delay);
    }
    .animate-word-glow-light-local {
      animation: word-glow-light 3s ease-in-out infinite;
      animation-delay: var(--delay);
    }
  `}</style>
);

const GoogleIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 48 48">
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    ></path>
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    ></path>
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
    ></path>
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.999,35.591,44,29.891,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    ></path>
  </svg>
);

const appName = "Lumen";

// UPDATED: Only onLogin prop; theme now comes from context
interface AuthScreenProps {
  onLogin: () => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [phase, setPhase] = useState<"loading" | "login">("loading");

  // NEW: global theme from provider ("light" | "dark", resolved from manual/system)
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    const t = setTimeout(() => setPhase("login"), 2500);
    return () => clearTimeout(t);
  }, []);

  const baseAnimationDelay = 0.8;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[length:400%_400%] animate-gradient-move-local 
      ${
        isDark
          ? "bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900"
          : "bg-gradient-to-br from-sky-200 via-amber-100 to-sky-300"
      }`}
    >
      <AnimationStyles />
      <div className="text-center">
        <div
          className={`transition-all duration-1000 ease-in-out p-8 md:p-10 rounded-3xl backdrop-blur-md border 
          ${
            isDark
              ? "bg-slate-900/40 border-white/10"
              : "bg-white/40 border-black/10"
          }
          ${phase === "login" ? "scale-100" : "scale-110"}`}
        >
          <h1
            className={`font-extrabold tracking-tighter transition-all duration-1000 ease-in-out ${
              phase === "login"
                ? "text-6xl md:text-7xl"
                : "text-7xl md:text-9xl"
            }`}
            aria-label={appName}
          >
            {appName.split("").map((letter, index) => {
              const fadeInDelay = {
                "--delay": `${index * 0.15}s`,
              } as React.CSSProperties;
              if (isDark) {
                return (
                  <span
                    key={index}
                    className={`inline-block opacity-0 animate-fade-in-up-local`}
                    style={fadeInDelay}
                  >
                    {index === 0 ? (
                      <span
                        className={`text-white animate-light-pulse-dark-local`}
                        style={
                          {
                            "--delay": `${baseAnimationDelay}s`,
                          } as React.CSSProperties
                        }
                      >
                        {letter}
                      </span>
                    ) : (
                      <span
                        className={`bg-clip-text text-transparent bg-gradient-to-r from-slate-500 via-white to-slate-500 bg-[length:200%_100%] animate-light-sweep-local`}
                        style={
                          {
                            "--delay": `${baseAnimationDelay + index * 0.1}s`,
                          } as React.CSSProperties
                        }
                      >
                        {letter}
                      </span>
                    )}
                  </span>
                );
              } else {
                return (
                  <span
                    key={index}
                    className={`inline-block opacity-0 animate-fade-in-up-local`}
                    style={fadeInDelay}
                  >
                    <span
                      className={`text-slate-700 animate-word-glow-light-local`}
                      style={
                        {
                          "--delay": `${baseAnimationDelay}s`,
                        } as React.CSSProperties
                      }
                    >
                      {letter}
                    </span>
                  </span>
                );
              }
            })}
          </h1>

          <h2
            className={`text-xl md:text-2xl tracking-wide transition-all duration-700 ease-in-out overflow-hidden ${
              isDark ? "text-slate-300" : "text-slate-600"
            } ${phase === "login" ? "max-h-8" : "max-h-0"}`}
          >
            A Gamified Learning experience
          </h2>
        </div>

        <div
          className={`mt-8 transition-opacity duration-700 ease-in-out ${
            phase === "login" ? "opacity-100" : "opacity-0"
          }`}
        >
          <p
            className={`mb-4 text-lg ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Parents need to login using Google
          </p>
          <button
            onClick={onLogin}
            className={`inline-flex items-center justify-center gap-3 px-6 py-3 font-semibold rounded-full shadow-lg transition-transform duration-300 hover:scale-105 ${
              isDark ? "bg-slate-800 text-white" : "bg-white text-slate-700"
            }`}
          >
            <GoogleIcon />
            <span className="text-lg">Sign in with Google</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
