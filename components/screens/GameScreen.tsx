"use client";

import React, { useState, useEffect } from "react";
import { Gamepad2, X, Star, Clock, AlertTriangle } from "lucide-react";
import { GameStatus } from "@/types/gamestatus";

// --- Self-Contained Animations ---
const AnimationStyles = () => (
  <style jsx global>{`
    @keyframes fade-in-up {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    .animate-fade-in-up-local {
      animation: fade-in-up 0.5s ease-out forwards;
    }
    @keyframes lumen-glow {
      0%,
      100% {
        text-shadow: 0 0 8px #fff, 0 0 15px #38bdf8, 0 0 25px #fcd34d;
      }
      50% {
        text-shadow: 0 0 15px #fff, 0 0 25px #38bdf8, 0 0 40px #fcd34d;
      }
    }
    .animate-lumen-glow {
      animation: lumen-glow 2s ease-in-out infinite;
    }
  `}</style>
);

// --- Game Data Structure ---
interface Game {
  id: string;
  title: string;
  thumbnailUrl: string;
  isPlayable: boolean;
  gameUrl: string;
  baseCost: number;
  baseDuration: number;
  extendedCost: number;
  extendedDuration: number;
}

const availableGames: Game[] = [
  {
    id: "snake",
    title: "Snake",
    thumbnailUrl:
      "https://imgs.search.brave.com/OgG4E4TukhjQkqJT8744qZ27c1BkguXvLfLyPVkC258/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzL2NiL2Jm/LzVhL2NiYmY1YTIw/ZTEzZWUzNzYyZGU4/NGVlMmIyMTE3YmIz/LmpwZw",
    isPlayable: true,
    gameUrl: "https://serkanyersen.github.io/snake/",
    baseCost: 10,
    baseDuration: 5,
    extendedCost: 5,
    extendedDuration: 15,
  },
  {
    id: "doom",
    title: "DOOM",
    thumbnailUrl:
      "https://upload.wikimedia.org/wikipedia/en/5/57/Doom_cover_art.jpg",
    isPlayable: false,
    gameUrl: "",
    baseCost: 25,
    baseDuration: 10,
    extendedCost: 15,
    extendedDuration: 30,
  },
  {
    id: "mario",
    title: "Super Mario",
    thumbnailUrl:
      "https://upload.wikimedia.org/wikipedia/en/0/03/Super_Mario_Bros._box.png",
    isPlayable: false,
    gameUrl: "",
    baseCost: 20,
    baseDuration: 15,
    extendedCost: 10,
    extendedDuration: 45,
  },
  {
    id: "pacman",
    title: "Pac-Man",
    thumbnailUrl: "https://images7.alphacoders.com/881/881338.jpg",
    isPlayable: false,
    gameUrl: "",
    baseCost: 15,
    baseDuration: 15,
    extendedCost: 5,
    extendedDuration: 40,
  },
];

