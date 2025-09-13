"use client";

import React, {
  useState,
  useRef,
  useEffect,
  FC,
  KeyboardEvent,
  ChangeEvent,
} from "react";
import {
  Plus,
  SendHorizontal,
  Expand,
  Minimize,
  Image,
  FileText,
  X,
  FileSpreadsheet,
  Presentation,
} from "lucide-react";

// NEW: import the global theme hook
import { useTheme } from "@/theme/ThemeProvider";

// --- CSS Keyframes for Animations ---
const GlobalStyles: FC = () => (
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
    @keyframes placeholder-fade-in {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .input-placeholder-anim::placeholder {
      animation: placeholder-fade-in 0.5s ease-out forwards;
    }
    @keyframes expand-up {
      from {
        transform: translateY(3px);
      }
      to {
        transform: translateY(0);
      }
    }
    .is-expanding {
      animation: expand-up 0.2s ease-out;
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .dark-theme-scrollbar::-webkit-scrollbar-thumb {
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 10px;
    }
    .light-theme-scrollbar::-webkit-scrollbar-thumb {
      background-color: rgba(0, 0, 0, 0.3);
      border-radius: 10px;
    }
  `}</style>
);

const localQuotes = [
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    text: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
  },
  {
    text: "Strive not to be a success, but rather to be of value.",
    author: "Albert Einstein",
  },
  {
    text: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
  },
  {
    text: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
  },
  {
    text: "Act as if what you do makes a difference. It does.",
    author: "William James",
  },
  {
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
];

interface Quote {
  text: string;
  author: string | null;
}
interface SentFile {
  name: string;
  type: string;
  size: number;
  url: string;
}

interface GlowingInputProps {
  // DEPRECATED: theme is now resolved from the global provider;
  // keeping optional for backward compatibility during migration.
  theme?: "light" | "dark";
  disableAutoExpand?: boolean;
  maxFiles?: number;
  onSend?: (data: { text: string; files: SentFile[] }) => void;
  disableSound?: boolean;
  allowFileInputs?: boolean;
  allowExpand?: boolean;
}

const GlowingInput: FC<GlowingInputProps> = ({
  theme, // optional legacy prop
  disableAutoExpand = false,
  maxFiles = 5,
  onSend,
  disableSound = false,
  allowFileInputs = true,
  allowExpand = true,
}) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [placeholderIndex, setPlaceholderIndex] = useState<number>(0);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const audioPoolRef = useRef<HTMLAudioElement[]>([]);
  const audioIndexRef = useRef<number>(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // NEW: read resolved theme from global context
  const { theme: ctxTheme } = useTheme();
  const resolvedTheme = theme ?? ctxTheme; // prefer prop if passed, otherwise global
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    const placeholderInterval = setInterval(() => {
      setPlaceholderIndex((prevIndex) => (prevIndex + 1) % localQuotes.length);
    }, 20000);
    return () => clearInterval(placeholderInterval);
  }, []);

  useEffect(() => {
    if (inputValue.length > 0 || !textareaRef.current || disableAutoExpand)
      return;
    const textarea = textareaRef.current;
    const currentQuote = localQuotes[placeholderIndex];
    if (!currentQuote) return;
    const placeholderText = currentQuote.author
      ? `"${currentQuote.text}" - ${currentQuote.author}`
      : `"${currentQuote.text}"`;
    const originalValue = textarea.value;
    textarea.value = placeholderText;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
    textarea.value = originalValue;
  }, [placeholderIndex, inputValue, disableAutoExpand]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    audioPoolRef.current = Array.from(
      { length: 8 },
      () => new Audio("/sounds/MechanicalKeyBoard.mp3")
    );
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;
      textarea.classList.remove("input-placeholder-anim");
      void textarea.offsetWidth;
      textarea.classList.add("input-placeholder-anim");
    }
  }, [placeholderIndex]);

  const playKeyPressSound = () => {
    if (audioPoolRef.current.length > 0) {
      const sound = audioPoolRef.current[audioIndexRef.current];
      sound.currentTime = 0;
      sound
        .play()
        .catch((error) => console.error("Error playing audio:", error));
      audioIndexRef.current =
        (audioIndexRef.current + 1) % audioPoolRef.current.length;
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      !disableSound &&
      (e.key.length === 1 || ["Enter", " "].includes(e.key))
    ) {
      playKeyPressSound();
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setInputValue(newText);

    if (!disableAutoExpand && textareaRef.current) {
      const textarea = textareaRef.current;
      setTimeout(() => {
        const oldHeight = textarea.clientHeight;
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
        const newHeight = textarea.clientHeight;
        if (newHeight > oldHeight && containerRef.current) {
          containerRef.current.classList.remove("is-expanding");
          void containerRef.current.offsetWidth;
          containerRef.current.classList.add("is-expanding");
        }
      }, 0);
    }
  };

  const handleSend = () => {
    if (inputValue.trim().length === 0 && uploadedFiles.length === 0) return;

    const filesToSend: SentFile[] = uploadedFiles.map((file) => ({
      name: file.name,
      type: file.type,
      size: file.size,
      url: URL.createObjectURL(file),
    }));

    if (onSend) onSend({ text: inputValue, files: filesToSend });
    else console.log("Sending Data:", { text: inputValue, files: filesToSend });

    setInputValue("");
    setUploadedFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setIsFullScreen(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
    setIsMenuOpen(false);
  };

  const handleBlur = () => setIsFocused(false);

  const handleFileMenuToggle = () => setIsMenuOpen(!isMenuOpen);

  const triggerFileSelect = (accept: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
      setIsMenuOpen(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const currentFileNames = new Set(uploadedFiles.map((f) => f.name));
      const newFiles = Array.from(e.target.files);

      const uniqueNewFiles = newFiles.filter(
        (file) => !currentFileNames.has(file.name)
      );
      const duplicateCount = newFiles.length - uniqueNewFiles.length;
      if (duplicateCount > 0) {
        alert(
          `${duplicateCount} file(s) were ignored because they have the same name as an already uploaded file.`
        );
      }

      const remainingSlots = maxFiles - uploadedFiles.length;
      if (uniqueNewFiles.length > remainingSlots) {
        alert(`You can only upload ${remainingSlots} more file(s).`);
      }
      setUploadedFiles((prev) => [
        ...prev,
        ...uniqueNewFiles.slice(0, remainingSlots),
      ]);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    const type = file.type;
    const name = file.name.toLowerCase();
    if (type.startsWith("image/"))
      return <Image className="w-5 h-5 flex-shrink-0 text-blue-500" />;
    if (type === "application/pdf" || name.endsWith(".pdf"))
      return <FileText className="w-5 h-5 flex-shrink-0 text-red-500" />;
    if (
      type.includes("word") ||
      name.endsWith(".doc") ||
      name.endsWith(".docx")
    )
      return <FileText className="w-5 h-5 flex-shrink-0 text-blue-600" />;
    if (
      type.includes("excel") ||
      type.includes("spreadsheet") ||
      name.endsWith(".xls") ||
      name.endsWith(".xlsx")
    )
      return (
        <FileSpreadsheet className="w-5 h-5 flex-shrink-0 text-green-600" />
      );
    if (
      type.includes("powerpoint") ||
      type.includes("presentation") ||
      name.endsWith(".ppt") ||
      name.endsWith(".pptx")
    )
      return <Presentation className="w-5 h-5 flex-shrink-0 text-orange-500" />;
    return <FileText className="w-5 h-5 flex-shrink-0" />;
  };

  const hasValue = inputValue.trim().length > 0;
  const currentQuote = localQuotes[placeholderIndex];
  const placeholderText = currentQuote.author
    ? `"${currentQuote.text}" - ${currentQuote.author}`
    : `"${currentQuote.text}"`;

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center pointer-events-none transition-all duration-500 ease-in-out ${
        isFullScreen
          ? "items-center bg-black/30 backdrop-blur-sm"
          : "items-end p-4"
      }`}
    >
      <div ref={containerRef} className="w-full max-w-2xl pointer-events-auto">
        <GlobalStyles />
        <div
          className={`gradient-anim relative rounded-[32px] p-[3px] w-full bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 transition-shadow duration-500 shadow-[0_0_25px_rgba(56,189,248,0.4),_0_0_40px_rgba(251,191,36,0.4)] ${
            isFocused
              ? "shadow-[0_0_30px_rgba(56,189,248,0.7),_0_0_50px_rgba(251,191,36,0.5)]"
              : ""
          }`}
        >
          <div
            className={`relative w-full ${
              isDark ? "bg-slate-900/80" : "bg-white/70"
            } backdrop-blur-xl rounded-[29px] flex flex-col`}
          >
            <div className="absolute inset-0 w-full h-full bg-[radial-gradient(circle_at_center,_rgba(200,220,255,0.8)_0%,_rgba(200,220,255,0)_50%)] pointer-events-none opacity-10" />

            {allowFileInputs && uploadedFiles.length > 0 && (
              <div
                className={`p-2 pt-3 flex items-center gap-2 overflow-x-auto custom-scrollbar ${
                  isDark ? "dark-theme-scrollbar" : "light-theme-scrollbar"
                }`}
              >
                {uploadedFiles.map((file, index) => (
                  <div
                    key={index}
                    className={`flex-shrink-0 flex items-center justify-between p-2 rounded-lg text-sm ${
                      isDark ? "bg-white/5 text-white" : "bg-black/5 text-black"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {getFileIcon(file)}
                      <span className="truncate max-w-[120px]">
                        {file.name}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveFile(index)}
                      className="p-1 rounded-full hover:bg-black/10 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex-grow">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  setIsFocused(true);
                  setIsMenuOpen(false);
                }}
                onBlur={() => setIsFocused(false)}
                placeholder={placeholderText}
                className={`w-full p-4 bg-transparent focus:outline-none text-lg h-full input-placeholder-anim transition-[height] duration-200 ease-in-out custom-scrollbar ${
                  isDark
                    ? "dark-theme-scrollbar text-white placeholder-gray-400"
                    : "light-theme-scrollbar text-black placeholder-gray-500"
                } ${!disableAutoExpand ? "resize-none overflow-y-auto" : ""}`}
              />
            </div>

            <div className="flex items-center justify-between px-3 py-1 flex-shrink-0">
              <div className="relative flex items-center gap-2">
                {allowFileInputs && (
                  <>
                    {isMenuOpen && (
                      <div
                        className={`absolute bottom-full mb-2 left-0 p-1 rounded-xl z-10 ${
                          isDark ? "bg-slate-800/80" : "bg-white/70"
                        } backdrop-blur-xl shadow-lg`}
                      >
                        <button
                          onClick={() => triggerFileSelect("image/*")}
                          className={`flex items-center gap-2 w-full text-left p-2 rounded-lg font-bold ${
                            isDark ? "text-slate-200" : "text-slate-800"
                          } hover:${
                            isDark ? "bg-white/10" : "bg-black/10"
                          } whitespace-nowrap`}
                        >
                          <Image className="w-5 h-5" /> Image
                        </button>
                        <button
                          onClick={() => triggerFileSelect("application/pdf")}
                          className={`flex items-center gap-2 w-full text-left p-2 rounded-lg font-bold ${
                            isDark ? "text-slate-200" : "text-slate-800"
                          } hover:${
                            isDark ? "bg-white/10" : "bg-black/10"
                          } whitespace-nowrap`}
                        >
                          <FileText className="w-5 h-5" /> PDF
                        </button>
                        <button
                          onClick={() =>
                            triggerFileSelect(
                              ".doc,.docx,.xls,.xlsx,.ppt,.pptx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                            )
                          }
                          className={`flex items-center gap-2 w-full text-left p-2 rounded-lg font-bold ${
                            isDark ? "text-slate-200" : "text-slate-800"
                          } hover:${
                            isDark ? "bg-white/10" : "bg-black/10"
                          } whitespace-nowrap`}
                        >
                          <FileText className="w-5 h-5" /> Office Doc
                        </button>
                      </div>
                    )}
                    <button
                      onClick={handleFileMenuToggle}
                      className={`p-2 rounded-full hover:bg-white/10 transition-colors ${
                        isDark
                          ? "text-gray-400 hover:text-white"
                          : "text-gray-500 hover:text-black"
                      }`}
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  </>
                )}
              </div>

              <div className="relative flex items-center justify-end w-24 h-10">
                {allowExpand && (
                  <button
                    onClick={() => setIsFullScreen(!isFullScreen)}
                    className={`absolute top-0 p-2 rounded-full transition-all duration-300 ease-in-out ${
                      isDark
                        ? "text-gray-400 hover:text-white"
                        : "text-gray-500 hover:text-black"
                    } ${
                      hasValue || uploadedFiles.length > 0
                        ? "right-12"
                        : "right-0"
                    }`}
                  >
                    {isFullScreen ? (
                      <Minimize className="w-6 h-6" />
                    ) : (
                      <Expand className="w-6 h-6" />
                    )}
                  </button>
                )}
                <button
                  onClick={handleSend}
                  disabled={!hasValue && uploadedFiles.length === 0}
                  className={`absolute top-0 right-0 p-2 rounded-full transition-all duration-300 ease-in-out ${
                    hasValue || uploadedFiles.length > 0
                      ? "bg-cyan-400 text-white scale-100"
                      : "bg-transparent text-gray-500 scale-0"
                  }`}
                >
                  <SendHorizontal className="w-6 h-6" />
                </button>
              </div>
            </div>

            {allowFileInputs && (
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                className="hidden"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlowingInput;
