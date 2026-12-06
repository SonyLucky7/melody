import React from 'react';

interface MelodyLogoProps {
  size?: number;
  className?: string;
}

export const MelodyLogo: React.FC<MelodyLogoProps> = ({ size = 38, className = '' }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full bg-[#14141B] ring-1 ring-white/[0.12] shadow-[0_6px_20px_rgba(0,0,0,0.45)] flex items-center justify-center flex-shrink-0 overflow-hidden ${className}`}
      aria-label="Melody"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 32% 28%, rgba(212,244,88,0.18) 0%, rgba(11,11,15,0) 68%)',
        }}
      />
      <svg
        width={Math.round(size * 0.66)}
        height={Math.round(size * 0.66)}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10"
      >
        <defs>
          <linearGradient id="melodyLimeGrad" x1="8" y1="54" x2="58" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4F458" />
            <stop offset="65%" stopColor="#E9FA9E" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>
        {/* Tilted Note Head */}
        <ellipse
          cx="20.5"
          cy="43.5"
          rx="8.2"
          ry="6.2"
          transform="rotate(-22 20.5 43.5)"
          fill="url(#melodyLimeGrad)"
        />
        {/* Stem */}
        <rect x="25.2" y="13" width="3.8" height="29.5" rx="1.9" fill="url(#melodyLimeGrad)" />
        {/* Flowing Flag */}
        <path
          d="M27.2 13.5C34 17.2 41.5 23.6 37.2 35.2C36.9 27.6 32.5 23.5 27.2 21.2V13.5Z"
          fill="url(#melodyLimeGrad)"
        />
        {/* Acoustic Sound Waves */}
        <path
          d="M41.5 21.8C45.6 26.8 45.6 36.2 41.5 41.2"
          stroke="url(#melodyLimeGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M47.6 16.8C53.6 24.2 53.6 38.8 47.6 46.2"
          stroke="url(#melodyLimeGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M53.8 12.2C61.2 21.8 61.2 41.2 53.8 50.8"
          stroke="url(#melodyLimeGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />
      </svg>
    </div>
  );
};
