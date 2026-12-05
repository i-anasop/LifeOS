"use client";

import { useEffect, useRef } from "react";

/**
 * Faint dotted panel for the hero only. It fills its parent (not the
 * viewport) so it scrolls away with the section. Bodies travel large
 * circles whose centres sit outside the panel; only a short arc shows.
 */
export function DawnField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, inside: false };
    let running = !reduced;
    let frame = 0;

    const draw = (now: number) => {
      const rect = parent.getBoundingClientRect();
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
      const spacing = w < 720 ? 10 : 12;
      const reach = Math.max(w, h);
      const inset = w < 720 ? 18 : Math.min(96, w * 0.075);
      const t = reduced ? 1.2 : now / 1000;
      const orbits = [
        { cx: inset - reach * 0.55, cy: h * 0.3, r: reach * 0.55, speed: 0.34, phase: 0.4 },
        { cx: inset - reach * 0.62, cy: h * 0.74, r: reach * 0.62, speed: -0.22, phase: 2.2 },
        { cx: w - inset + reach * 0.52, cy: h * 0.28, r: reach * 0.52, speed: 0.27, phase: 1.15 },
        { cx: w - inset + reach * 0.6, cy: h * 0.7, r: reach * 0.6, speed: -0.31, phase: 3.5 },
      ];

      const bodies = orbits.map((orbit) => {
        const ang = t * orbit.speed + orbit.phase;
        let x = orbit.cx + Math.cos(ang) * orbit.r;
        let y = orbit.cy + Math.sin(ang) * orbit.r;
        if (pointer.inside) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 0.01) {
            const push = (1 - dist / 110) * 16;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }
        }
        const trail = [0, 1, 2, 3, 4, 5].map((step) => {
          const a = ang - step * 0.045 * Math.sign(orbit.speed || 1);
          return {
            x: orbit.cx + Math.cos(a) * orbit.r,
            y: orbit.cy + Math.sin(a) * orbit.r,
            fade: 1 - step / 6,
          };
        });
        return { x, y, trail };
      });

      const origin = spacing * 0.5;
      const x0 = origin + Math.ceil((0 - origin) / spacing) * spacing;
      const y0 = origin + Math.ceil((0 - origin) / spacing) * spacing;
      const base = dark ? "rgba(198, 226, 208, 0.16)" : "rgba(28, 48, 36, 0.16)";
      const hot = dark ? "rgba(176, 245, 206, A)" : "rgba(12, 122, 70, A)";

      for (let y = y0; y < h; y += spacing) {
        for (let x = x0; x < w; x += spacing) {
          let glow = 0;
          if (!reduced) {
            for (const body of bodies) {
              const samples = [{ x: body.x, y: body.y, fade: 1 }, ...body.trail];
              for (const sample of samples) {
                const dist = Math.hypot(x - sample.x, y - sample.y);
                if (dist < 34) {
                  glow = Math.max(glow, Math.exp(-(dist * dist) / (2 * 13 * 13)) * sample.fade);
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
            if (dist < 48 && dist > 0.01) {
              pointerGlow = Math.exp(-(dist * dist) / (2 * 18 * 18));
              const nudge = pointerGlow * 1.6;
              px += (dx / dist) * nudge;
              py += (dy / dist) * nudge;
            }
          }

          const energy = Math.max(glow, pointerGlow * 0.85);
          const size = 1.05 + energy * 1.55;
          ctx.fillStyle =
            energy > 0.08
              ? hot.replace("A", (0.28 + energy * 0.7).toFixed(3))
              : base;
          ctx.beginPath();
          ctx.arc(px, py, size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const onPointer = (event: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointer.x = x;
      pointer.y = y;
    };
    const onLeave = () => {
      pointer.inside = false;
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
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    const observer = new ResizeObserver(() => draw(performance.now()));
    observer.observe(parent);
    draw(performance.now());
    if (!reduced) frame = window.requestAnimationFrame(loop);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
