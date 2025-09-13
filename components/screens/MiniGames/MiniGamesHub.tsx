"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/theme/ThemeProvider";

// Utilities
const pickOtherIndex = (n: number, exclude: number) => {
  if (n <= 1) return 0;
  let idx = exclude;
  while (idx === exclude) idx = Math.floor(Math.random() * n);
  return idx;
};
const LS_KEY = "minigame:lastIndex";

// Sketch type
type SketchFactory = (opts: {
  height: number;
  dark: boolean;
}) => (s: any) => void;

// 1) Bouncing Balls
const makeBouncingBalls: SketchFactory =
  ({ height, dark }) =>
  (s: any) => {
    let w: number, h: number;
    const gravity = 0.35;
    const balls: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      c: any;
    }[] = [];
    const spawn = (x: number, y: number) => {
      balls.push({
        x,
        y,
        vx: s.random(-2, 2),
        vy: s.random(-1, 0),
        r: s.random(10, 18),
        c: s.color(s.random(150, 255), s.random(150, 255), s.random(150, 255)),
      });
    };
    s.setup = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      h = height;
      s.createCanvas(w, h);
      for (let i = 0; i < 6; i++)
        spawn(s.random(20, w - 20), s.random(20, h / 2));
    };
    s.windowResized = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      s.resizeCanvas(w, h);
    };
    s.mousePressed = () => {
      if (s.mouseX >= 0 && s.mouseX <= w && s.mouseY >= 0 && s.mouseY <= h)
        spawn(s.mouseX, s.mouseY);
    };
    s.draw = () => {
      dark ? s.background(18, 32, 47) : s.background(235, 242, 248);
      for (const b of balls) {
        b.vy += gravity;
        b.x += b.vx;
        b.y += b.vy;
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx *= -0.9;
        }
        if (b.x + b.r > w) {
          b.x = w - b.r;
          b.vx *= -0.9;
        }
        if (b.y - b.r < 0) {
          b.y = b.r;
          b.vy *= -0.9;
        }
        if (b.y + b.r > h) {
          b.y = h - b.r;
          b.vy *= -0.75;
          b.vx *= 0.99;
        }
        s.noStroke();
        s.fill(b.c);
        s.circle(b.x, b.y, b.r * 2);
      }
    };
  };

// 2) Particle Fountain
const makeParticleFountain: SketchFactory =
  ({ height, dark }) =>
  (s: any) => {
    let w: number, h: number;
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      hue: number;
    }[] = [];
    const gravity = 0.15;
    const spawn = (x: number, y: number, n = 6) => {
      for (let i = 0; i < n; i++) {
        particles.push({
          x,
          y,
          vx: s.random(-1.2, 1.2),
          vy: s.random(-3.5, -1.2),
          life: s.random(60, 120),
          hue: s.random(180, 360),
        });
      }
    };
    s.setup = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      h = height;
      s.createCanvas(w, h);
      s.colorMode(s.HSL, 360, 100, 100, 1);
    };
    s.windowResized = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      s.resizeCanvas(w, h);
    };
    s.mousePressed = () => spawn(s.mouseX, s.mouseY, 12);
    s.draw = () => {
      if (dark) {
        s.background(12, 20, 28, 20);
      } else {
        s.background(240, 80, 96, 20);
      }
      spawn(w / 2, h - 8, 2);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        s.noStroke();
        s.fill(p.hue, 80, dark ? 70 : 40, Math.max(0, p.life / 120));
        s.circle(p.x, p.y, 6);
        if (p.life <= 0 || p.y > h + 20) particles.splice(i, 1);
      }
    };
  };

