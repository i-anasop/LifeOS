"use client";

import { useEffect, useRef } from "react";

/**
 * Full-width faint dotted field for the hero. It is sized to the section
 * (not position:fixed) so it scrolls away. Three ellipses circle the headline.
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
      const spacing = phone ? 11 : 13;
      const t = reduced ? 0.8 : now / 1000;
      const cx = w / 2;
      const cy = h * 0.46;
      const orbits = [
        { rx: phone ? w * 0.58 : 340, ry: phone ? 96 : 150, speed: 0.45, phase: 0.5 },
        { rx: phone ? w * 0.82 : 490, ry: phone ? 128 : 205, speed: -0.3, phase: 2.1 },
        { rx: phone ? w * 1.08 : 650, ry: phone ? 160 : 255, speed: 0.2, phase: 3.6 },
      ];

      const point = (orbit: (typeof orbits)[number], ang: number) => ({
        x: cx + Math.cos(ang) * orbit.rx,
        y: cy + Math.sin(ang) * orbit.ry,
      });

      const planets = orbits.map((orbit) => {
        const ang = t * orbit.speed + orbit.phase;
        let pos = point(orbit, ang);
        if (pointer.inside) {
          const dx = pos.x - pointer.x;
          const dy = pos.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 0.01) {
            const ease = (1 - dist / 140) * 10;
            pos = { x: pos.x + (dx / dist) * ease, y: pos.y + (dy / dist) * ease };
          }
        }
        const trail = [1, 2, 3, 4, 5, 6].map((step) => ({
          ...point(orbit, ang - step * 0.07 * Math.sign(orbit.speed || 1)),
          fade: 1 - step / 7,
        }));
        return { ...pos, trail };
      });

      const base = dark ? "rgba(186, 224, 204, 0.16)" : "rgba(40, 92, 64, 0.14)";
      const orbitInk = dark ? "rgba(130, 220, 170, 0.42)" : "rgba(22, 148, 88, 0.34)";
      const planetInk = dark ? "rgba(186, 255, 214, A)" : "rgba(16, 150, 86, A)";

      for (const orbit of orbits) {
        const steps = Math.max(48, Math.round((orbit.rx + orbit.ry) / 7));
        for (let i = 0; i < steps; i++) {
          const p = point(orbit, (i / steps) * Math.PI * 2);
          ctx.fillStyle = orbitInk;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const origin = spacing * 0.5;
      const x0 = origin + Math.ceil((0 - origin) / spacing) * spacing;
      const y0 = origin + Math.ceil((0 - origin) / spacing) * spacing;

      for (let y = y0; y < h; y += spacing) {
        for (let x = x0; x < w; x += spacing) {
          let glow = 0;
          if (!reduced) {
            for (const planet of planets) {
              const samples = [{ x: planet.x, y: planet.y, fade: 1 }, ...planet.trail];
              for (const sample of samples) {
                const dist = Math.hypot(x - sample.x, y - sample.y);
                if (dist < 28) {
                  glow = Math.max(glow, Math.exp(-(dist * dist) / (2 * 10 * 10)) * sample.fade);
                }
              }
            }
          }
          let px = x;
          let py = y;
          let pointerGlow = 0;
          if (pointer.inside) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 46 && dist > 0.01) {
              pointerGlow = Math.exp(-(dist * dist) / (2 * 16 * 16));
              px += (dx / dist) * pointerGlow * 1.4;
              py += (dy / dist) * pointerGlow * 1.4;
            }
          }
          const energy = Math.max(glow, pointerGlow * 0.8);
          ctx.fillStyle = energy > 0.08 ? planetInk.replace("A", (0.25 + energy * 0.7).toFixed(3)) : base;
          ctx.beginPath();
          ctx.arc(px, py, 0.7 + energy * 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reduced) {
        for (const planet of planets) {
          const marks = [{ x: planet.x, y: planet.y, fade: 1, r: 2.2 }, ...planet.trail.map((sample) => ({ ...sample, r: 1.3 }))];
          for (const mark of marks) {
            ctx.fillStyle = planetInk.replace("A", (0.35 + mark.fade * 0.55).toFixed(3));
            ctx.beginPath();
            ctx.arc(mark.x, mark.y, mark.r, 0, Math.PI * 2);
            ctx.fill();
          }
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

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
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
      className="pointer-events-none absolute left-1/2 top-0 h-full w-screen max-w-none -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_68%,transparent)]"
    />
  );
}
