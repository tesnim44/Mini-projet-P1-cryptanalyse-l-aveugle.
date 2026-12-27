import { useEffect, useRef } from "react";
import type { AppView } from "../types";

interface DigitalCanvasProps {
  mode: AppView;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/∴⌁+−ΦΨΛΔابتثحخذرزسش";

interface StreamColumn {
  xRatio: number;
  y: number;
  speed: number;
  fontSize: number;
  length: number;
  opacity: number;
  depth: number;
  pinkSlot: number;
  chars: string[];
  phase: number;
}

interface Particle {
  xRatio: number;
  yRatio: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isPink: boolean;
  depth: number;
}

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export function DigitalCanvas({ mode }: DigitalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<AppView>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Build editorial vertical streams distributed mostly near outer columns
    // so central typography remains effortlessly legible.
    const streamPositions = [
      0.035, 0.08, 0.135, 0.19, 0.27, 0.72, 0.785, 0.84, 0.9, 0.955, 0.42, 0.58,
    ];
    const streams: StreamColumn[] = streamPositions.map((xRatio, idx) => {
      const depth = idx >= 10 ? 0.35 : 0.45 + (idx % 4) * 0.18;
      const length = 7 + (idx % 6) * 2;
      return {
        xRatio,
        y: Math.random() * height * 1.4 - height * 0.3,
        speed: 14 + (idx % 5) * 6,
        fontSize: Math.round(10 + depth * 4),
        length,
        opacity: idx >= 10 ? 0.055 : 0.075 + depth * 0.11,
        depth,
        pinkSlot: Math.floor(Math.random() * length),
        chars: Array.from({ length }, randomGlyph),
        phase: Math.random() * Math.PI * 2,
      };
    });

    // Build delicate floating particles (white/grey field with tiny rare pink points)
    const particleCount = width < 768 ? 48 : 88;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
      const depth = 0.25 + Math.random() * 0.75;
      return {
        xRatio: Math.random(),
        yRatio: Math.random(),
        vx: (Math.random() - 0.5) * 0.000018 * depth,
        vy: (-0.000012 - Math.random() * 0.000022) * depth,
        size: 0.9 + depth * 1.8,
        alpha: 0.07 + depth * 0.15,
        isPink: i % 19 === 0,
        depth,
      };
    });

    // Scattered large whisper-light fragmented background letters
    const fragments = [
      { glyph: "Δ", x: 0.1, y: 0.24, size: 112, alpha: 0.025 },
      { glyph: "Ø", x: 0.87, y: 0.2, size: 130, alpha: 0.028 },
      { glyph: "ش", x: 0.91, y: 0.72, size: 108, alpha: 0.03 },
      { glyph: "R", x: 0.06, y: 0.79, size: 96, alpha: 0.024 },
      { glyph: "∑", x: 0.76, y: 0.5, size: 72, alpha: 0.022 },
    ];

    let rafId = 0;
    let lastTime = performance.now();
    let tick = 0;
    let speedBlend = 1;
    let pinkBoostBlend = 0;
    let isHidden = document.hidden;

    const renderFrame = (dt: number, animate: boolean) => {
      const currentMode = modeRef.current;
      const targetSpeed =
        currentMode === "analysis" ? 2.8 : currentMode === "results" ? 0.72 : 1.0;
      const targetPinkBoost =
        currentMode === "analysis" ? 1.0 : currentMode === "results" ? 0.18 : 0.0;

      speedBlend += (targetSpeed - speedBlend) * Math.min(1, dt * 3.5);
      pinkBoostBlend += (targetPinkBoost - pinkBoostBlend) * Math.min(1, dt * 3.0);

      // Pure white editorial canvas
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      // Whisper-light fragmented editorial characters
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < fragments.length; i++) {
        const frag = fragments[i];
        const driftY = animate ? Math.sin(tick * 0.00045 + i * 1.9) * 10 : 0;
        const driftX = animate ? Math.cos(tick * 0.00032 + i * 1.1) * 5 : 0;
        const fx = frag.x * width + driftX;
        const fy = frag.y * height + driftY;
        ctx.font = `600 ${frag.size}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = `rgba(23, 23, 23, ${frag.alpha + pinkBoostBlend * 0.009})`;
        ctx.fillText(frag.glyph, fx, fy);
      }

      // Floating grey/white/pink digital particles
      for (const p of particles) {
        if (animate) {
          p.xRatio += p.vx * dt * 1000 * speedBlend;
          p.yRatio += p.vy * dt * 1000 * speedBlend;
          if (p.yRatio < -0.04) {
            p.yRatio = 1.04;
            p.xRatio = Math.random();
          }
          if (p.xRatio < -0.04) p.xRatio = 1.04;
          if (p.xRatio > 1.04) p.xRatio = -0.04;
        }
        const px = p.xRatio * width;
        const py = p.yRatio * height;
        if (p.isPink) {
          const alpha = p.alpha * (1.5 + pinkBoostBlend * 2.2);
          ctx.fillStyle = `rgba(255, 45, 141, ${Math.min(0.68, alpha)})`;
        } else {
          ctx.fillStyle = `rgba(23, 23, 23, ${p.alpha})`;
        }
        ctx.fillRect(px, py, p.size, p.size);
      }

      // Thin vertical character streams
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const isMobile = width < 768;

      for (let sIdx = 0; sIdx < streams.length; sIdx++) {
        const s = streams[sIdx];
        if (isMobile && sIdx % 2 === 1 && sIdx < 10) continue;

        if (animate) {
          s.y += s.speed * speedBlend * dt;
          const totalH = s.length * (s.fontSize * 1.95);
          if (s.y - totalH > height + 60) {
            s.y = -40;
            s.pinkSlot = Math.floor(Math.random() * s.length);
            s.chars = s.chars.map(() => (Math.random() < 0.65 ? randomGlyph() : randomGlyph()));
          }
          if (Math.random() < (currentMode === "analysis" ? 0.08 : 0.015)) {
            const mutIdx = Math.floor(Math.random() * s.length);
            s.chars[mutIdx] = randomGlyph();
          }
        }

        const sx = s.xRatio * width + (animate ? Math.sin(tick * 0.0007 + s.phase) * 2.5 : 0);
        const step = s.fontSize * 1.95;
        ctx.font = `500 ${s.fontSize}px "IBM Plex Mono", monospace`;

        for (let cIdx = 0; cIdx < s.length; cIdx++) {
          const cy = s.y - cIdx * step;
          if (cy < -30 || cy > height + 30) continue;

          const headFade = 1 - cIdx / s.length;
          const isPinkChar =
            cIdx === s.pinkSlot && (sIdx % 3 === 0 || pinkBoostBlend > 0.35);

          if (isPinkChar) {
            const pAlpha = Math.min(
              0.78,
              (0.26 + pinkBoostBlend * 0.42) * (0.45 + headFade * 0.55)
            );
            ctx.fillStyle = `rgba(255, 45, 141, ${pAlpha})`;
          } else {
            const gAlpha = s.opacity * (0.35 + headFade * 0.65) * (1 + pinkBoostBlend * 0.35);
            ctx.fillStyle = `rgba(23, 23, 23, ${Math.min(0.26, gAlpha)})`;
          }
          ctx.fillText(s.chars[cIdx], sx, cy);
        }
      }

      // Delicate central vignette wash on Input/Results to guarantee readability
      const centerWash = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        width * 0.06,
        width * 0.5,
        height * 0.46,
        width * 0.48
      );
      const washStrength = currentMode === "analysis" ? 0.56 : 0.82;
      centerWash.addColorStop(0, `rgba(255, 255, 255, ${washStrength})`);
      centerWash.addColorStop(0.65, `rgba(255, 255, 255, ${washStrength * 0.42})`);
      centerWash.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = centerWash;
      ctx.fillRect(0, 0, width, height);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      tick += dt * 1000;
      if (!isHidden) {
        renderFrame(dt, true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      lastTime = performance.now();
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      window.cancelAnimationFrame(rafId);
      if (reduceMotion) {
        renderFrame(0.016, false);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      resize();
      if (reduceMotion) {
        renderFrame(0.016, false);
      }
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotionQuery.addEventListener("change", onMotionChange);

    if (reduceMotion) {
      renderFrame(0.016, false);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}
