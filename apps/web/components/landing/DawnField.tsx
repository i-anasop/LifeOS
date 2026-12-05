"use client";

import { useEffect, useRef } from "react";

/**
 * Faint vertical dot field behind the top of the landing page.
 * Birds are lit only where their silhouette covers a grid cell.
 */
export function DawnField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, inside: false };
    let running = !reduced;
    let frame = 0;

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w < 2 || h < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const dark = document.documentElement.classList.contains("dark");
      const phone = w < 720;
      const spacing = phone ? 9 : 12;
      const t = reduced ? 2.4 : now / 1000;
      const base = dark ? "rgba(176, 214, 192, 0.16)" : "rgba(36, 78, 54, 0.12)";
      const birdInk = dark ? "rgba(150, 235, 190, A)" : "rgba(24, 181, 102, A)";

      const flock = phone
        ? [
            { lane: 0, y: 0.22, speed: 0.045, phase: 0.2, scale: 0.62 },
            { lane: 1, y: 0.38, speed: 0.034, phase: 1.6, scale: 0.5 },
          ]
        : [
            { lane: 0, y: 0.2, speed: 0.04, phase: 0.1, scale: 1 },
            { lane: 1, y: 0.16, speed: 0.032, phase: 1.2, scale: 0.82 },
            { lane: 0, y: 0.4, speed: 0.028, phase: 2.4, scale: 0.7 },
            { lane: 1, y: 0.48, speed: 0.036, phase: 0.7, scale: 0.58 },
          ];

      const birds = flock.map((bird) => {
        const u = ((t * bird.speed + bird.phase) % 1 + 1) % 1;
        let x = bird.lane === 0 ? -40 + u * w * 0.58 : w * 0.42 + u * w * 0.6;
        let y = h * bird.y + Math.sin(u * Math.PI * 2 + bird.phase) * h * 0.045;
        if (pointer.inside) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 0.01) {
            const push = (1 - dist / 130) * 16;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }
        }
        return {
          x,
          y,
          facing: bird.lane === 0 ? 1 : -1,
          scale: bird.scale,
          flap: Math.sin(t * 2.6 + bird.phase),
        };
      });

      const inBird = (px: number, py: number, bird: (typeof birds)[number]) => {
        const lx = ((px - bird.x) / bird.scale) * bird.facing;
        const ly = (py - bird.y) / bird.scale;
        const body = (lx * lx) / (54 * 54) + (ly * ly) / (16 * 16) <= 1;
        const head = (lx - 50) ** 2 / (14 * 14) + (ly + 1) ** 2 / (11 * 11) <= 1;
        const lift = bird.flap * 30;
        const upper = ly - 4 - lift;
        const wing =
          lx > -16 &&
          lx < 28 &&
          upper < 0 &&
          upper > -Math.max(8, 30 - Math.abs(lx - 6) * 0.75);
        const lower = ly + 5 + lift * 0.55;
        const wing2 =
          lx > -12 &&
          lx < 22 &&
          lower > 0 &&
          lower < Math.max(6, 16 - Math.abs(lx) * 0.4);
        const tail = lx < -38 && lx > -72 && Math.abs(ly) < 6 + (-38 - lx) * 0.12;
        return body || head || wing || wing2 || tail;
      };

      const origin = spacing * 0.5;
      const x0 = origin + Math.ceil((0 - origin) / spacing) * spacing;
      const y0 = origin + Math.ceil((0 - origin) / spacing) * spacing;

      for (let y = y0; y < h; y += spacing) {
        for (let x = x0; x < w; x += spacing) {
          let glow = 0;
          for (const bird of birds) {
            if (!inBird(x, y, bird)) continue;
            const center = x > w * 0.34 && x < w * 0.66 ? 0.32 : 1;
            glow = Math.max(glow, 0.85 * center);
          }
          let px = x;
          let py = y;
          let pointerGlow = 0;
          if (pointer.inside) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 40 && dist > 0.01) {
              pointerGlow = Math.exp(-(dist * dist) / (2 * 14 * 14));
              px += (dx / dist) * pointerGlow;
              py += (dy / dist) * pointerGlow;
            }
          }
          const energy = Math.max(glow, pointerGlow * 0.7);
          ctx.fillStyle =
            energy > 0.2 ? birdInk.replace("A", (0.28 + energy * 0.6).toFixed(3)) : base;
          ctx.beginPath();
          ctx.arc(px, py, phone ? 0.85 : 1.05, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointer.x = x;
      pointer.y = y;
    };
    const loop = (time: number) => {
      if (!running) return;
      draw(time);
      frame = window.requestAnimationFrame(loop);
    };
    const onVisibility = () => {
      if (reduced) return;
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        frame = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    const observer = new ResizeObserver(() => draw(performance.now()));
    observer.observe(canvas);
    draw(performance.now());
    if (!reduced) frame = window.requestAnimationFrame(loop);
    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-0 h-full w-screen max-w-none -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_58%,transparent)]"
    />
  );
}