// 3) Pendulum
const makePendulum: SketchFactory =
  ({ height, dark }) =>
  (s: any) => {
    let w: number, h: number;
    let origin: { x: number; y: number },
      r: number,
      angle: number,
      aVel: number,
      aAcc: number;
    const damping = 0.995,
      gravity = 0.0025;
    s.setup = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      h = height;
      s.createCanvas(w, h);
      origin = { x: w / 2, y: 20 };
      r = Math.min(w, h) * 0.45;
      angle = Math.PI / 3;
      aVel = 0;
      aAcc = 0;
    };
    s.windowResized = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      s.resizeCanvas(w, h);
      origin = { x: w / 2, y: 20 };
      r = Math.min(w, h) * 0.45;
    };
    s.mousePressed = () => {
      angle = (Math.PI / 3) * (s.random() > 0.5 ? 1 : -1);
      aVel = 0;
    };
    s.draw = () => {
      dark ? s.background(10, 16, 24) : s.background(230, 238, 246);
      aAcc = -gravity * Math.sin(angle);
      aVel += aAcc;
      aVel *= damping;
      angle += aVel;
      const bobX = origin.x + r * Math.sin(angle);
      const bobY = origin.y + r * Math.cos(angle);
      s.stroke(dark ? 220 : 30);
      s.strokeWeight(2);
      s.line(origin.x, origin.y, bobX, bobY);
      s.noStroke();
      s.fill(120, 180, 255);
      s.circle(bobX, bobY, 24);
      s.noStroke();
      s.fill(dark ? 255 : 40);
      s.circle(origin.x, origin.y, 6);
    };
  };

// 4) Pong (one-player vs simple AI)
const makePong: SketchFactory =
  ({ height, dark }) =>
  (s: any) => {
    let w: number, h: number;
    let ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7 };
    let lp = { y: 0, h: 60 },
      rp = { y: 0, h: 60 },
      paddleW = 8,
      speed = 4;
    const reset = () => {
      ball.x = w / 2;
      ball.y = h / 2;
      const angle = s.random(-0.6, 0.6);
      const dir = s.random() > 0.5 ? 1 : -1;
      ball.vx = dir * (3 + s.random(1, 2));
      ball.vy = Math.sin(angle) * 3;
    };
    s.setup = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      h = height;
      s.createCanvas(w, h);
      lp.y = h / 2;
      rp.y = h / 2;
      reset();
    };
    s.windowResized = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      s.resizeCanvas(w, h);
      lp.y = h / 2;
      rp.y = h / 2;
      reset();
    };
    s.keyPressed = () => {
      /* optional controls */
    };
    s.draw = () => {
      dark ? s.background(15, 18, 24) : s.background(235, 242, 248);
      // player paddle follows mouse Y
      lp.y = s.constrain(s.mouseY, lp.h / 2, h - lp.h / 2);
      // simple AI follows ball with lag
      const target = ball.y;
      rp.y += Math.sign(target - rp.y) * 3;

      // ball physics
      ball.x += ball.vx;
      ball.y += ball.vy;
      if (ball.y - ball.r < 0 || ball.y + ball.r > h) ball.vy *= -1;

      // paddle collisions
      // left
      if (
        ball.x - ball.r < 20 + paddleW &&
        ball.y > lp.y - lp.h / 2 &&
        ball.y < lp.y + lp.h / 2
      ) {
        ball.x = 20 + paddleW + ball.r;
        ball.vx *= -1.05;
        ball.vy += (ball.y - lp.y) * 0.05;
      }
      // right
      if (
        ball.x + ball.r > w - 20 - paddleW &&
        ball.y > rp.y - rp.h / 2 &&
        ball.y < rp.y + rp.h / 2
      ) {
        ball.x = w - 20 - paddleW - ball.r;
        ball.vx *= -1.05;
        ball.vy += (ball.y - rp.y) * 0.05;
      }

      // score/reset
      if (ball.x < 0 || ball.x > w) reset();

      // draw
      s.stroke(dark ? 220 : 40);
      s.strokeWeight(2);
      s.line(w / 2, 0, w / 2, h);
      s.noStroke();
      s.fill(dark ? 255 : 20);
      s.rect(20, lp.y - lp.h / 2, paddleW, lp.h, 2);
      s.rect(w - 20 - paddleW, rp.y - rp.h / 2, paddleW, rp.h, 2);
      s.fill(120, 180, 255);
      s.circle(ball.x, ball.y, ball.r * 2);
    };
  };