// --- Play Modal Component ---
const PlayGameModal = ({
  game,
  userPoints,
  onPlay,
  onCancel,
  isDark,
}: {
  game: Game;
  userPoints: number;
  onPlay: (cost: number, duration: number) => void;
  onCancel: () => void;
  isDark: boolean;
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div
        className={`relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-md`}
      >
        <div
          className={`p-6 rounded-[18px] h-full ${
            isDark ? "bg-slate-900/90" : "bg-white/90"
          } backdrop-blur-sm`}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold">{game.title}</h3>
            <button
              onClick={onCancel}
              className="p-1 rounded-full hover:bg-black/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm mb-6">
            You have{" "}
            <span className="font-bold text-amber-500">
              {userPoints.toLocaleString()}
            </span>{" "}
            points.
          </p>
          <div className="space-y-4">
            <button
              disabled={userPoints < game.baseCost}
              onClick={() => onPlay(game.baseCost, game.baseDuration)}
              className={`w-full text-left p-4 rounded-lg border transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark
                  ? "border-slate-700 hover:border-sky-500"
                  : "border-gray-200 hover:border-sky-500"
              }`}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-sky-500" />
                  <span className="font-semibold">
                    {game.baseDuration} Minutes
                  </span>
                </div>
                <div className="flex items-center gap-1 font-bold text-amber-500">
                  <Star className="w-4 h-4" /> {game.baseCost}
                </div>
              </div>
            </button>
            <button
              disabled={userPoints < game.baseCost + game.extendedCost}
              onClick={() =>
                onPlay(game.baseCost + game.extendedCost, game.extendedDuration)
              }
              className={`w-full text-left p-4 rounded-lg border transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark
                  ? "border-slate-700 hover:border-sky-500"
                  : "border-gray-200 hover:border-sky-500"
              }`}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-green-500" />
                  <span className="font-semibold">
                    {game.extendedDuration} Minutes
                  </span>
                </div>
                <div className="flex items-center gap-1 font-bold text-amber-500">
                  <Star className="w-4 h-4" />{" "}
                  {game.baseCost + game.extendedCost}
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-1 pl-8">
                (+{game.extendedCost} points for extra time)
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- NEW: Game Over Modal ---
const GameOverModal = ({
  onExit,
  isDark,
}: {
  onExit: () => void;
  isDark: boolean;
}) => (
  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in-up-local">
    <div
      className={`relative rounded-[20px] p-[2px] bg-gradient-to-r from-sky-400/80 via-amber-300/80 to-sky-400/80 w-full max-w-sm`}
    >
      <div
        className={`p-8 rounded-[18px] h-full ${
          isDark ? "bg-slate-900/90" : "bg-white/90"
        } backdrop-blur-sm text-center`}
      >
        <Gamepad2 className="w-12 h-12 text-sky-500 mx-auto mb-4" />
        <h3 className="text-2xl font-bold">Time's Up!</h3>
        <p
          className={`mt-2 text-sm ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          We hope you had fun. Return to the Game Center to play again.
        </p>
        <button
          onClick={onExit}
          className="mt-6 w-full px-6 py-3 font-semibold rounded-full bg-sky-500 text-white"
        >
          Back to Game Center
        </button>
      </div>
    </div>
  </div>
);

// --- Game Player Component ---
const GamePlayer = ({
  game,
  duration,
  onClose,
  isDark,
}: {
  game: Game;
  duration: number;
  onClose: () => void;
  isDark: boolean;
}) => {
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [isTimeUp, setIsTimeUp] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsTimeUp(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [duration]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="fixed inset-0 z-50 bg-black animate-fade-in-up-local">
      <iframe
        src={game.gameUrl}
        title={game.title}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
      <div className="absolute top-4 right-4">
        <button
          onClick={onClose}
          className="p-2 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="absolute top-4 left-4 flex items-center gap-2 px-4 py-2 bg-yellow-500/80 text-black rounded-full text-xs font-bold">
        <AlertTriangle className="w-4 h-4" />
        <span>Closing will not refund points.</span>
      </div>
      <div
        className={`absolute bottom-4 left-4 rounded-2xl border p-4 backdrop-blur-md ${
          isDark
            ? "bg-slate-900/70 border-slate-700"
            : "bg-white/70 border-gray-200"
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="text-4xl font-extrabold text-white animate-lumen-glow">
            L
          </div>
          <div className="flex items-center gap-2 font-mono text-lg">
            <Clock className="w-5 h-5" />
            <span>
              {String(minutes).padStart(2, "0")}:
              {String(seconds).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
      {isTimeUp && <GameOverModal onExit={onClose} isDark={isDark} />}
    </div>
  );
};

// --- Props Interface ---
interface GameScreenProps {
  theme?: "lumen" | "game";
  onPlayGame: (gameId: string, cost: number, duration: number) => void;
  currentGameStatus: GameStatus;
}

const GameScreen: React.FC<GameScreenProps> = ({
  theme = "lumen",
  onPlayGame,
  currentGameStatus,
}) => {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [playingGame, setPlayingGame] = useState<{
    game: Game;
    duration: number;
  } | null>(null);
  const isDark = theme === "game";

  const handlePlayClick = (game: Game) => {
    if (!game.isPlayable) {
      return;
    }
    setSelectedGame(game);
  };

  const handleConfirmPlay = (cost: number, duration: number) => {
    if (selectedGame) {
      onPlayGame(selectedGame.id, cost, duration);
      setPlayingGame({ game: selectedGame, duration });
      setSelectedGame(null);
    }
  };

  const handleCloseGame = () => {
    setPlayingGame(null);
  };

  if (playingGame) {
    return (
      <GamePlayer
        game={playingGame.game}
        duration={playingGame.duration}
        onClose={handleCloseGame}
        isDark={isDark}
      />
    );
  }

  return (
    <div>
      <AnimationStyles />
      <h1 className="text-3xl font-bold mb-6">Game Center</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {availableGames.map((game) => (
          <div key={game.id} className="group perspective-1000">
            <div
              className={`relative w-full aspect-[3/4] p-4 rounded-xl flex flex-col justify-between transition-transform duration-500 transform-style-3d group-hover:rotate-y-6 ${
                isDark ? "bg-slate-800/60" : "bg-white/60"
              } border ${
                isDark ? "border-slate-700" : "border-gray-200"
              } shadow-lg`}
            >
              <div className="absolute inset-2 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
              <img
                src={game.thumbnailUrl}
                alt={game.title}
                className="absolute inset-0 w-full h-full object-cover rounded-xl opacity-40 group-hover:opacity-60 transition-opacity"
              />
              {!game.isPlayable && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl">
                  <span className="font-bold text-white text-lg">
                    Coming Soon
                  </span>
                </div>
              )}
              <div className="relative z-10">
                <h3
                  className={`text-2xl font-bold tracking-tight ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {game.title}
                </h3>
              </div>
              <div className="relative z-10 flex flex-col items-start gap-4">
                <div
                  className={`flex items-center gap-2 text-sm p-2 rounded-md ${
                    isDark
                      ? "bg-black/30 text-white backdrop-blur-sm"
                      : "bg-white/30 text-black backdrop-blur-sm"
                  }`}
                >
                  <Star className="w-4 h-4 text-amber-400" />
                  <span>
                    {game.baseCost} Points / {game.baseDuration}min
                  </span>
                </div>
                <button
                  onClick={() => handlePlayClick(game)}
                  disabled={!game.isPlayable}
                  aria-disabled={!game.isPlayable}
                  className={`w-full font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-transform
    ${
      game.isPlayable
        ? "bg-sky-500 text-white hover:scale-105"
        : "bg-gray-400 text-white"
    }
    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
                >
                  <Gamepad2 className="w-5 h-5" />
                  Play
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {selectedGame && (
        <PlayGameModal
          game={selectedGame}
          userPoints={currentGameStatus.points}
          onPlay={handleConfirmPlay}
          onCancel={() => setSelectedGame(null)}
          isDark={isDark}
        />
      )}
    </div>
  );
};

export default GameScreen;
