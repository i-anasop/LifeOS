"use client";

import { useEffect, useRef } from "react";

/**
 * Dawn shapes behind the logged-out landing. A cell of the lattice is
 * drawn only when a shape covers it — the empty page stays empty.
 * A rising sun, a crescent, and a small light-bloom drift on loose
 * curves around the headline. The pointer brightens and nudges the
 * nearest shape; a quick swipe sends it aside and ripples its dots,
 * then it eases back onto its path. The canvas does not receive clicks.
 */

type Kind = "sun" | "crescent" | "bloom";

type Shape = {
  kind: Kind;
  phase: number;
  speed: number;
  ax: number;
  ay: number;
  rx: number;
  ry: number;
  radius: number;
  len: number;
  wid: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  rippleT: number;
  rippleLX: number;
  rippleLY: number;
};

const SHAPES: Omit<Shape, "dx" | "dy" | "vx" | "vy" | "rippleT" | "rippleLX" | "rippleLY">[] = [
  { kind: "sun", phase: 0.4, speed: 0.00062, ax: 0.15, ay: 0.36, rx: 0.06, ry: 0.09, radius: 76, len: 0, wid: 0 },
  { kind: "crescent", phase: 2.2, speed: -0.0005, ax: 0.84, ay: 0.42, rx: 0.04, ry: 0.055, radius: 0, len: 104, wid: 18 },
  { kind: "bloom", phase: 3.8, speed: 0.00044, ax: 0.72, ay: 0.15, rx: 0.07, ry: 0.035, radius: 0, len: 60, wid: 38 },
];

const RAYS = [
  { a: -2.5, len: 0.42 },
  { a: -2.02, len: 0.6 },
  { a: -1.57, len: 0.78 },
  { a: -1.12, len: 0.6 },
  { a: -0.64, len: 0.42 },
];

