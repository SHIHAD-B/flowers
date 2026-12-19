"use client";

import React, { useEffect, useRef } from "react";
import {
  GRID_W,
  GRID_H,
  MAT_EMPTY,
  MAT_PAPER,
  createGridFrame,
  getPhaseInfo,
  renderBouquetToGrid,
} from "@/lib/bouquet3d";

interface FloatingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  shape: number;
  tone: number;
}

interface Sparkle {
  x: number;
  y: number;
  phase: number;
  speed: number;
  kind: "+" | ".";
}

// Crisp 3x3 micro-glyph weave patterns (9 entries each: -1 shadow, 0 base, +1 luminous highlight)
// Gives the fine woven ASCII-mosaic texture without blocky jaggedness or fillText overhead
const ORGANIC_GLYPHS: ReadonlyArray<ReadonlyArray<number>> = [
  // Deep shadow: subtle dot
  [-1, -1, -1, -1, 0, -1, -1, -1, -1],
  // Low mid: fine colon / vertical weave
  [-1, 0, -1, 0, 0, 0, -1, 0, -1],
  // Mid: delicate plus/cross weave
  [0, 1, 0, 1, 0, 1, 0, 1, 0],
  // Bright mid: asterisk/diamond highlight
  [0, 1, 0, 1, 1, 1, 0, 1, 0],
  // Luminous highlight: dense woven glyph with subtle corner recess
  [1, 1, 0, 1, 1, 1, 0, 1, 1],
];

const PAPER_GLYPHS: ReadonlyArray<ReadonlyArray<number>> = [
  // Shadow kraft crease
  [-1, -1, 0, -1, 0, -1, 0, -1, -1],
  // Mid kraft horizontal-diagonal grain
  [0, 0, 1, -1, 0, 0, 1, 0, -1],
  // Lit kraft cross-hatch weave
  [1, 0, 1, 0, 1, 0, 1, 0, 1],
  // Bright sunlit kraft paper fiber
  [1, 1, 0, 0, 1, 1, 1, 0, 1],
];

// Delicate fine pixel-cluster shapes for drifting coral petals
const PETAL_SHAPES: Array<Array<[number, number]>> = [
  [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [1, 2],
    [2, 2],
  ],
  [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
    [2, 2],
  ],
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ],
];

function createInitialPetals(): FloatingPetal[] {
  const petals: FloatingPetal[] = [];
  for (let i = 0; i < 18; i++) {
    const seed = (i * 137.5) % 100;
    const onLeft = i % 2 === 0;
    const x = onLeft
      ? 0.04 + ((seed * 0.22) % 0.22)
      : 0.74 + ((seed * 0.22) % 0.22);
    petals.push({
      x,
      y: i / 18 + (seed % 11) * 0.008,
      vx: (onLeft ? 1 : -1) * (0.004 + (i % 3) * 0.002),
      vy: 0.015 + (i % 5) * 0.004,
      phase: i * 1.15,
      shape: i % PETAL_SHAPES.length,
      tone: (i % 4) / 3,
    });
  }
  return petals;
}

function createInitialSparkles(): Sparkle[] {
  const sparkles: Sparkle[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * 73.13) % 1;
    const b = (i * 41.77 + 0.17) % 1;
    sparkles.push({
      x: 0.04 + a * 0.92,
      y: 0.04 + b * 0.88,
      phase: i * 0.9,
      speed: 1.4 + (i % 5) * 0.45,
      kind: i % 2 === 0 ? "+" : ".",
    });
  }
  return sparkles;
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0;
}

