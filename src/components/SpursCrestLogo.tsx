import React, { useId } from 'react';

export interface SpursCrestLogoProps {
  className?: string;
  sizeClass?: string;
  theme?: 'SPURS_SILVER' | 'FIESTA_CLASSIC';
  animatedSheen?: boolean;
  ariaLabel?: string;
}

function buildStarPolygonPoints(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 7,
  startDeg = -63
): Array<[number, number]> {
  const coords: Array<[number, number]> = [];
  const total = points * 2;
  const startRad = (startDeg * Math.PI) / 180;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = startRad + (i * Math.PI) / points;
    coords.push([
      Number((cx + Math.cos(ang) * r).toFixed(2)),
      Number((cy + Math.sin(ang) * r).toFixed(2)),
    ]);
  }
  return coords;
}

const OUTER_SPUR_PATH =
  'M 61,10 L 75,10 L 75,25 L 61.2,48 L 76.2,48 L 90,25 L 90,18 L 96,10 L 110,10 L 110,25 L 91.4,56 L 86.5,63 L 57.5,63 L 46.5,85 L 37,85 L 48,63 L 41.5,63 L 37,55 L 55,25 L 55,18 Z';

const INNER_SILVER_PATH =
  'M 61.5,26 L 68.5,26 L 52.9,52 L 80.9,52 L 96.5,26 L 103.5,26 L 84.6,57.5 L 58.2,57.5 L 44.5,85 L 39.8,84 L 52.8,57.5 L 42.6,57.5 Z';

const OUTER_STAR_POINTS = buildStarPolygonPoints(38.8, 91, 22.8, 8.8, 7, -64.3);
const INNER_STAR_POINTS = buildStarPolygonPoints(38.8, 91, 13.4, 5.0, 7, -64.3);

const toSvgPoints = (pts: Array<[number, number]>) =>
  pts.map(([x, y]) => `${x},${y}`).join(' ');