// 5) Breakout (brick breaker)
const makeBreakout: SketchFactory =
  ({ height, dark }) =>
  (s: any) => {
    let w: number, h: number;
    let ball = { x: 0, y: 0, vx: 3, vy: -3, r: 6 };
    let pad = { x: 0, y: 0, w: 70, h: 10 };
    const rows = 5,
      cols = 8,
      bricks: boolean[][] = [];
    s.setup = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      h = height;
      s.createCanvas(w, h);
      pad.y = h - 20;
      pad.x = w / 2 - pad.w / 2;
      ball.x = w / 2;
      ball.y = h - 40;
      for (let r = 0; r < rows; r++) {
        bricks[r] = [];
        for (let c = 0; c < cols; c++) bricks[r][c] = true;
      }
    };
    s.windowResized = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      s.resizeCanvas(w, h);
    };
    s.draw = () => {
      dark ? s.background(18, 20, 28) : s.background(236, 242, 248);
      // paddle follows mouseX
      pad.x = s.constrain(s.mouseX - pad.w / 2, 8, w - pad.w - 8);
      // ball
      ball.x += ball.vx;
      ball.y += ball.vy;
      if (ball.x - ball.r < 0 || ball.x + ball.r > w) ball.vx *= -1;
      if (ball.y - ball.r < 0) ball.vy *= -1;
      if (ball.y - ball.r > h) {
        ball.x = w / 2;
        ball.y = h - 40;
        ball.vx = 3;
        ball.vy = -3;
      }

      // paddle collision
      if (
        ball.y + ball.r > pad.y &&
        ball.y - ball.r < pad.y + pad.h &&
        ball.x > pad.x &&
        ball.x < pad.x + pad.w
      ) {
        ball.y = pad.y - ball.r;
        ball.vy *= -1;
        const offset = (ball.x - (pad.x + pad.w / 2)) / (pad.w / 2);
        ball.vx = s.constrain(ball.vx + offset * 2, -5, 5);
      }

      // bricks
      const bw = (w - 2 * 8) / cols,
        bh = 16,
        left = 8,
        top = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!bricks[r][c]) continue;
          const x = left + c * bw,
            y = top + r * (bh + 6);
          // hit test
          if (ball.x > x && ball.x < x + bw && ball.y > y && ball.y < y + bh) {
            bricks[r][c] = false;
            ball.vy *= -1;
            break;
          }
          s.noStroke();
          s.fill(100 + r * 30, 160, 255 - r * 20);
          s.rect(x, y, bw - 2, bh, 3);
        }
      }

      // draw
      s.noStroke();
      s.fill(120, 180, 255);
      s.circle(ball.x, ball.y, ball.r * 2);
      s.fill(dark ? 240 : 40);
      s.rect(pad.x, pad.y, pad.w, pad.h, 3);
    };
  };

