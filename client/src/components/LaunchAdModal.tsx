import React, { useState, useEffect } from 'react';
import { X, Play, ShieldCheck, Music2 } from 'lucide-react';

interface LaunchAdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LaunchAdModal: React.FC<LaunchAdModalProps> = ({ isOpen, onClose }) => {
  const [countdown, setCountdown] = useState<number>(5);
  const [canSkip, setCanSkip] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(5);
      setCanSkip(false);
      return;
    }

    setCountdown(5);
    setCanSkip(false);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanSkip(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    try {
      if (typeof window !== 'undefined' && (window as any).adsbygoogle) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch {}

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-lg ios-glass-sheet rounded-[28px] overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-white/[0.09] text-white/85 border border-white/15">
              Sponsor
            </span>
            <span className="text-xs text-[#a1a1aa] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-white/70" />
              Verified
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!canSkip ? (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] text-white/80 text-xs font-medium tabular-nums">
                <span>Unlock in</span>
                <span className="w-4 text-center text-white font-semibold">{countdown}s</span>
              </div>
            ) : (
              <button
                onClick={onClose}
                className="flex items-center gap-1 px-3.5 py-1 rounded-full bg-white hover:bg-[#e4e4e7] text-[#09090b] text-xs font-semibold transition cursor-pointer"
              >
                <span>Enter Melody</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center text-center">
          <h2 className="text-xl font-semibold text-white mb-1.5 tracking-[-0.02em]">Welcome to Melody</h2>
          <p className="text-xs text-[#a1a1aa] max-w-md mb-5">
            Free studio-quality music streaming with zero subscription fees.
          </p>

          <div className="w-full h-56 rounded-2xl bg-black/45 border border-white/[0.08] relative overflow-hidden flex flex-col items-center justify-center p-6">
            <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
              <ins
                className="adsbygoogle"
                style={{ display: 'block', width: '100%', height: '100%' }}
                data-ad-client="ca-pub-2649114568233395"
                data-ad-slot="1033173712"
                data-ad-format="auto"
                data-full-width-responsive="true"
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-4">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.1] ring-1 ring-white/15 flex items-center justify-center mb-3">
                  <Music2 className="w-7 h-7 text-white" />
                </div>
                <div className="text-base font-semibold text-white tracking-[-0.01em]">
                  Melody Studio Audio
                </div>
                <div className="text-xs text-[#a1a1aa] mt-1 max-w-xs text-center">
                  Stream your catalog in 320 kbps studio sound with zero limits.
                </div>
              </div>
            </div>
          </div>

          <div className="w-full mt-4 bg-white/[0.08] rounded-full h-1 overflow-hidden">
            <div
              className="bg-white h-full transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${((5 - countdown) / 5) * 100}%` }}
            />
          </div>

          <div className="w-full flex items-center justify-between mt-5 pt-4 border-t border-white/[0.07]">
            <span className="text-[11px] text-[#71717a]">Melody Audio · 100% Free</span>

            <button
              type="button"
              disabled={!canSkip}
              onClick={onClose}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition flex items-center gap-2 ${
                canSkip
                  ? 'bg-white hover:bg-[#e4e4e7] text-[#09090b] cursor-pointer'
                  : 'bg-white/[0.08] text-white/40 cursor-not-allowed'
              }`}
            >
              <span>{canSkip ? 'Continue' : `Waiting (${countdown}s)`}</span>
              {canSkip && <Play className="w-3.5 h-3.5 fill-current" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