export function SpursCrestLogo({
  className = '',
  sizeClass = 'w-11 h-11',
  theme = 'SPURS_SILVER',
  animatedSheen = false,
  ariaLabel = 'San Antonio Spurs 3-Stripe Fiesta Crest',
}: SpursCrestLogoProps) {
  const uid = useId().replace(/:/g, '');
  const rimGradId = `sp-rim-${uid}`;
  const obsidianGradId = `sp-obs-${uid}`;
  const silverGradId = `sp-slv-${uid}`;
  const facetLightId = `sp-fl-${uid}`;
  const facetDarkId = `sp-fd-${uid}`;
  const sweepGradId = `sp-swp-${uid}`;
  const maskId = `sp-msk-${uid}`;
  const tealGradId = `sp-teal-${uid}`;
  const pinkGradId = `sp-pink-${uid}`;
  const goldGradId = `sp-gold-${uid}`;

  const isFiesta = theme === 'FIESTA_CLASSIC';

  return (
    <svg
      viewBox="-12 -2 146 130"
      className={`${sizeClass} ${className} overflow-visible select-none flex-shrink-0 drop-shadow-[0_10px_22px_rgba(0,0,0,0.9)]`}
      aria-label={ariaLabel}
    >
      <defs>
        {/* Fiesta Tri-Color 3-Stripe Gradients (Exact Sequence from Spurs Court Crest) */}
        <linearGradient id={tealGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00A19A" />
          <stop offset="50%" stopColor="#00C4BA" />
          <stop offset="100%" stopColor="#00B2A9" />
        </linearGradient>
        <linearGradient id={pinkGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#E11D64" />
          <stop offset="50%" stopColor="#F43F7A" />
          <stop offset="100%" stopColor="#EF426F" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#FFCD00" />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>

        {/* Crisp White-to-Platinum Chrome Outer Rim */}
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#F1F5F9" />
          <stop offset="70%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>

        {/* Sculpted Deep Obsidian 3D Spur Body */}
        <linearGradient id={obsidianGradId} x1="12%" y1="6%" x2="88%" y2="94%">
          <stop offset="0%" stopColor="#323844" />
          <stop offset="28%" stopColor="#12151C" />
          <stop offset="70%" stopColor="#07080B" />
          <stop offset="100%" stopColor="#1B202A" />
        </linearGradient>

        {/* Brushed Metallic Silver Inner Y/U Band & Star */}
        <linearGradient id={silverGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#E2E8F0" />
          <stop offset="65%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>

        {/* Faceted 3D Prong Tip Bevels */}
        <linearGradient id={facetLightId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={facetDarkId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        {/* Golden-Apple Style Diagonal Specular Sweep Gradient */}
        <linearGradient id={sweepGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="32%" stopColor={isFiesta ? '#5EEAD4' : '#E2E8F0'} stopOpacity="0.28" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="68%" stopColor={isFiesta ? '#FFCD00' : '#E2E8F0'} stopOpacity="0.24" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Silhouette Mask for Clipped Specular Sweep Across 3 Stripes + Spur */}
        <mask id={maskId}>
          <rect x="-20" y="-10" width="160" height="150" fill="#000000" />
          <g transform="rotate(-15 62 63)">
            <rect x="-4" y="45" width="132" height="36" fill="#FFFFFF" />
          </g>
          <path d={OUTER_SPUR_PATH} fill="#FFFFFF" />
          <polygon points={toSvgPoints(OUTER_STAR_POINTS)} fill="#FFFFFF" />
        </mask>
      </defs>

      {/* 0. Signature 3-Stripe Diagonal Fiesta Ribbon Directly Behind the Spurs Logo */}
      <g transform="rotate(-15 62 63)">
        {/* Subtle Drop Shadow Behind 3-Stripe Ribbon */}
        <rect x="-2" y="47.5" width="132" height="36" fill="#000000" fillOpacity="0.55" />
        {/* Top Stripe: Fiesta Teal */}
        <rect x="-4" y="45" width="132" height="12" fill={`url(#${tealGradId})`} />
        {/* Middle Stripe: Fiesta Pink */}
        <rect x="-4" y="57" width="132" height="12" fill={`url(#${pinkGradId})`} />
        {/* Bottom Stripe: Fiesta Gold */}
        <rect x="-4" y="69" width="132" height="12" fill={`url(#${goldGradId})`} />
        {/* Top Bevel Specular Edge Highlight */}
        <rect x="-4" y="45" width="132" height="1.2" fill="#FFFFFF" fillOpacity="0.38" />
      </g>

      {/* 1. Ambient Soft 3D Drop Shadow Silhouette (Separates U-Spur Over 3 Fiesta Stripes) */}
      <g transform="translate(2.5, 4.2)" opacity="0.78">
        <path
          d={OUTER_SPUR_PATH}
          fill="#000000"
          stroke="#000000"
          strokeWidth="5"
          strokeLinejoin="miter"
        />
        <polygon
          points={toSvgPoints(OUTER_STAR_POINTS)}
          fill="#000000"
          stroke="#000000"
          strokeWidth="4.6"
          strokeLinejoin="miter"
        />
      </g>

      {/* 2. Unified White / Platinum Chrome 3D Outer Outline Rim */}
      <g>
        <path
          d={OUTER_SPUR_PATH}
          fill={`url(#${rimGradId})`}
          stroke={`url(#${rimGradId})`}
          strokeWidth="5.2"
          strokeLinejoin="miter"
          strokeMiterlimit="6"
        />
        <polygon
          points={toSvgPoints(OUTER_STAR_POINTS)}
          fill={`url(#${rimGradId})`}
          stroke={`url(#${rimGradId})`}
          strokeWidth="4.6"
          strokeLinejoin="miter"
          strokeMiterlimit="6"
        />
      </g>

      {/* 3. Sculpted Deep Obsidian 3D Spur Body & 7-Point Star */}
      <g>
        <path d={OUTER_SPUR_PATH} fill={`url(#${obsidianGradId})`} />
        <polygon points={toSvgPoints(OUTER_STAR_POINTS)} fill={`url(#${obsidianGradId})`} />
      </g>

      {/* 4. Subtle Dark Inner Bevel Edge Highlights for Sculpted 3D Depth */}
      <path
        d="M 61.5,11.6 L 73.6,11.6 L 73.6,24.8 L 59.5,48.8 L 77.2,48.8 L 91.4,24.8 L 91.4,18.2 L 96.5,11.6 L 108.6,11.6 L 108.6,24.8 L 90.2,55.5 L 85.8,61.6 L 56.5,61.6 L 45.5,84"
        fill="none"
        stroke="#94A3B8"
        strokeOpacity="0.28"
        strokeWidth="1.05"
      />

      {/* 5. Faceted 3D Vertical Beveled Prong Tip Caps */}
      <g>
        <polygon points="62,12.2 65,12.2 65,18.6 57.2,18.6" fill={`url(#${facetLightId})`} />
        <polygon points="65,12.2 72.8,12.2 72.8,18.6 65,18.6" fill={`url(#${facetDarkId})`} />
        <polygon points="57.2,19.6 65,19.6 65,23.8 57.2,23.8" fill="#CBD5E1" />
        <polygon points="65,19.6 72.8,19.6 72.8,23.8 65,23.8" fill="#0F172A" />
        <line x1="65" y1="12.2" x2="65" y2="23.8" stroke="#07080B" strokeWidth="1.3" />
        <line x1="56.8" y1="19.1" x2="73.2" y2="19.1" stroke="#07080B" strokeWidth="1.3" />
      </g>

      <g>
        <polygon points="97,12.2 100,12.2 100,18.6 92.2,18.6" fill={`url(#${facetLightId})`} />
        <polygon points="100,12.2 107.8,12.2 107.8,18.6 100,18.6" fill={`url(#${facetDarkId})`} />
        <polygon points="92.2,19.6 100,19.6 100,23.8 92.2,23.8" fill="#CBD5E1" />
        <polygon points="100,19.6 107.8,19.6 107.8,23.8 100,23.8" fill="#0F172A" />
        <line x1="100" y1="12.2" x2="100" y2="23.8" stroke="#07080B" strokeWidth="1.3" />
        <line x1="91.8" y1="19.1" x2="108.2" y2="19.1" stroke="#07080B" strokeWidth="1.3" />
      </g>

      {/* 6. Brushed Metallic Silver Inner Y/U Ribbon + Inner 7-Point Star */}
      <path d={INNER_SILVER_PATH} fill={`url(#${silverGradId})`} />
      <polygon points={toSvgPoints(INNER_STAR_POINTS)} fill={`url(#${silverGradId})`} />

      {/* Crisp Highlight Ridge Along Inner Silver Channel */}
      <path
        d="M 65,26.8 L 48.2,54.8 L 82.8,54.8 L 100,26.8"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.62"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="miter"
      />
      <path
        d="M 55.5,56.5 L 41.8,84.2"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* 7. Obsidian Center Pivot Hub Inside 7-Point Star Rowel */}
      <circle cx="38.8" cy="91" r="3.2" fill="#07080B" />
      <circle cx="38.1" cy="90.3" r="1.0" fill="#64748B" fillOpacity="0.45" />

      {/* 8. Animated Golden-Apple Diagonal Light Sweep Clipped to Crest Silhouette */}
      {animatedSheen && (
        <g mask={`url(#${maskId})`} className="pointer-events-none">
          <g className="animate-gold-sweep">
            <rect
              x="-24"
              y="-30"
              width="44"
              height="190"
              fill={`url(#${sweepGradId})`}
            />
          </g>
        </g>
      )}

      {/* 9. Specular 4-Point Star Glint on Top-Left Bevel Shoulder */}
      <path
        d="M 58,12 L 59.3,16.2 L 63.5,17.5 L 59.3,18.8 L 58,23 L 56.7,18.8 L 52.5,17.5 L 56.7,16.2 Z"
        fill="#FFFFFF"
        fillOpacity={animatedSheen ? '0.96' : '0.88'}
        className={animatedSheen ? 'animate-star-glint origin-[58px_17.5px]' : ''}
      />
    </svg>
  );
}