export function DawnField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const spacing = coarse ? 10 : 8;

    const pointer = { x: -4000, y: -4000, energy: 0 };
    let lastMove = 0;
    let prevX = -4000;
    let prevY = -4000;
    let swipeLock = 0;
    let lastFrame = 0;
    let frame = 0;
    let running = true;

    const shapes: Shape[] = SHAPES.map((shape) => ({
      ...shape,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      rippleT: -1e9,
      rippleLX: 0,
      rippleLY: 0,
    }));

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
      const t = animate ? now : 6400;
      ctx.clearRect(0, 0, w, h);

      if (animate) {
        const dt = lastFrame ? Math.min(34, now - lastFrame) : 16.7;
        lastFrame = now;
        const step = dt / 16.7;
        if (now - lastMove > 90) pointer.energy *= 0.84;
        for (const shape of shapes) {
          shape.vx += -shape.dx * 0.028 * step;
          shape.vy += -shape.dy * 0.028 * step;
          shape.vx *= Math.pow(0.94, step);
          shape.vy *= Math.pow(0.94, step);
          shape.dx += shape.vx * step;
          shape.dy += shape.vy * step;
        }
      }

      const buckets: { x: number; y: number; s: number }[][] = Array.from({ length: 5 }, () => []);

      for (const shape of shapes) {
        const pose = place(shape, t, w, h);
        const reach =
          shape.kind === "sun"
            ? pose.radius * 1.85
            : Math.max(pose.len, pose.wid) * 1.45;
        const xStart = firstGrid(pose.cx - reach, spacing);
        const yStart = firstGrid(pose.cy - reach, spacing);
        const xEnd = Math.min(w, pose.cx + reach);
        const yEnd = Math.min(h, pose.cy + reach);

        for (let y = yStart; y < yEnd; y += spacing) {
          for (let x = xStart; x < xEnd; x += spacing) {
            const mask = cover(shape.kind, x, y, pose);
            if (mask < 0.55) continue;

            let light = mask;
            let ox = 0;
            let oy = 0;
            let hot = 0;

            if (animate && pointer.x > -1000) {
              const pdx = x - pointer.x;
              const pdy = y - pointer.y;
              const pd = Math.hypot(pdx, pdy) || 0.001;
              if (pd < 130) {
                const near = Math.exp(-(pd * pd) / (2 * 46 * 46));
                hot = near;
                light = Math.min(1, light + near * 0.85);
                const nudge = near * (18 + pointer.energy * 8);
                ox += (pdx / pd) * nudge;
                oy += (pdy / pd) * nudge;
              }
            }

            if (animate) {
              const age = (now - shape.rippleT) / 1000;
              if (age > 0 && age < 1.15) {
                const rx = x - (pose.cx + shape.rippleLX);
                const ry = y - (pose.cy + shape.rippleLY);
                const rd = Math.hypot(rx, ry) || 0.001;
                const radius = age * 200;
                const ring =
                  Math.exp(-((rd - radius) * (rd - radius)) / (2 * 12 * 12)) *
                  Math.exp(-age * 1.35);
                light = Math.min(1, light + ring * 0.85);
                ox += (rx / rd) * ring * 10;
                oy += (ry / rd) * ring * 10;
              }
            }

            const u = Math.max(0, Math.min(1, (light - 0.5) / 0.5));
            const index = Math.min(4, Math.round(Math.min(1, u + hot * 0.65) * 4));
            const size = (coarse ? 3.15 : 2.85) * (0.82 + u * 0.45) * (1 + hot * 0.95);
            buckets[index].push({
              x: x + ox - size / 2,
              y: y + oy - size / 2,
              s: size,
            });
          }
        }
      }

      for (let i = 0; i < buckets.length; i++) {
        const dots = buckets[i];
        if (dots.length === 0) continue;
        ctx.fillStyle = ink(i / 4, dark);
        ctx.beginPath();
        for (const dot of dots) ctx.roundRect(dot.x, dot.y, dot.s, dot.s, 1.1);
        ctx.fill();
      }
    };

    const onPointer = (event: PointerEvent) => {
      if (reduced) return;
      const now = performance.now();
      const dt = Math.min(40, Math.max(16, now - (lastMove || now)));
      const movedX = event.clientX - (prevX < -1000 ? event.clientX : prevX);
      const movedY = event.clientY - (prevY < -1000 ? event.clientY : prevY);
      const speed = lastMove === 0 ? 0 : Math.hypot(movedX, movedY) / dt;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.energy = Math.min(1.4, speed * 18);

      if (speed > 0.48 && now - swipeLock > 700) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const fromX = prevX < -1000 ? event.clientX : prevX;
        const fromY = prevY < -1000 ? event.clientY : prevY;
        const nearest =
          shapeNear(shapes, fromX, fromY, now, w, h) ||
          shapeNear(shapes, event.clientX, event.clientY, now, w, h);
        if (nearest) {
          const len = Math.hypot(movedX, movedY) || 1;
          const push = Math.min(30, 14 + speed * 8);
          nearest.vx += (movedX / len) * push;
          nearest.vy += (movedY / len) * push;
          const pose = place(nearest, now, w, h);
          nearest.rippleT = now;
          nearest.rippleLX = fromX - pose.cx;
          nearest.rippleLY = fromY - pose.cy;
          swipeLock = now;
        }
      }

      prevX = event.clientX;
      prevY = event.clientY;
      lastMove = now;
    };

    const onVisibility = () => {
      if (reduced) return;
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        lastFrame = 0;
        frame = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      if (!running) return;
      draw(now, true);
      frame = window.requestAnimationFrame(tick);
    };

    resize();
    if (reduced) draw(0, false);
    else frame = window.requestAnimationFrame(tick);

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

function place(shape: Shape, t: number, w: number, h: number) {
  const narrow = w < 720;
  const ang = shape.phase + t * shape.speed * (narrow ? 1.45 : 1);
  const scale = Math.min(1, Math.max(narrow ? 0.5 : 0.62, w / 1180));
  let ax = shape.ax;
  let ay = shape.ay;
  let rx = shape.rx;
  let ry = shape.ry;
  if (narrow && shape.kind === "sun") {
    ax = 0.18;
    ay = 0.37;
    rx = 0.032;
    ry = 0.02;
  } else if (narrow && shape.kind === "bloom") {
    ax = 0.78;
    ay = 0.1;
    rx = 0.045;
    ry = 0.016;
  } else if (narrow && shape.kind === "crescent") {
    ax = 0.76;
    ay = 0.5;
    rx = 0.028;
    ry = 0.014;
  }
  const reachX = Math.min(w * rx, 100);
  const reachY = Math.min(h * ry, 90);
  return {
    cx: w * ax + Math.cos(ang) * reachX + Math.sin(ang * 2) * 16 * scale + shape.dx,
    cy: h * ay + Math.sin(ang * 0.82) * reachY + Math.cos(ang * 1.6) * 10 * scale + shape.dy,
    rot: ang * 0.35,
    radius: shape.radius * scale * (narrow && shape.kind === "sun" ? 0.88 : 1),
    len: narrow && shape.kind === "crescent" ? 58 : shape.len * scale,
    wid: narrow && shape.kind === "crescent" ? 14 : shape.wid * scale,
  };
}

