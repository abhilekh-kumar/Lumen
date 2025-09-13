"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import GlowingInput from "@/components/ui/GlowingInput";
import { useTheme } from "@/theme/ThemeProvider";

// Gemini SDK (official, supports chat + streaming)
import { GoogleGenAI } from "@google/genai";

// Import API key JSON (expects { "api": { "key": "..." } })
import keyJson from "@/keys/geminiAPI.json";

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
      animation: gradient-move 6s ease infinite;
    }
  `}</style>
);

interface BubbleScreenProps {
  preContext?: string;
}

type ChatMessage = {
  role: "user" | "model";
  text: string;
};

const GEMINI_MODEL = "gemini-2.0-flash"; // broadly available + streams well

const BubbleScreen: React.FC<BubbleScreenProps> = ({ preContext }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isContentVisible, setIsContentVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);

  // Refs
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const chatRef = useRef<any | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Resolve API key from JSON
  const apiKey: string | undefined = useMemo(() => {
    return (keyJson as any)?.api?.key as string | undefined;
  }, []);

  // Create a single Gemini client instance
  const ai = useMemo(() => {
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  }, [apiKey]);

  // Scroll to bottom when messages change
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) =>
      setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        setIsOpen(true);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    let expansionTimer: ReturnType<typeof setTimeout>;
    let contentTimer: ReturnType<typeof setTimeout>;
    if (isOpen) {
      setIsExpanded(true);
      expansionTimer = setTimeout(() => setIsContentVisible(true), 500);
    } else {
      setIsContentVisible(false);
      contentTimer = setTimeout(() => setIsExpanded(false), 300);
    }
    return () => {
      clearTimeout(expansionTimer);
      clearTimeout(contentTimer);
    };
  }, [isOpen]);

  // Initialize chat when visible; seed with preContext as the first user turn
  useEffect(() => {
    if (!isExpanded || !isContentVisible) return;
    if (!ai) return;

    chatRef.current = ai.chats.create({
      model: GEMINI_MODEL,
      history: preContext
        ? [
            {
              role: "user",
              parts: [{ text: preContext }],
            },
          ]
        : [],
    });

    setMessages(preContext ? [{ role: "user", text: preContext }] : []);
  }, [ai, isExpanded, isContentVisible, preContext]);

  const bubbleStyle = {
    top: isExpanded ? "50%" : `${mousePosition.y}px`,
    left: isExpanded ? "50%" : `${mousePosition.x}px`,
  } as React.CSSProperties;

  // Handler used by GlowingInput
  const handleSend = async (userText: string) => {
    const text = (userText || "").trim();
    if (!text || !chatRef.current) return;

    // Append user message
    setMessages((prev) => [...prev, { role: "user", text }]);

    try {
      setSending(true);

      // Stream the model response incrementally
      const stream = await chatRef.current.sendMessageStream({
        message: text,
      });

      let acc = "";
      let started = false;

      for await (const chunk of stream) {
        const piece = chunk.text();
        acc += piece;

        setMessages((prev) => {
          const next = [...prev];
          if (!started) {
            next.push({ role: "model", text: piece });
            started = true;
          } else {
            next[next.length - 1] = { role: "model", text: acc };
          }
          return next;
        });
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "Sorry, something went wrong while contacting Gemini.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <AnimationStyles />
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-500 ease-in-out
        ${isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"}
        ${isDark ? "bg-slate-900/20" : "bg-black/10"} backdrop-blur-sm`}
      />

      <div
        ref={bubbleRef}
        style={bubbleStyle}
        className={`fixed -translate-x-1/2 -translate-y-1/2 z-50 ${
          isExpanded
            ? "w-[90vw] h-[90vh] rounded-3xl p-[3px] gradient-anim bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 transition-all duration-500 ease-in-out"
            : `w-6 h-6 rounded-full pointer-events-none transition-all duration-300 ease-out ${
                isDark
                  ? "border-2 border-amber-300/30 bg-gradient-to-br from-yellow-400/50 to-amber-500/50"
                  : "border-2 border-amber-900/20 bg-gradient-to-br from-yellow-400/70 to-amber-500/70"
              }`
        }`}
      >
        {isExpanded && (
          <div
            className={`w-full h-full rounded-[inherit] backdrop-blur-xl flex items-center justify-center ${
              isDark ? "bg-slate-900/80" : "bg-white/60"
            }`}
          >
            <div
              className={`w-full h-full rounded-[inherit] p-6 flex flex-col transition-opacity duration-500 ${
                isContentVisible ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* Title */}
              <div className="text-center">
                <h1
                  className={`text-7xl font-bold ${
                    isDark ? "text-white" : "text-slate-800"
                  }`}
                >
                  Lumen
                </h1>
                <p
                  className={`mt-2 text-xl ${
                    isDark ? "text-amber-300" : "text-amber-600"
                  }`}
                >
                  {preContext || "Let's become insanely great!"}
                </p>
              </div>

              {/* Chat area */}
              <div className="mt-6 flex-1 flex flex-col items-center">
                <div
                  className={`w-full max-w-3xl flex-1 overflow-y-auto rounded-2xl p-4 border ${
                    isDark
                      ? "border-slate-700 bg-slate-900/60"
                      : "border-slate-200 bg-white/70"
                  }`}
                >
                  {apiKey ? null : (
                    <div
                      className={`mb-3 text-xs ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Gemini API key is not available; set api.key in
                      geminiAPi.json to enable chat.
                    </div>
                  )}

                  {messages.length === 0 ? (
                    <div
                      className={`text-center text-sm ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      Say something in the box below to start chatting with
                      Gemini.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((m, i) => (
                        <div
                          key={i}
                          className={`flex ${
                            m.role === "user" ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                              m.role === "user"
                                ? isDark
                                  ? "bg-amber-500/30 text-amber-100"
                                  : "bg-amber-100 text-amber-900"
                                : isDark
                                ? "bg-slate-800 text-slate-100"
                                : "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      ))}
                      <div ref={endRef} />
                    </div>
                  )}
                </div>

                {/* GlowingInput stays as the one and only input; onSend wires to Gemini */}
                <div className="w-full max-w-3xl mx-auto mt-4 pointer-events-auto">
                  <GlowingInput
                    theme={theme}
                    disableAutoExpand
                    allowExpand={false}
                    onSend={handleSend}
                  />
                  <p
                    className={`mt-2 text-xs text-center ${
                      isDark ? "text-slate-500" : "text-slate-500"
                    }`}
                  >
                    press{" "}
                    <kbd className="font-sans border rounded px-1.5 py-0.5">
                      esc
                    </kbd>{" "}
                    to close
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default BubbleScreen;