export default function PixelBouquet() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef(createGridFrame());
  const petalsRef = useRef<FloatingPetal[]>(createInitialPetals());
  const sparklesRef = useRef<Sparkle[]>(createInitialSparkles());

  const animRef = useRef({
    time: 0,
    rotY: 0,
    rotX: 0.05,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    // 3x supersampled micro-glyph mosaic buffer (528x642 for 176x214 fine cells)
    const SUB = 3;
    const bufW = GRID_W * SUB;
    const bufH = GRID_H * SUB;
    const offscreen = document.createElement("canvas");
    offscreen.width = bufW;
    offscreen.height = bufH;
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;
    const imgData = offCtx.createImageData(bufW, bufH);
    const pixels = imgData.data;
    const pixels32 = new Uint32Array(pixels.buffer);

    // Cache viewport dimensions via ResizeObserver to avoid per-frame layout reflows
    let cssW = 390;
    let cssH = 844;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = Math.max(320, Math.floor(rect.width));
      cssH = Math.max(380, Math.floor(rect.height));
      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncSize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncSize) : null;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", syncSize, { passive: true });

    let rafId = 0;
    let lastTs = performance.now();
    let isHidden = document.hidden;

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (!isHidden) {
        lastTs = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const drawFrame = (now: number) => {
      if (isHidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const state = animRef.current;
      state.time += dt;

      const { phase, phaseProgress } = getPhaseInfo(state.time);

      if (!state.isDragging) {
        if (phase === "rotating") {
          const swayTime = state.time - 7.8;
          const swayBlend = Math.min(1, swayTime / 1.4);
          const targetY = Math.sin(swayTime * 0.72) * 0.42 * swayBlend;
          const targetX = 0.06 + Math.sin(swayTime * 0.48) * 0.05 * swayBlend;
          state.rotY += (targetY - state.rotY) * Math.min(1, dt * 3.2);
          state.rotX += (targetX - state.rotX) * Math.min(1, dt * 3.2);
        } else {
          const targetY = Math.sin(state.time * 0.55) * 0.09;
          const targetX = 0.05 + Math.cos(state.time * 0.45) * 0.025;
          state.rotY += (targetY - state.rotY) * Math.min(1, dt * 3.0);
          state.rotX += (targetX - state.rotX) * Math.min(1, dt * 3.0);
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Deep warm espresso background
      const bgGrad = ctx.createRadialGradient(
        cssW * 0.44,
        cssH * 0.36,
        cssW * 0.04,
        cssW * 0.5,
        cssH * 0.48,
        Math.max(cssW, cssH) * 0.72
      );
      bgGrad.addColorStop(0, "#24170d");
      bgGrad.addColorStop(0.45, "#140c06");
      bgGrad.addColorStop(1, "#070402");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // 2. Warm diagonal golden-amber volumetric light shafts from top-left
      ctx.save();
      const beamPulse = 0.90 + Math.sin(state.time * 0.8) * 0.10;
      const beams = [
        { x0: -0.08, w: 0.18, alpha: 0.12 },
        { x0: 0.12, w: 0.22, alpha: 0.085 },
        { x0: 0.36, w: 0.16, alpha: 0.055 },
      ];
      for (const b of beams) {
        const bx = cssW * b.x0;
        const bw = cssW * b.w;
        const g = ctx.createLinearGradient(bx, 0, bx + cssW * 0.54, cssH * 0.9);
        g.addColorStop(0, `rgba(238, 192, 134, ${(b.alpha * beamPulse).toFixed(4)})`);
        g.addColorStop(0.55, `rgba(196, 146, 94, ${(b.alpha * 0.48 * beamPulse).toFixed(4)})`);
        g.addColorStop(1, "rgba(196, 146, 94, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + bw, 0);
        ctx.lineTo(bx + bw + cssW * 0.54, cssH);
        ctx.lineTo(bx + cssW * 0.54, cssH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Fine mosaic cell sizing (leave comfortable bottom space for mobile browser bars + inscription)
      const cellSize = Math.max(2, Math.min((cssW * 0.88) / GRID_W, (cssH * 0.72) / GRID_H));
      const drawW = Math.floor(GRID_W * cellSize);
      const drawH = Math.floor(GRID_H * cellSize);
      const offsetX = Math.floor((cssW - drawW) * 0.5);
      const offsetY = Math.floor((cssH - drawH) * 0.24);
      const petalPx = Math.max(2, Math.round(cellSize * 0.85));

      // 3. Background twinkling sparkles
      const sparkleAlphaGlobal = Math.min(1, state.time / 1.4);
      const sparkles = sparklesRef.current;
      ctx.font = `600 ${Math.max(8, Math.round(cellSize * 2.8))}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i];
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(state.time * sp.speed + sp.phase));
        const sx = Math.floor((sp.x * cssW) / petalPx) * petalPx;
        const sy = Math.floor((sp.y * cssH) / petalPx) * petalPx;
        ctx.fillStyle = `rgba(242, 226, 202, ${(tw * 0.65 * sparkleAlphaGlobal).toFixed(3)})`;
        ctx.fillText(sp.kind, sx, sy);
      }

      // 4. Rasterize 3D bouquet into 176x214 fine Z-buffer
      const frame = frameRef.current;
      renderBouquetToGrid(frame, {
        time: state.time,
        phase,
        phaseProgress,
        rotY: state.rotY,
        rotX: state.rotX,
      });

      // 5. Render each fine cell as a delicate 3x3 woven micro-glyph tile into 528x642 buffer
      pixels32.fill(0);
      for (let gy = 0; gy < GRID_H; gy++) {
        const rowOff = gy * GRID_W;
        const by0 = gy * SUB;
        for (let gx = 0; gx < GRID_W; gx++) {
          const idx = rowOff + gx;
          const mat = frame.mat[idx];
          if (mat === MAT_EMPTY) continue;

          const r = frame.r[idx];
          const g = frame.g[idx];
          const b = frame.b[idx];
          const lum = frame.lum[idx];

          const isPaper = mat === MAT_PAPER;
          const glyphSet = isPaper ? PAPER_GLYPHS : ORGANIC_GLYPHS;
          const gIdx = Math.min(glyphSet.length - 1, Math.floor((lum / 256) * glyphSet.length));
          const pattern = glyphSet[gIdx];
          const modAmt = isPaper ? 20 : 14;

          const bx0 = gx * SUB;
          let pi = 0;
          for (let sy = 0; sy < SUB; sy++) {
            const dstRow = (by0 + sy) * bufW + bx0;
            for (let sx = 0; sx < SUB; sx++) {
              const p4 = (dstRow + sx) * 4;
              const delta = pattern[pi++] * modAmt;
              pixels[p4] = clampByte(r + delta);
              pixels[p4 + 1] = clampByte(g + delta * 0.92);
              pixels[p4 + 2] = clampByte(b + delta * 0.88);
              pixels[p4 + 3] = 255;
            }
          }
        }
      }
      offCtx.putImageData(imgData, 0, 0);

      // Smoothly blit 528x642 fine mosaic buffer onto display canvas
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(offscreen, offsetX, offsetY, drawW, drawH);
      ctx.restore();

      // 6. Floating fine coral-pink petals drifting softly around the bouquet
      const petalFade = Math.min(1, Math.max(0, (state.time - 1.2) / 2.2));
      if (petalFade > 0.01) {
        const petals = petalsRef.current;
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(state.time * 1.1 + p.phase) * 0.006) * dt;
          if (p.y > 1.04) p.y = -0.04;
          if (p.x < 0.02) p.x = 0.02;
          if (p.x > 0.96) p.x = 0.96;

          const basePx = Math.floor((p.x * cssW) / petalPx) * petalPx;
          const basePy = Math.floor((p.y * cssH) / petalPx) * petalPx;
          const shape = PETAL_SHAPES[p.shape];

          for (let k = 0; k < shape.length; k++) {
            const [dx, dy] = shape[k];
            const shade = k % 2 === 0 ? 1 : 0.86;
            const pr = Math.floor((220 + p.tone * 28) * shade);
            const pg = Math.floor((118 + p.tone * 34) * shade);
            const pb = Math.floor((124 + p.tone * 32) * shade);
            ctx.fillStyle = `rgba(${pr},${pg},${pb},${(0.88 * petalFade).toFixed(3)})`;
            ctx.fillRect(basePx + dx * petalPx, basePy + dy * petalPx, petalPx, petalPx);
          }
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", syncSize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    animRef.current.isDragging = true;
    animRef.current.lastPointerX = e.clientX;
    animRef.current.lastPointerY = e.clientY;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!animRef.current.isDragging) return;
    const dx = e.clientX - animRef.current.lastPointerX;
    const dy = e.clientY - animRef.current.lastPointerY;
    animRef.current.lastPointerX = e.clientX;
    animRef.current.lastPointerY = e.clientY;
    animRef.current.rotY += dx * 0.011;
    animRef.current.rotX = Math.max(-0.48, Math.min(0.52, animRef.current.rotX + dy * 0.008));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (animRef.current.isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      animRef.current.isDragging = false;
    }
  };

  return (
    <div className="fixed inset-0 flex w-full flex-col items-center justify-center overflow-hidden bg-[#070402] select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Pixelated inscription below the bouquet (animates once, clear of mobile bottom bars) */}
      <div
        className="pointer-events-none absolute inset-x-0 flex flex-col items-center gap-1.5 px-4 text-center"
        style={{ bottom: "calc(max(10%, 4.5rem) + env(safe-area-inset-bottom, 0px))" }}
      >
        <p className="animate-inscription-title font-[family-name:var(--font-pixel)] text-lg tracking-[0.12em] text-[#f6e4d2] drop-shadow-[0_2px_12px_rgba(228,123,132,0.38)] sm:text-2xl">
          For you, Hiya
        </p>
        <p className="animate-inscription-sub inline-flex items-center gap-2 font-[family-name:var(--font-pixel)] text-xs tracking-[0.22em] text-[#e89aa2]/90 sm:text-sm">
          <span>with love</span>
          <svg
            aria-label="love"
            viewBox="0 0 11 10"
            className="animate-heart-once h-3.5 w-3.5 shrink-0 fill-[#e87a84] drop-shadow-[0_0_8px_rgba(232,122,132,0.6)] sm:h-4 sm:w-4"
            shapeRendering="crispEdges"
          >
            <path d="M2 0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1V0z" />
          </svg>
        </p>
      </div>
    </div>
  );
}
