import React from 'react';

interface MelodyLogoProps {
  size?: number;
  className?: string;
}

export const MelodyLogo: React.FC<MelodyLogoProps> = ({ size = 38, className = '' }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full bg-[#0B0D2B] ring-1 ring-white/[0.14] shadow-[0_6px_20px_rgba(0,0,0,0.45)] flex items-center justify-center flex-shrink-0 overflow-hidden ${className}`}
      aria-label="Melody"
    >
      <img
        src="/Melody-Logo-192.png"
        alt="Melody"
        width={size}
        height={size}
        decoding="async"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.src.includes('Melody-Logo-512.png')) {
            img.src = '/Melody-Logo-512.png';
          }
        }}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
