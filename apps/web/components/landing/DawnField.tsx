"use client";

import { useEffect, useRef } from "react";

/**
 * Full-width faint dotted field for the hero. It scrolls with the section.
 * Motion stays on the left and right edges and the top corners.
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
      const t = reduced ? 1.2 : now / 1000;
      const edge = phone ? w * 0.18 : Math.min(168, w * 0.13);
      const base = dark ? "rgba(186, 224, 204, 0.15)" : "rgba(40, 92, 64, 0.13)";
      const waveInk = dark ? "rgba(170, 245, 205, A)" : "rgba(18, 150, 88, A)";

      const origin = spacing * 0.5;
      const x0 = origin + Math.ceil((0 - origin) / spacing) * spacing;
      const y0 = origin + Math.ceil((0 - origin) / spacing) * spacing;

      for (let y = y0; y < h; y += spacing) {
        for (let x = x0; x < w; x += spacing) {
          const fromLeft = x / edge;
          const fromRight = (w - x) / edge;
          const side = Math.min(fromLeft, fromRight);
          const inCenter = x > w * 0.3 && x < w * 0.7;
          let wave = 0;
          if (!inCenter && side < 1) {
            const along = fromLeft < fromRight ? y : -y;
            const travel = reduced ? 0.55 : 0.5 + 0.5 * Math.sin(along * (phone ? 0.035 : 0.028) - t * 1.35);
            const corner = y < h * 0.22 ? 0.35 : 0;
            wave = Math.max(0, (1 - side) * travel + corner * (1 - side));
          }

          let px = x;
          let py = y;
          let pointerGlow = 0;
          if (pointer.inside) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 42 && dist > 0.01) {
              pointerGlow = Math.exp(-(dist * dist) / (2 * 15 * 15));
              px += (dx / dist) * pointerGlow * 1.2;
              py += (dy / dist) * pointerGlow * 1.2;
            }
          }

          const energy = Math.max(wave * (phone ? 0.72 : 1), pointerGlow * 0.75);
          ctx.fillStyle =
            energy > 0.12 ? waveInk.replace("A", (0.22 + energy * 0.62).toFixed(3)) : base;
          ctx.beginPath();
          ctx.arc(px, py, 0.7 + energy * (phone ? 1 : 1.25), 0, Math.PI * 2);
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
