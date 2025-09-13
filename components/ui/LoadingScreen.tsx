"use client";

import React, { useEffect, useState } from "react";
// NEW: import the global theme hook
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
    @keyframes fade-in-letter {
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
    .animate-fade-in-letter-local {
      animation: fade-in-letter 0.5s ease-out forwards;
      animation-delay: var(--fade-in-delay);
    }
    .animate-light-pulse-dark-local {
      animation: light-pulse-dark 2.5s ease-in-out infinite;
      animation-delay: var(--base-delay);
    }
    .animate-light-sweep-local {
      animation: light-sweep 1.2s ease-in-out forwards;
      animation-delay: var(--sweep-delay);
    }
    .animate-word-glow-light-local {
      animation: word-glow-light 3s ease-in-out infinite;
      animation-delay: var(--base-delay);
    }
  `}</style>
);

const appName = "Lumen";

// REMOVED: Props interface (theme is now read from context)

// UPDATED: Component reads theme from global provider
const LoadingScreen: React.FC = () => {
  const [isAnimating, setIsAnimating] = useState(false);

  // NEW: read resolved theme ("light" | "dark") from global context
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const baseAnimationDelay = 0.8;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[length:400%_400%] animate-gradient-move-local ${
        isDark
          ? "bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900"
          : "bg-gradient-to-br from-sky-200 via-amber-100 to-sky-300"
      }`}
    >
      <AnimationStyles />
      <h1
        className="text-6xl md:text-8xl font-extrabold tracking-tighter"
        aria-label={appName}
      >
        {appName.split("").map((letter, index) => {
          const fadeInClass = isAnimating
            ? "animate-fade-in-letter-local"
            : "opacity-0";
          const fadeInDelay = {
            "--fade-in-delay": `${index * 0.15}s`,
          } as React.CSSProperties;

          if (isDark) {
            return (
              <span
                key={index}
                className={`inline-block ${fadeInClass}`}
                style={fadeInDelay}
              >
                {index === 0 ? (
                  <span
                    className={`text-white ${
                      isAnimating ? "animate-light-pulse-dark-local" : ""
                    }`}
                    style={
                      {
                        "--base-delay": `${baseAnimationDelay}s`,
                      } as React.CSSProperties
                    }
                  >
                    {letter}
                  </span>
                ) : (
                  <span
                    className={`
                      bg-clip-text text-transparent 
                      bg-gradient-to-r from-slate-500 via-white to-slate-500
                      bg-[length:200%_100%]
                      ${isAnimating ? "animate-light-sweep-local" : ""}
                    `}
                    style={
                      {
                        "--sweep-delay": `${baseAnimationDelay + index * 0.1}s`,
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
                className={`inline-block ${fadeInClass}`}
                style={fadeInDelay}
              >
                <span
                  className={`text-slate-700 ${
                    isAnimating ? "animate-word-glow-light-local" : ""
                  }`}
                  style={
                    {
                      "--base-delay": `${baseAnimationDelay}s`,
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
    </div>
  );
};

export default LoadingScreen;
