import React, { useEffect, useRef, useState } from 'react';
import { SpursCrestLogo } from './SpursCrestLogo';

export interface SpursTransitionSplashProps {
  visible: boolean;
  theme: 'SPURS_SILVER' | 'FIESTA_CLASSIC';
  destinationLabel: string;
  durationMs?: number;
  onSwapContent: () => void;
  onComplete: () => void;
}

export function SpursTransitionSplash({
  visible,
  theme,
  destinationLabel,
  durationMs = 4500,
  onSwapContent,
  onComplete,
}: SpursTransitionSplashProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onSwapRef = useRef(onSwapContent);
  const onCompleteRef = useRef(onComplete);
  onSwapRef.current = onSwapContent;
  onCompleteRef.current = onComplete;

  const [phase, setPhase] = useState<'ENTER' | 'HOLD' | 'EXIT'>('ENTER');
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    if (!visible) return;
    setPhase('ENTER');
    setProgressPct(0);

    const enterTimer = window.setTimeout(() => setPhase('HOLD'), 90);
    const swapTimer = window.setTimeout(() => onSwapRef.current(), Math.max(400, durationMs - 650));
    const exitTimer = window.setTimeout(() => setPhase('EXIT'), Math.max(500, durationMs - 550));
    const doneTimer = window.setTimeout(() => onCompleteRef.current(), durationMs);

    const startedAt = performance.now();
    let pRaf = 0;
    const updateProgress = (now: number) => {
      const pct = Math.min(100, ((now - startedAt) / durationMs) * 100);
      setProgressPct(pct);
      if (pct < 100) {
        pRaf = requestAnimationFrame(updateProgress);
      }
    };
    pRaf = requestAnimationFrame(updateProgress);

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(swapTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      cancelAnimationFrame(pRaf);
    };
  }, [visible, durationMs, destinationLabel]);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isFiesta = theme === 'FIESTA_CLASSIC';

    const makeRadialSprite = (stops: Array<[number, string]>, size = 128) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const sCtx = c.getContext('2d')!;
      const half = size / 2;
      const g = sCtx.createRadialGradient(half, half, 0, half, half, half);
      stops.forEach(([o, col]) => g.addColorStop(o, col));
      sCtx.fillStyle = g;
      sCtx.fillRect(0, 0, size, size);
      return c;
    };

    const makeStarSprite = (coreColor: string, glowColor: string, size = 96) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const sCtx = c.getContext('2d')!;
      const half = size / 2;

      const glow = sCtx.createRadialGradient(half, half, 0, half, half, half);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      glow.addColorStop(0.24, glowColor);
      glow.addColorStop(0.58, 'rgba(196, 206, 212, 0.14)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = glow;
      sCtx.fillRect(0, 0, size, size);

      sCtx.fillStyle = coreColor;
      sCtx.beginPath();
      sCtx.moveTo(half, half - half * 0.88);
      sCtx.quadraticCurveTo(half + 2.6, half - 2.6, half + half * 0.88, half);
      sCtx.quadraticCurveTo(half + 2.6, half + 2.6, half, half + half * 0.88);
      sCtx.quadraticCurveTo(half - 2.6, half + 2.6, half - half * 0.88, half);
      sCtx.quadraticCurveTo(half - 2.6, half - 2.6, half, half - half * 0.88);
      sCtx.closePath();
      sCtx.fill();
      return c;
    };

    const makeSmokePuffSprite = (innerColor: string, outerColor: string, size = 160) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const sCtx = c.getContext('2d')!;
      const blobs = [
        { x: 0.5, y: 0.5, r: 0.46, a: 0.24 },
        { x: 0.37, y: 0.43, r: 0.34, a: 0.18 },
        { x: 0.63, y: 0.56, r: 0.35, a: 0.18 },
        { x: 0.48, y: 0.63, r: 0.29, a: 0.15 },
      ];
      blobs.forEach((b) => {
        const gx = b.x * size;
        const gy = b.y * size;
        const gr = b.r * size;
        const g = sCtx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        g.addColorStop(0, innerColor.replace('{A}', String(b.a)));
        g.addColorStop(0.45, outerColor.replace('{A}', String(b.a * 0.55)));
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sCtx.fillStyle = g;
        sCtx.fillRect(0, 0, size, size);
      });
      return c;
    };

    const bokehSilver = makeRadialSprite(
      [
        [0, 'rgba(255, 255, 255, 1)'],
        [0.24, 'rgba(226, 232, 240, 0.9)'],
        [0.6, 'rgba(148, 163, 184, 0.28)'],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      64
    );
    const bokehTeal = makeRadialSprite(
      [
        [0, 'rgba(255, 255, 255, 0.95)'],
        [0.28, 'rgba(0, 178, 169, 0.82)'],
        [0.64, 'rgba(0, 178, 169, 0.22)'],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      64
    );
    const bokehPink = makeRadialSprite(
      [
        [0, 'rgba(255, 255, 255, 0.95)'],
        [0.28, 'rgba(239, 66, 111, 0.82)'],
        [0.64, 'rgba(239, 66, 111, 0.22)'],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      64
    );
    const bokehGold = makeRadialSprite(
      [
        [0, 'rgba(255, 255, 255, 0.95)'],
        [0.28, 'rgba(255, 205, 0, 0.82)'],
        [0.64, 'rgba(255, 205, 0, 0.22)'],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
      64
    );

    const starSilver = makeStarSprite('#FFFFFF', 'rgba(196, 206, 212, 0.62)', 96);
    const starTeal = makeStarSprite('#F0FDFA', 'rgba(0, 178, 169, 0.58)', 96);
    const starPink = makeStarSprite('#FFF1F2', 'rgba(239, 66, 111, 0.58)', 96);
    const starGold = makeStarSprite('#FEF9C3', 'rgba(255, 205, 0, 0.56)', 96);

    const smokeSilver = makeSmokePuffSprite('rgba(226, 232, 240, {A})', 'rgba(148, 163, 184, {A})', 160);
    const smokeTeal = makeSmokePuffSprite('rgba(0, 178, 169, {A})', 'rgba(196, 206, 212, {A})', 160);
    const smokePink = makeSmokePuffSprite('rgba(239, 66, 111, {A})', 'rgba(196, 206, 212, {A})', 160);
    const smokeGold = makeSmokePuffSprite('rgba(255, 205, 0, {A})', 'rgba(226, 232, 240, {A})', 160);

    const particles = Array.from({ length: 96 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -0.35 - Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.2,
      swayAmp: 0.2 + Math.random() * 0.35,
      size: i % 2 === 0 ? 5 + Math.random() * 12 : 8 + Math.random() * 15,
      phase: Math.random() * Math.PI * 2,
      speed: 1.8 + Math.random() * 2.4,
      isStar: i % 2 === 1,
      accentIdx: i % 10,
      baseAlpha: 0.38 + Math.random() * 0.55,
    }));

    const edgeBillows = Array.from({ length: 26 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      xFrac: 0.04 + Math.random() * 0.1,
      y: Math.random() * height,
      vy: -0.65 - Math.random() * 0.55,
      size: 95 + Math.random() * 125,
      phase: Math.random() * Math.PI * 2,
      swayFreq: 0.008 + Math.random() * 0.006,
      alpha: 0.26 + Math.random() * 0.24,
      tint: isFiesta
        ? i % 3 === 0
          ? smokeTeal
          : i % 3 === 1
          ? smokePink
          : smokeGold
        : i % 5 === 0
        ? smokeTeal
        : i % 5 === 3
        ? smokePink
        : smokeSilver,
    }));

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const elapsedSec = prefersReducedMotion ? 1.4 : (now - startTime) / 1000;
      const minDim = Math.min(width, height);
      const cx = width * 0.5;
      const cy = height * 0.45;

      // 1. Symmetrical Multi-Strand Curling Smoke Tendrils (Left & Right Edges)
      const drawSmokeStrand = (
        baseX: number,
        dir: number,
        phaseOffset: number,
        amp: number,
        outerW: number,
        innerW: number,
        alphaScale: number,
        outerRgb: string,
        midRgb: string
      ) => {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        const step = 16;
        for (let y = height + 20; y >= -20; y -= step) {
          const wave1 = Math.sin(y * 0.009 - elapsedSec * 1.75 + phaseOffset) * amp * dir;
          const wave2 = Math.cos(y * 0.017 - elapsedSec * 2.4 + phaseOffset * 1.3) * (amp * 0.44) * dir;
          const centerPull = Math.exp(-Math.pow((y - cy) / (height * 0.34), 2)) * (amp * 0.72) * dir;
          const px = baseX + wave1 + wave2 + centerPull;
          if (y === height + 20) ctx.moveTo(px, y);
          else ctx.lineTo(px, y);
        }

        ctx.strokeStyle = `rgba(${outerRgb}, ${0.16 * alphaScale})`;
        ctx.lineWidth = outerW;
        ctx.stroke();

        ctx.strokeStyle = `rgba(${midRgb}, ${0.2 * alphaScale})`;
        ctx.lineWidth = outerW * 0.46;
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${0.26 * alphaScale})`;
        ctx.lineWidth = innerW;
        ctx.stroke();
        ctx.restore();
      };

      const edgeOffset = Math.max(26, width * 0.075);
      if (isFiesta) {
        drawSmokeStrand(edgeOffset * 0.72, 1, 0.0, 24, 28, 3.4, 1.05, '0, 178, 169', '196, 206, 212');
        drawSmokeStrand(edgeOffset * 1.15, 1, 1.8, 30, 18, 2.2, 0.9, '255, 205, 0', '226, 232, 240');
        drawSmokeStrand(edgeOffset * 0.45, 1, 3.4, 16, 14, 1.8, 0.8, '196, 206, 212', '248, 250, 252');

        drawSmokeStrand(width - edgeOffset * 0.72, -1, 0.7, 24, 28, 3.4, 1.05, '239, 66, 111', '196, 206, 212');
        drawSmokeStrand(width - edgeOffset * 1.15, -1, 2.5, 30, 18, 2.2, 0.9, '0, 178, 169', '226, 232, 240');
        drawSmokeStrand(width - edgeOffset * 0.45, -1, 4.1, 16, 14, 1.8, 0.8, '196, 206, 212', '248, 250, 252');
      } else {
        drawSmokeStrand(edgeOffset * 0.72, 1, 0.0, 24, 28, 3.4, 1.05, '196, 206, 212', '226, 232, 240');
        drawSmokeStrand(edgeOffset * 1.15, 1, 1.8, 30, 18, 2.2, 0.85, '0, 178, 169', '226, 232, 240');
        drawSmokeStrand(edgeOffset * 0.45, 1, 3.4, 16, 14, 1.8, 0.8, '203, 213, 225', '255, 255, 255');

        drawSmokeStrand(width - edgeOffset * 0.72, -1, 0.7, 24, 28, 3.4, 1.05, '196, 206, 212', '226, 232, 240');
        drawSmokeStrand(width - edgeOffset * 1.15, -1, 2.5, 30, 18, 2.2, 0.85, '239, 66, 111', '226, 232, 240');
        drawSmokeStrand(width - edgeOffset * 0.45, -1, 4.1, 16, 14, 1.8, 0.8, '203, 213, 225', '255, 255, 255');
      }

      // Rising volumetric edge smoke puffs
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      edgeBillows.forEach((b) => {
        if (!prefersReducedMotion) {
          b.y += b.vy;
          if (b.y < -b.size) b.y = height + b.size * 0.6;
        }
        const bx = b.side < 0 ? width * b.xFrac : width * (1 - b.xFrac);
        const sway = Math.sin(b.y * b.swayFreq - elapsedSec * 1.25 + b.phase) * 22 * -b.side;
        const vertFade = Math.sin(Math.max(0, Math.min(1, b.y / height)) * Math.PI);
        ctx.globalAlpha = b.alpha * vertFade;
        ctx.drawImage(b.tint, bx + sway - b.size / 2, b.y - b.size / 2, b.size, b.size);
      });
      ctx.restore();

      // 2. Dual Expanding Luminous Energy Halo Rings + Swirling Smoke Ring Clouds
      const cycleDuration = 2.2;
      const cycle = (elapsedSec % cycleDuration) / cycleDuration;
      if (cycle > 0.04 && cycle < 0.88) {
        const ringP = (cycle - 0.04) / 0.84;
        const easeOut = 1 - Math.pow(1 - ringP, 2.2);
        const ringRadius = minDim * (0.16 + easeOut * 0.34);
        const ringAlpha = Math.sin(ringP * Math.PI);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const PUFFS = 18;
        for (let i = 0; i < PUFFS; i++) {
          const ang = (i / PUFFS) * Math.PI * 2 + ringP * 0.65;
          const wobble = Math.sin(ang * 3 + elapsedSec * 2.8) * 11;
          const px = cx + Math.cos(ang) * (ringRadius + wobble);
          const py = cy + Math.sin(ang) * (ringRadius + wobble);
          const puffSize = minDim * (0.24 + ringP * 0.16);
          ctx.globalAlpha = ringAlpha * 0.45;
          const sprite = isFiesta
            ? i % 3 === 0
              ? smokeTeal
              : i % 3 === 1
              ? smokePink
              : smokeGold
            : i % 4 === 1
            ? smokeTeal
            : i % 4 === 3
            ? smokePink
            : smokeSilver;
          ctx.drawImage(sprite, px - puffSize / 2, py - puffSize / 2, puffSize, puffSize);
        }
        ctx.restore();
      }

      // 3. Diagonal Luminous Beam Sweep Across the Spurs Logo
      if (cycle > 0.12 && cycle < 0.72) {
        const sweepP = (cycle - 0.12) / 0.6;
        const sweepAlpha = Math.sin(sweepP * Math.PI) * 0.92;
        const sweepTravel = (sweepP - 0.5) * minDim * 0.76;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.arc(cx, cy, minDim * 0.34, 0, Math.PI * 2);
        ctx.clip();

        ctx.translate(cx + sweepTravel * 0.72, cy - sweepTravel * 0.52);
        ctx.rotate(-0.66);
        const beamW = minDim * 0.14;
        const beamH = minDim * 0.85;
        const beamGrad = ctx.createLinearGradient(-beamW, 0, beamW, 0);
        beamGrad.addColorStop(0, 'rgba(196, 206, 212, 0)');
        beamGrad.addColorStop(0.28, isFiesta ? `rgba(0, 178, 169, ${0.36 * sweepAlpha})` : `rgba(226, 232, 240, ${0.36 * sweepAlpha})`);
        beamGrad.addColorStop(0.5, `rgba(255, 255, 255, ${0.78 * sweepAlpha})`);
        beamGrad.addColorStop(0.72, isFiesta ? `rgba(255, 205, 0, ${0.36 * sweepAlpha})` : `rgba(226, 232, 240, ${0.36 * sweepAlpha})`);
        beamGrad.addColorStop(1, 'rgba(196, 206, 212, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-beamW, -beamH / 2, beamW * 2, beamH);
        ctx.restore();
      }

      // 4. Crisp 4-Point Specular Star Glints Framing the Spurs Crest
      const flare1 = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(elapsedSec * 2.2)), 2);
      const flare2 = 0.22 + 0.78 * Math.pow(Math.max(0, Math.sin(elapsedSec * 2.2 + 1.8)), 2);
      const f1Size = minDim * (0.14 + flare1 * 0.09);
      const f2Size = minDim * (0.11 + flare2 * 0.08);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = flare1 * 0.94;
      ctx.drawImage(
        isFiesta ? starTeal : starSilver,
        cx - minDim * 0.16 - f1Size / 2,
        cy - minDim * 0.15 - f1Size / 2,
        f1Size,
        f1Size
      );
      ctx.globalAlpha = flare2 * 0.9;
      ctx.drawImage(
        isFiesta ? starGold : starSilver,
        cx + minDim * 0.08 - f2Size / 2,
        cy - minDim * 0.21 - f2Size / 2,
        f2Size,
        f2Size
      );
      ctx.restore();

      // 5. Rising Spurs Bokeh & Star Dust Field
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach((p) => {
        if (!prefersReducedMotion) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(elapsedSec * 1.4 + p.phase) * p.swayAmp;
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }
        const twinkle = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * p.speed + p.phase), 2);
        const drawSize = p.size * (0.78 + twinkle * 0.42);
        ctx.globalAlpha = p.baseAlpha * twinkle;

        let sprite = p.isStar ? starSilver : bokehSilver;
        if (isFiesta) {
          if (p.accentIdx % 3 === 0) sprite = p.isStar ? starTeal : bokehTeal;
          else if (p.accentIdx % 3 === 1) sprite = p.isStar ? starPink : bokehPink;
          else sprite = p.isStar ? starGold : bokehGold;
        } else {
          if (p.accentIdx === 1) sprite = p.isStar ? starTeal : bokehTeal;
          else if (p.accentIdx === 4) sprite = p.isStar ? starPink : bokehPink;
          else if (p.accentIdx === 7 && !p.isStar) sprite = bokehGold;
        }

        ctx.drawImage(sprite, p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize);
      });
      ctx.restore();

      animId = requestAnimationFrame(drawFrame);
    };

    animId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [visible, theme]);

  if (!visible) return null;

  const isFiesta = theme === 'FIESTA_CLASSIC';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Transitioning to ${destinationLabel}`}
      className={`fixed inset-0 z-[75] flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-500 ${
        phase === 'EXIT' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } ${
        isFiesta
          ? 'bg-[radial-gradient(circle_at_50%_46%,#0F2C31_0%,#071317_44%,#030608_78%,#000000_100%)]'
          : 'bg-[radial-gradient(circle_at_50%_46%,#1E242E_0%,#0B0D12_44%,#040507_78%,#000000_100%)]'
      }`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-[1]" />

      {/* Centerpiece Sculpted Spurs Crest + Choreography Motion */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center px-6 text-center transition-all ease-out ${
          phase === 'ENTER'
            ? 'scale-90 opacity-0 duration-300'
            : phase === 'HOLD'
            ? 'scale-100 opacity-100 duration-700'
            : 'scale-110 opacity-0 duration-500'
        }`}
      >
        <div className="relative flex items-center justify-center mb-6">
          {/* Ambient Back-Halo Behind Transparent 3D Spurs Crest */}
          <div
            className={`absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full blur-2xl ${
              isFiesta
                ? 'bg-[radial-gradient(circle,rgba(0,178,169,0.34)_0%,rgba(239,66,111,0.22)_45%,transparent_72%)]'
                : 'bg-[radial-gradient(circle,rgba(226,232,240,0.3)_0%,rgba(196,206,212,0.16)_48%,transparent_72%)]'
            }`}
          />

          {/* 3D Fiesta 3-Stripe & U-Spur Crest Centerpiece */}
          <div className="relative flex items-center justify-center animate-golden-float drop-shadow-[0_24px_45px_rgba(0,0,0,0.95)]">
            <SpursCrestLogo
              sizeClass="w-52 h-52 sm:w-64 sm:h-60"
              theme={theme}
              animatedSheen={true}
              ariaLabel="San Antonio Spurs 3-Stripe Fiesta Crest"
            />
          </div>
        </div>

        <span className="text-[11px] font-black tracking-[0.34em] text-[#E2E8F0] uppercase">
          San Antonio Spurs &middot; Frost Bank Center
        </span>

        {/* Spurs Fiesta Tri-Color Horizon Rule */}
        <div className="flex items-center justify-center gap-2 my-3">
          <span className="h-[2.5px] w-9 bg-[#00B2A9]" />
          <span className="h-[2.5px] w-9 bg-[#EF426F]" />
          <span className="h-[2.5px] w-9 bg-[#FFCD00]" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          {destinationLabel}
        </h2>

        {/* Hairline 4.5s Transition Progress Indicator */}
        <div className="mt-5 w-48 h-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full transition-[width] duration-75 ${
              isFiesta
                ? 'bg-gradient-to-r from-[#00B2A9] via-[#FFCD00] to-[#EF426F]'
                : 'bg-gradient-to-r from-[#94A3B8] via-[#FFFFFF] to-[#FFCD00]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
