import React, { useState } from 'react';
import {
  X,
  HelpCircle,
  RefreshCw,
  ExternalLink,
  Headphones,
  CheckCircle2,
  Globe,
} from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResync?: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose, onResync }) => {
  const [resynced, setResynced] = useState(false);

  if (!isOpen) return null;

  const handleClearAndResync = () => {
    try {
      localStorage.removeItem('melody_cached_songs');
      localStorage.removeItem('melody_cached_playlists');
    } catch {}
    setResynced(true);
    if (onResync) onResync();
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xl animate-fade-in select-none"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg ios-glass-sheet rounded-[28px] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-white/[0.08] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#d4f458]/15 ring-1 ring-[#d4f458]/30 flex items-center justify-center text-[#d4f458]">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white tracking-[-0.02em]">Support &amp; Resync</h2>
              <p className="text-xs text-[#a1a1aa]">Playback diagnostics and cloud cache refresh</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/60 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 custom-scrollbar flex-1">
          <a
            href="https://github.com/SonyLucky7/melody/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] transition-all group"
          >
            <div className="flex items-center gap-3.5 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-white/[0.08] text-white/80 flex items-center justify-center flex-shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div className="truncate">
                <h3 className="text-sm font-semibold text-white truncate">
                  Official Support &amp; Bug Reports
                </h3>
                <p className="text-xs text-[#71717a] truncate">github.com/SonyLucky7/melody/issues</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-white/45 group-hover:text-white flex-shrink-0 transition-colors" />
          </a>

          {/* Troubleshooting & Cache Resync */}
          <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.07] space-y-3">
            <h4 className="text-xs font-semibold text-white flex items-center gap-2 uppercase tracking-[0.06em]">
              <HelpCircle className="w-4 h-4 text-white/70" />
              Quick Troubleshooting
            </h4>

            <div className="space-y-2.5 text-xs text-[#a1a1aa]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white/70 mt-0.5 flex-shrink-0" />
                <span>
                  <strong className="text-white">Fast Streaming:</strong> Tracks pre-buffer on hover and stream directly from Mumbai edge nodes.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white/70 mt-0.5 flex-shrink-0" />
                <span>
                  <strong className="text-white">Missing recent playlists?</strong> Clear local metadata cache below to pull the latest catalog.
                </span>
              </div>
            </div>

            <button
              onClick={handleClearAndResync}
              disabled={resynced}
              className="w-full mt-2 py-2.5 px-4 rounded-full bg-[#d4f458] hover:bg-[#c6e845] active:scale-[0.99] text-[#0b0b0f] text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${resynced ? 'animate-spin' : ''}`} />
              <span>{resynced ? 'Refreshing Melody Cloud...' : 'Clear Cache & Force Resync'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-black/35 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-[#71717a] flex-shrink-0">
          <span>Melody Support</span>
          <span className="text-white/70 font-mono">Cloud Sync Active</span>
        </div>
      </div>
    </div>
  );
};