// 6) Flappy (tap/space to jump)
const makeFlappy: SketchFactory =
  ({ height, dark }) =>
  (s: any) => {
    let w: number, h: number;
    let bird = { x: 60, y: 0, vy: 0 };
    const gravity = 0.35,
      jump = -6;
    type Pipe = { x: number; gapY: number; gapH: number };
    const pipes: Pipe[] = [];
    const spawn = () =>
      pipes.push({ x: w + 30, gapY: s.random(60, h - 60), gapH: 120 });
    s.setup = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      h = height;
      s.createCanvas(w, h);
      bird.y = h / 2;
      pipes.length = 0;
      spawn();
    };
    s.windowResized = () => {
      const host = s._userNode as HTMLDivElement;
      w = host.clientWidth;
      s.resizeCanvas(w, h);
    };
    const flap = () => {
      bird.vy = jump;
    };
    s.mousePressed = flap;
    s.keyPressed = () => {
      if (s.key === " " || s.key === "Spacebar") flap();
    };
    s.draw = () => {
      dark ? s.background(14, 18, 26) : s.background(230, 240, 250);
      // bird
      bird.vy += gravity;
      bird.y += bird.vy;
      if (bird.y < 0) {
        bird.y = 0;
        bird.vy = 0;
      }
      if (bird.y > h) {
        bird.y = h;
        bird.vy = 0;
      }
      // pipes
      if (pipes.length === 0 || pipes[pipes.length - 1].x < w - 180) spawn();
      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 2.5;
        if (p.x < -30) pipes.splice(i, 1);
        // collision
        if (bird.x > p.x - 15 && bird.x < p.x + 15) {
          if (bird.y < p.gapY - p.gapH / 2 || bird.y > p.gapY + p.gapH / 2) {
            // reset
            bird.y = h / 2;
            bird.vy = 0;
            pipes.length = 0;
            spawn();
          }
        }
      }
      // draw
      s.noStroke();
      s.fill(255, 210, 80);
      s.circle(bird.x, bird.y, 16);
      s.fill(dark ? 220 : 40);
      for (const p of pipes) {
        s.rect(p.x - 15, 0, 30, p.gapY - p.gapH / 2);
        s.rect(p.x - 15, p.gapY + p.gapH / 2, 30, h - (p.gapY + p.gapH / 2));
      }
    };
  };

const GAMES: { name: string; factory: SketchFactory }[] = [
  { name: "Bouncing Balls", factory: makeBouncingBalls },
  { name: "Particle Fountain", factory: makeParticleFountain },
  { name: "Pendulum", factory: makePendulum },
  { name: "Pong (1P vs AI)", factory: makePong },
  { name: "Breakout", factory: makeBreakout },
  { name: "Flappy", factory: makeFlappy },
];

type Props = { height?: number };

const MiniGamesHub: React.FC<Props> = ({ height = 300 }) => {
  const { theme } = useTheme();
  const dark = theme === "dark";

  // Choose a starting game, avoiding the last stored index
  const [index, setIndex] = useState<number>(() => {
    const last = Number(localStorage.getItem(LS_KEY) ?? "-1");
    const initial =
      last >= 0 && last < GAMES.length
        ? pickOtherIndex(GAMES.length, last)
        : Math.floor(Math.random() * GAMES.length);
    localStorage.setItem(LS_KEY, String(initial));
    return initial;
  });

  // Reroll handler: never immediate repeat
  const reroll = () => {
    const next = pickOtherIndex(GAMES.length, index);
    setIndex(next);
    localStorage.setItem(LS_KEY, String(next));
  };

  const hostRef = useRef<HTMLDivElement | null>(null);
  const p5Ref = useRef<any>(null);

  useEffect(() => {
    let mounted = true;
    let instance: any = null;
    (async () => {
      const p5 = (await import("p5")).default;
      if (!mounted || !hostRef.current) return;
      const sketch = GAMES[index].factory({ height, dark });
      const container = hostRef.current;
      const wrapped = (s: any) => {
        s._userNode = container;
        sketch(s);
      };
      instance = new p5(wrapped, container);
      p5Ref.current = instance;
    })();
    return () => {
      mounted = false;
      try {
        p5Ref.current?.remove();
        p5Ref.current = null;
      } catch {}
    };
  }, [index, height, dark]);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold">{GAMES[index].name}</span>
        <button
          onClick={reroll}
          className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-slate-600 hover:bg-black/5 dark:hover:bg-white/10"
        >
          Reroll game
        </button>
      </div>
      <div
        ref={hostRef}
        className="w-full rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700"
        style={{ height }}
      />
    </div>
  );
};

export default MiniGamesHub;