function shapeNear(shapes: Shape[], x: number, y: number, t: number, w: number, h: number) {
  let nearest: Shape | null = null;
  let nearestD = 1e9;
  for (const shape of shapes) {
    const pose = place(shape, t, w, h);
    const reach = (shape.kind === "sun" ? pose.radius : Math.max(pose.len, pose.wid)) + 64;
    const dist = Math.hypot(x - pose.cx, y - pose.cy);
    if (dist < reach && dist < nearestD) {
      nearest = shape;
      nearestD = dist;
    }
  }
  return nearest;
}

function cover(
  kind: Kind,
  x: number,
  y: number,
  pose: { cx: number; cy: number; rot: number; radius: number; len: number; wid: number },
) {
  const dx = x - pose.cx;
  const dy = y - pose.cy;
  const cos = Math.cos(pose.rot);
  const sin = Math.sin(pose.rot);
  const lx = dx * cos + dy * sin;
  const ly = -dx * sin + dy * cos;
  if (kind === "sun") return sun(lx, ly, pose.radius);
  if (kind === "crescent") return crescent(lx, ly, pose.len, pose.wid);
  return bloom(lx, ly, pose.len, pose.wid);
}

/** Filled disk with a few short rays, longest toward the top. */
function sun(lx: number, ly: number, radius: number) {
  const dist = Math.hypot(lx, ly);
  let disk = 0;
  if (dist < radius - 8) disk = 0.74 + 0.12 * (1 - dist / radius);
  else if (dist < radius) disk = ((radius - dist) / 8) * 0.74;

  let ray = 0;
  if (dist > radius - 6 && dist < radius * 1.82) {
    const ang = Math.atan2(ly, lx);
    for (const rayDef of RAYS) {
      let delta = ang - rayDef.a;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      const along = dist - (radius - 5);
      const len = radius * rayDef.len;
      if (along < 0 || along > len) continue;
      const across = Math.abs(delta) * dist;
      const width = 5.5 + 6 * (1 - along / len);
      if (across > width * 1.35) continue;
      const core = Math.exp(-(across * across) / (2 * width * width));
      ray = Math.max(ray, (0.62 + 0.38 * (1 - along / len)) * core);
    }
  }
  return Math.max(disk, ray);
}

function crescent(lx: number, ly: number, len: number, thick: number) {
  const arc = len;
  const py = ly + arc * 0.42;
  const pr = Math.hypot(lx, py);
  const pang = Math.atan2(lx, -py);
  if (Math.abs(pang) > 1.12) return 0;
  const radial = Math.abs(pr - arc);
  if (radial > thick) return 0;
  const across = 1 - radial / thick;
  const along = 1 - Math.abs(pang) / 1.12;
  return Math.min(1, 0.7 + 0.3 * across) * Math.min(1, along * 1.35);
}

function bloom(lx: number, ly: number, len: number, wid: number) {
  const e = (lx * lx) / (len * len) + (ly * ly) / (wid * wid);
  if (e > 1) return 0;
  return 0.72 + 0.16 * (1 - e);
}

function firstGrid(min: number, spacing: number) {
  const origin = spacing * 0.5;
  if (min <= origin) return origin;
  return origin + Math.ceil((min - origin) / spacing) * spacing;
}

function ink(u: number, dark: boolean) {
  if (dark) {
    const r = Math.round(52 + u * 150);
    const g = Math.round(196 + u * 59);
    const b = Math.round(128 + u * 70);
    return `rgb(${r},${g},${b})`;
  }
  const r = Math.round(20 - u * 12);
  const g = Math.round(122 - u * 18);
  const b = Math.round(72 - u * 20);
  return `rgb(${r},${g},${b})`;
}
