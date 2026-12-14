import React from 'react';
import fiestaSeating3dImg from '../assets/images/fiesta_seating_3d_1797135395590.jpg';
import silverSeating3dImg from '../assets/images/silver_seating_3d_1797162547438.jpg';

export { fiestaSeating3dImg, silverSeating3dImg };

export function FiestaWelcomeCheckInBackdrop({
  imageSrc,
  variant = 'FIESTA',
  children,
  onClick,
  className = '',
  innerClassName = '',
}: {
  imageSrc?: string;
  variant?: 'FIESTA' | 'SILVER_BLACK';
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  innerClassName?: string;
}) {
  const isSilverBlack = variant === 'SILVER_BLACK';
  const resolvedImageSrc = imageSrc || (isSilverBlack ? silverSeating3dImg : fiestaSeating3dImg);

  return (
    <div
      onClick={onClick}
      style={{
        backgroundImage: isSilverBlack
          ? `linear-gradient(to bottom, rgba(5, 7, 10, 0.24), rgba(8, 11, 16, 0.42) 45%, rgba(3, 4, 6, 0.80) 100%), url('${resolvedImageSrc}')`
          : `linear-gradient(to bottom, rgba(4, 15, 18, 0.28), rgba(4, 15, 18, 0.42) 45%, rgba(4, 7, 11, 0.78) 100%), url('${resolvedImageSrc}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      className={`relative min-h-screen text-white overflow-hidden select-none ${className}`}
    >
      {/* Animated Arena Catwalk Spotlights & Stadium Light-Wash Layers */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Breathing Seating-Tier Light Wash */}
        <div
          className={`animate-arena-glow-breath absolute inset-0 mix-blend-screen ${
            isSilverBlack
              ? 'bg-[radial-gradient(circle_at_24%_20%,rgba(226,232,240,0.34),transparent_44%),radial-gradient(circle_at_54%_22%,rgba(255,255,255,0.30),transparent_42%),radial-gradient(circle_at_84%_18%,rgba(196,206,212,0.32),transparent_45%)]'
              : 'bg-[radial-gradient(circle_at_24%_20%,rgba(0,178,169,0.42),transparent_44%),radial-gradient(circle_at_54%_22%,rgba(239,66,111,0.38),transparent_42%),radial-gradient(circle_at_84%_18%,rgba(255,205,0,0.34),transparent_45%)]'
          }`}
        />

        {/* Left Overhead Truss Spotlight Cone */}
        <div
          className="animate-arena-beam-left absolute -top-12 left-[14%] w-40 h-[62vh] origin-top mix-blend-screen blur-xl"
          style={{
            background: isSilverBlack
              ? 'linear-gradient(to bottom, rgba(255,255,255,0.52) 0%, rgba(196,206,212,0.30) 38%, rgba(196,206,212,0) 100%)'
              : 'linear-gradient(to bottom, rgba(180,255,250,0.55) 0%, rgba(0,178,169,0.32) 38%, rgba(0,178,169,0) 100%)',
            clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
          }}
        />

        {/* Center-Left Spotlight Cone */}
        <div
          className="animate-arena-beam-center absolute -top-10 left-[38%] w-44 h-[60vh] origin-top mix-blend-screen blur-xl"
          style={{
            background: isSilverBlack
              ? 'linear-gradient(to bottom, rgba(241,245,249,0.48) 0%, rgba(148,163,184,0.28) 40%, rgba(148,163,184,0) 100%)'
              : 'linear-gradient(to bottom, rgba(255,195,215,0.5) 0%, rgba(239,66,111,0.3) 40%, rgba(239,66,111,0) 100%)',
            clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
          }}
        />

        {/* Right Overhead Truss Spotlight Cone */}
        <div
          className="animate-arena-beam-right absolute -top-12 right-[12%] w-44 h-[64vh] origin-top mix-blend-screen blur-xl"
          style={{
            background: isSilverBlack
              ? 'linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(203,213,225,0.26) 40%, rgba(203,213,225,0) 100%)'
              : 'linear-gradient(to bottom, rgba(255,244,180,0.52) 0%, rgba(255,205,0,0.28) 40%, rgba(255,205,0,0) 100%)',
            clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
          }}
        />
      </div>

      {/* Foreground Welcome / Check-In / Floating Mini-Cards */}
      <div className={`relative z-10 min-h-screen flex flex-col justify-between ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
}
