"use client";

import { useEffect, useRef } from "react";

/**
 * Dotted dawn shapes behind the logged-out landing. A lattice cell is
 * drawn only when a shape covers it, so the page background stays empty.
 * A round sun and a thick crescent sit in the side margins. On a wide
 * screen a small cloud sits above the sun. The pointer brightens nearby
 * dots a little. A quick swipe drifts the whole shape, then it eases
 * back. The canvas does not receive clicks.
 */

type Kind = "sun" | "moon" | "cloud";

type Shape = {
  kind: Kind;
  phase: number;
  speed: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
};

const SUN_RAYS = 8;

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
    const spacing = coarse ? 9 : 8;

    const pointer = { x: -4000, y: -4000 };
    let lastMove = 0;
    let prevX = -4000;
    let prevY = -4000;
    let swipeLock = 0;
    let lastFrame = 0;
    let frame = 0;
    let running = true;

    const shapes: Shape[] = [
      { kind: "sun", phase: 0.6, speed: 0.00072, dx: 0, dy: 0, vx: 0, vy: 0 },
      { kind: "moon", phase: 2.2, speed: -0.00064, dx: 0, dy: 0, vx: 0, vy: 0 },
      { kind: "cloud", phase: 4.1, speed: 0.0005, dx: 0, dy: 0, vx: 0, vy: 0 },
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number, animate: boolean) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const phone = w < 720;
      const dark = document.documentElement.classList.contains("dark");
      const t = animate ? now : 5200;
      const capX = phone ? 12 : 22;
      const capY = phone ? 4 : 22;
      const lattice = phone ? 4 : spacing;
      ctx.clearRect(0, 0, w, h);

      if (animate) {
        const dt = lastFrame ? Math.min(34, now - lastFrame) : 16.7;
        lastFrame = now;
        const step = dt / 16.7;
        for (const shape of shapes) {
          shape.vx += -shape.dx * 0.045 * step;
          shape.vy += -shape.dy * 0.045 * step;
          shape.vx *= Math.pow(0.9, step);
          shape.vy *= Math.pow(0.9, step);
          shape.dx = clamp(shape.dx + shape.vx * step, -capX, capX);
          shape.dy = clamp(shape.dy + shape.vy * step, -capY, capY);
        }
      }

      const normal: Dot[] = [];
      const hotDots: Dot[] = [];
      const mark = phone ? 2.15 : coarse ? 3.2 : 3.05;

      for (const shape of shapes) {
        const pose = place(shape, t, w, h);
        if (!pose) continue;
        const xStart = firstGrid(pose.cx - pose.reach, lattice);
        const yStart = firstGrid(pose.cy - pose.reach, lattice);

        for (let y = yStart; y < pose.cy + pose.reach && y < h; y += lattice) {
          for (let x = xStart; x < pose.cx + pose.reach && x < w; x += lattice) {
            if (!covers(shape.kind, x - pose.cx, y - pose.cy, pose)) continue;

            let ox = 0;
            let oy = 0;
            let hot = 0;
            if (animate && pointer.x > -1000) {
              const pdx = x - pointer.x;
              const pdy = y - pointer.y;
              const pd = Math.hypot(pdx, pdy) || 0.001;
              if (pd < 42) {
                hot = Math.exp(-(pd * pd) / (2 * 18 * 18));
                const nudge = phone ? 0.6 : 2.4;
                ox = (pdx / pd) * hot * nudge;
                oy = (pdy / pd) * hot * nudge;
              }
            }
            const size = mark * (1 + hot * (phone ? 0.4 : 0.16));
            const dot = { x: x + ox - size / 2, y: y + oy - size / 2, s: size };
            if (hot > 0.55) hotDots.push(dot);
            else normal.push(dot);
          }
        }
      }

      paint(ctx, normal, dark ? "rgb(78,214,146)" : "rgb(16,122,74)");
      paint(ctx, hotDots, dark ? "rgb(186,255,214)" : "rgb(8,156,86)");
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

      if (speed > 0.55 && now - swipeLock > 800) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const fromX = prevX < -1000 ? event.clientX : prevX;
        const fromY = prevY < -1000 ? event.clientY : prevY;
        const nearest =
          shapeNear(shapes, fromX, fromY, now, w, h) ||
          shapeNear(shapes, event.clientX, event.clientY, now, w, h);
        if (nearest) {
          const len = Math.hypot(movedX, movedY) || 1;
          const push = w < 720 ? 7 : 9;
          nearest.vx += (movedX / len) * push;
          nearest.vy += (movedY / len) * push;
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

type Dot = { x: number; y: number; s: number };

type Pose = {
  cx: number;
  cy: number;
  reach: number;
  rot: number;
  radius: number;
  outer: number;
  cloud: number;
  rayLen?: number;
  rayHalf?: number;
};

function place(shape: Shape, t: number, w: number, h: number): Pose | null {
  const phone = w < 720;
  const ang = shape.phase + t * shape.speed;
  if (phone && shape.kind === "cloud") return null;

  if (phone && shape.kind === "sun") {
    const cy0 = h * 0.389;
    const cx = clamp(58 + Math.cos(ang) * 8 + shape.dx, 48, 72);
    const cy = clamp(cy0 + Math.sin(ang * 0.9) * 3 + shape.dy, cy0 - 3, cy0 + 3);
    return poseAt(cx, cy, {
      reach: 42,
      rot: ang * 0.7,
      radius: 26,
      outer: 0,
      cloud: 0,
      rayLen: 13,
      rayHalf: 5,
    });
  }
  if (phone && shape.kind === "moon") {
    const cy0 = h * 0.389;
    const cx = clamp(w - 64 + Math.cos(ang) * 6 + shape.dx, w - 76, w - 52);
    const cy = clamp(cy0 + Math.sin(ang) * 3 + shape.dy, cy0 - 3, cy0 + 3);
    return poseAt(cx, cy, {
      reach: 34,
      rot: 0.12 * Math.sin(ang),
      radius: 0,
      outer: 28,
      cloud: 0,
    });
  }

  if (shape.kind === "sun") {
    const cx = clamp(148 + Math.cos(ang) * 26 + Math.sin(ang * 2) * 8 + shape.dx, 112, 250);
    const cy = clamp(h * 0.36 + Math.sin(ang * 0.85) * 20 + shape.dy, 210, 430);
    return poseAt(cx, cy, { reach: 100, rot: ang * 0.18, radius: 68, outer: 0, cloud: 0 });
  }
  if (shape.kind === "moon") {
    const cx = clamp(w - 155 + Math.cos(ang) * 22 + shape.dx, w - 250, w - 112);
    const cy = clamp(h * 0.35 + Math.sin(ang * 0.8) * 18 + shape.dy, 200, 430);
    return poseAt(cx, cy, { reach: 90, rot: 0.12 * Math.sin(ang), radius: 0, outer: 74, cloud: 0 });
  }
  const cx = clamp(156 + Math.cos(ang) * 8 + shape.dx, 110, 230);
  const cy = clamp(h * 0.125 + Math.sin(ang) * 5 + shape.dy, 86, 140);
  return poseAt(cx, cy, { reach: 58, rot: 0, radius: 0, outer: 0, cloud: 42 });
}

function poseAt(cx: number, cy: number, rest: Omit<Pose, "cx" | "cy">): Pose {
  return { cx, cy, ...rest };
}

function covers(kind: Kind, lx: number, ly: number, pose: Pose) {
  const cos = Math.cos(pose.rot);
  const sin = Math.sin(pose.rot);
  const x = lx * cos + ly * sin;
  const y = -lx * sin + ly * cos;
  if (kind === "sun") return sunMask(x, y, pose.radius, pose.rayLen, pose.rayHalf);
  if (kind === "moon") return moonMask(x, y, pose.outer);
  return cloudMask(x, y, pose.cloud);
}

/** Solid disk plus eight equal short rays. */
function sunMask(x: number, y: number, radius: number, rayLen = radius * 0.36, rayHalf = 9) {
  const dist = Math.hypot(x, y);
  if (dist <= radius) return true;
  if (dist > radius + rayLen) return false;
  const step = (Math.PI * 2) / SUN_RAYS;
  let delta = Math.atan2(y, x) % step;
  if (delta < 0) delta += step;
  if (delta > step / 2) delta -= step;
  return Math.abs(delta) * Math.max(dist, 1) <= rayHalf;
}

/**
 * Thick crescent: the outer disk minus a shifted inner disk.
 * The bright limb faces right and the horns open left.
 */
function moonMask(x: number, y: number, outer: number) {
  if (Math.hypot(x, y) > outer) return false;
  const bite = outer * 0.82;
  const shift = outer * 0.46;
  return Math.hypot(x + shift, y) >= bite;
}

/** Three overlapping puffs with a flatter base. */
function cloudMask(x: number, y: number, size: number) {
  const puffs = [
    { x: -0.5, y: 0.12, r: 0.4 },
    { x: 0.02, y: -0.2, r: 0.48 },
    { x: 0.5, y: 0.14, r: 0.38 },
  ];
  return puffs.some((puff) => Math.hypot(x - puff.x * size, y - puff.y * size) <= puff.r * size);
}

function shapeNear(shapes: Shape[], x: number, y: number, t: number, w: number, h: number) {
  let nearest: Shape | null = null;
  let nearestD = 1e9;
  for (const shape of shapes) {
    const pose = place(shape, t, w, h);
    if (!pose) continue;
    const dist = Math.hypot(x - pose.cx, y - pose.cy);
    if (dist < pose.reach * 0.85 && dist < nearestD) {
      nearest = shape;
      nearestD = dist;
    }
  }
  return nearest;
}

function paint(ctx: CanvasRenderingContext2D, dots: Dot[], color: string) {
  if (dots.length === 0) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const dot of dots) ctx.roundRect(dot.x, dot.y, dot.s, dot.s, 1.2);
  ctx.fill();
}

function firstGrid(min: number, spacing: number) {
  const origin = spacing * 0.5;
  if (min <= origin) return origin;
  return origin + Math.ceil((min - origin) / spacing) * spacing;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
