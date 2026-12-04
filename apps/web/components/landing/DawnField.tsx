"use client";

import { useEffect, useRef } from "react";

/**
 * A field of tiny marks behind the logged-out landing. Slow bands of
 * light drift through the grid, and the pointer leaves a wake. The canvas
 * does not receive clicks.
 */
const LIGHT = buildPalette(false);
const DARK = buildPalette(true);

type Ripple = { x: number; y: number; t: number; amp: number };

export function DawnField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const spacing = coarse ? 26 : 18;
    const mark = coarse ? 2.1 : 1.85;

    const pointer = { x: -4000, y: -4000, energy: 0 };
    let lastMove = 0;
    let lastRipple = 0;
    const ripples: Ripple[] = [];
    let rippleAt = 0;
    let frame = 0;
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number, animate: boolean) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dark = document.documentElement.classList.contains("dark");
      const palette = dark ? DARK : LIGHT;
      ctx.clearRect(0, 0, w, h);

      const buckets: { x: number; y: number }[][] = Array.from({ length: palette.length }, () => []);
      const t = animate ? now : 0;
      if (animate && now - lastMove > 90) pointer.energy *= 0.9;

      for (let y = spacing * 0.5; y < h; y += spacing) {
        for (let x = spacing * 0.5; x < w; x += spacing) {
          let light = dawn(x, y, t, h);
          let ox = 0;
          let oy = 0;

          if (animate) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const near = Math.exp(-(dist * dist) / (2 * 78 * 78));
            light += near * (0.42 + pointer.energy * 0.95);
            const shift = near * (1.4 + pointer.energy * 3.4);
            ox += (dx / dist) * shift;
            oy += (dy / dist) * shift;

            for (const ripple of ripples) {
              const age = (now - ripple.t) / 1000;
              if (age < 0 || age > 2.1) continue;
              const radius = age * (150 + ripple.amp * 240);
              const rx = x - ripple.x;
              const ry = y - ripple.y;
              const rd = Math.hypot(rx, ry) || 0.001;
              const ring =
                Math.exp(-((rd - radius) * (rd - radius)) / (2 * 24 * 24)) *
                Math.exp(-age * 1.2) *
                ripple.amp;
              light += ring;
              const push = ring * 5;
              ox += (rx / rd) * push;
              oy += (ry / rd) * push;
            }
          }

          const index = Math.max(0, Math.min(palette.length - 1, Math.round(light * 28)));
          buckets[index].push({ x: x + ox - mark / 2, y: y + oy - mark / 2 });
        }
      }

      for (let i = 0; i < buckets.length; i++) {
        const dots = buckets[i];
        if (dots.length === 0) continue;
        ctx.fillStyle = palette[i];
        ctx.beginPath();
        for (const dot of dots) {
          ctx.roundRect(dot.x, dot.y, mark, mark, 0.55);
        }
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (!running) return;
      draw(now, true);
      frame = window.requestAnimationFrame(tick);
    };

    const onPointer = (event: PointerEvent) => {
      if (reduced) return;
      const now = performance.now();
      const dt = Math.max(16, now - lastMove);
      const speed = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) / dt;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.energy = Math.min(1.5, speed * 18);
      if (speed > 0.35 && now - lastRipple > 110) {
        ripples[rippleAt] = {
          x: event.clientX,
          y: event.clientY,
          t: now,
          amp: Math.min(1, 0.32 + speed * 1.6),
        };
        rippleAt = (rippleAt + 1) % 4;
        lastRipple = now;
      }
      lastMove = now;
    };

    const onVisibility = () => {
      if (reduced) return;
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        frame = window.requestAnimationFrame(tick);
      }
    };

    resize();
    if (reduced) {
      draw(0, false);
    } else {
      frame = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full"
    />
  );
}

/** Two slow diagonal bands. Returns roughly 0–1.2. */
function dawn(x: number, y: number, t: number, height: number): number {
  const span = height + 260;
  const travel = ((t * 0.000042) % 1) * span - 130;
  const d1 = y + x * 0.18 - travel;
  const a = Math.exp(-(d1 * d1) / (2 * 72 * 72));
  const travel2 = (((t * 0.000027) + 0.42) % 1) * span - 130;
  const d2 = y - x * 0.1 - travel2;
  const b = Math.exp(-(d2 * d2) / (2 * 110 * 110)) * 0.62;
  return a + b;
}

function buildPalette(dark: boolean): string[] {
  const steps = 29;
  const colors: string[] = [];
  for (let i = 0; i < steps; i++) {
    const u = i / (steps - 1);
    if (dark) {
      const r = Math.round(70 + u * (24 - 70));
      const g = Math.round(110 + u * (181 - 110));
      const b = Math.round(96 + u * (102 - 96));
      const a = (0.16 + u * 0.72).toFixed(3);
      colors.push(`rgba(${r},${g},${b},${a})`);
    } else {
      const r = Math.round(90 + u * (24 - 90));
      const g = Math.round(120 + u * (181 - 120));
      const b = Math.round(104 + u * (102 - 104));
      const a = (0.2 + u * 0.62).toFixed(3);
      colors.push(`rgba(${r},${g},${b},${a})`);
    }
  }
  return colors;
}
