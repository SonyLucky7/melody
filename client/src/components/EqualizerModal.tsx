import React from 'react';
import { X, RotateCcw, Sliders, Volume2 } from 'lucide-react';
import { usePlayer, EQ_BAND_LABELS, EQ_BAND_TYPES, EQ_PRESETS } from '../context/PlayerContext';

export const EqualizerModal: React.FC = () => {
  const {
    isEqEnabled,
    toggleEq,
    eqPreset,
    setEqPreset,
    eqBands,
    setEqBand,
    resetEq,
    isEqModalOpen,
    setIsEqModalOpen,
  } = usePlayer();

  if (!isEqModalOpen) return null;

  const svgWidth = 460;
  const svgHeight = 120;
  const points = eqBands.map((gain, i) => {
    const x = 35 + (i * (svgWidth - 70)) / (eqBands.length - 1);
    const clampedGain = isEqEnabled ? gain : 0;
    const y = 60 - (clampedGain / 12) * 45;
    return { x, y };
  });

  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const mx = (p0.x + p1.x) / 2;
    pathD += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
  }

  const fillPathD = `${pathD} L ${points[points.length - 1].x} ${svgHeight} L ${points[0].x} ${svgHeight} Z`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xl p-4 animate-fade-in"
      onClick={() => setIsEqModalOpen(false)}
    >
      <div
        className="w-full max-w-xl ios-glass-sheet rounded-[28px] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#d4f458]/15 ring-1 ring-[#d4f458]/30 flex items-center justify-center text-[#d4f458]">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white tracking-[-0.02em] flex items-center gap-2">
                Equalizer
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[#d4f458]/15 text-[#d4f458]">
                  Studio DSP
                </span>
              </h2>
              <p className="text-xs text-[#a1a1aa]">6-band precision frequency shaping</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            {/* Master Toggle — Monochrome iOS Switch */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#a1a1aa]">
                {isEqEnabled ? 'On' : 'Off'}
              </span>
              <button
                onClick={toggleEq}
                className={`w-11 h-6 rounded-full p-1 transition-colors relative cursor-pointer ${
                  isEqEnabled ? 'bg-[#d4f458]' : 'bg-white/[0.16]'
                }`}
                title="Toggle Equalizer"
              >
                <div
                  className={`w-4 h-4 rounded-full transition-transform ${
                    isEqEnabled ? 'translate-x-5 bg-[#0b0b0f]' : 'translate-x-0 bg-white'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={() => setIsEqModalOpen(false)}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/60 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Preset Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717a]">Presets</span>
              <button
                onClick={resetEq}
                className="text-xs text-[#a1a1aa] hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                title="Reset to Flat"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.keys(EQ_PRESETS).map((name) => {
                const isActive = eqPreset === name;
                return (
                  <button
                    key={name}
                    onClick={() => setEqPreset(name)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#d4f458] text-[#0b0b0f] shadow-[0_4px_14px_rgba(212,244,88,0.22)]'
                        : 'bg-white/[0.06] text-white/70 hover:text-white hover:bg-white/[0.12]'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monochrome Studio Frequency Curve */}
          <div className="relative bg-black/45 rounded-2xl p-3 border border-white/[0.08] overflow-hidden">
            <div className="absolute top-2.5 left-3.5 text-[10px] font-mono text-[#71717a] uppercase tracking-wider">
              Response Curve
            </div>
            <div className="absolute top-2.5 right-3.5 text-[10px] font-mono text-[#a1a1aa] tabular-nums">
              {isEqEnabled ? `${eqPreset} (${eqBands.map((g) => (g > 0 ? `+${g}` : g)).join(', ')} dB)` : 'Bypassed'}
            </div>

            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-24 overflow-visible mt-3">
              <line x1="20" y1="15" x2={svgWidth - 20} y2="15" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <line x1="20" y1="60" x2={svgWidth - 20} y2="60" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
              <line x1="20" y1="105" x2={svgWidth - 20} y2="105" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

              <defs>
                <linearGradient id="eqGradientMono" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4f458" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#d4f458" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path d={fillPathD} fill="url(#eqGradientMono)" />
              <path
                d={pathD}
                fill="none"
                stroke={isEqEnabled ? '#d4f458' : '#52525b'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {points.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r="4"
                  fill="#0b0b0f"
                  stroke={isEqEnabled ? '#d4f458' : '#71717a'}
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>

          {/* 6 Vertical Band Sliders */}
          <div className="grid grid-cols-6 gap-3 pt-1">
            {EQ_BAND_LABELS.map((label, idx) => {
              const gain = eqBands[idx] || 0;
              const type = EQ_BAND_TYPES[idx];

              return (
                <div key={label} className="flex flex-col items-center">
                  <span
                    className={`text-xs font-mono font-semibold mb-2 tabular-nums ${
                      gain !== 0 ? 'text-white' : 'text-[#71717a]'
                    }`}
                  >
                    {gain > 0 ? `+${gain}` : gain}
                    <span className="text-[10px] text-[#71717a] font-normal">dB</span>
                  </span>

                  <div className="relative h-44 w-8 flex items-center justify-center bg-black/40 rounded-full border border-white/[0.08] py-3">
                    <div className="absolute top-1/2 left-1 right-1 h-[1px] bg-white/20 pointer-events-none" />

                    <input
                      type="range"
                      min="-12"
                      max="12"
                      step="1"
                      value={gain}
                      disabled={!isEqEnabled}
                      onChange={(e) => setEqBand(idx, parseInt(e.target.value, 10))}
                      className="slider-vertical h-36 w-6 cursor-pointer appearance-none bg-transparent disabled:opacity-30 disabled:cursor-not-allowed"
                      style={{
                        writingMode: 'vertical-lr',
                        direction: 'rtl',
                      }}
                    />
                  </div>

                  <span className="text-xs font-semibold text-white mt-3">{label}</span>
                  <span className="text-[10px] uppercase font-medium text-[#71717a]">{type}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-black/35 border-t border-white/[0.07] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
            <Volume2 className="w-4 h-4 text-white/70" />
            <span>32-bit floating-point DSP</span>
          </div>

          <button
            onClick={() => setIsEqModalOpen(false)}
            className="px-5 py-1.5 rounded-full bg-[#d4f458] hover:bg-[#c6e845] text-[#0b0b0f] font-bold text-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
