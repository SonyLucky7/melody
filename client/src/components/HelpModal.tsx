import React from 'react';
import { X, HelpCircle, Heart, ShieldCheck, Key, Laptop, ExternalLink, Globe } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenActivation?: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, onOpenActivation }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="ios-glass-sheet rounded-[28px] w-full max-w-lg p-6 relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-white/55 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-5 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-white/[0.09] ring-1 ring-white/15 flex items-center justify-center text-white">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-[-0.02em]">
              Help &amp; FAQ
            </h3>
            <p className="text-xs text-[#a1a1aa]">
              Account sync, devices &amp; open-source support
            </p>
          </div>
        </div>

        {/* Support Channels Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <a
            href="https://github.com/sponsors/SonyLucky7"
            target="_blank"
            rel="noreferrer"
            className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.09] hover:bg-white/[0.08] transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <Heart className="w-4 h-4 text-white/80" />
              <ExternalLink className="w-3.5 h-3.5 text-white/40 group-hover:text-white transition-colors" />
            </div>
            <div>
              <div className="font-semibold text-white text-xs">GitHub Sponsors</div>
              <div className="text-[10px] text-[#71717a] mt-0.5">Support @SonyLucky7</div>
            </div>
          </a>

          <a
            href="https://github.com/SonyLucky7/melody/issues"
            target="_blank"
            rel="noreferrer"
            className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.09] hover:bg-white/[0.08] transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <Globe className="w-4 h-4 text-white/80" />
              <ExternalLink className="w-3.5 h-3.5 text-white/40 group-hover:text-white transition-colors" />
            </div>
            <div>
              <div className="font-semibold text-white text-xs">Bug Reports</div>
              <div className="text-[10px] text-[#71717a] mt-0.5">GitHub Issues Portal</div>
            </div>
          </a>
        </div>

        {/* FAQs */}
        <div className="space-y-2.5">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717a]">
            Frequently Asked Questions
          </h4>

          <div className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.07] space-y-1">
            <div className="font-semibold text-xs text-white flex items-center gap-2">
              <Key className="w-3.5 h-3.5 text-white/70" />
              <span>How does my Sync Key work?</span>
            </div>
            <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
              Your 12-character key is generated from your profile and syncs your playlists and liked tracks across Web and Android automatically.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.07] space-y-1">
            <div className="font-semibold text-xs text-white flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-white/70" />
              <span>Is Melody completely free?</span>
            </div>
            <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
              Yes — 320 kbps streaming, playlists, equalizer DSP, and Android offline downloads are 100% free with no subscription required.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.07] space-y-1">
            <div className="font-semibold text-xs text-white flex items-center gap-2">
              <Laptop className="w-3.5 h-3.5 text-white/70" />
              <span>How many devices can I use?</span>
            </div>
            <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
              Listen across up to <span className="font-semibold text-white">5 active devices</span> (Android, iPhone, Windows, Mac, Web) and manage sessions anytime.
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-5 pt-3 border-t border-white/[0.07] flex gap-2.5">
          {onOpenActivation && (
            <button
              onClick={() => {
                onClose();
                onOpenActivation();
              }}
              className="flex-1 py-2.5 bg-white hover:bg-[#e4e4e7] text-[#09090b] font-semibold text-xs rounded-full transition-all cursor-pointer"
            >
              Sign In / Enter Sync Key
            </button>
          )}
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white/[0.08] hover:bg-white/[0.14] text-white font-semibold text-xs rounded-full transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
