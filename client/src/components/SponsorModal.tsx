import React, { useState } from 'react';
import { X, Heart, ExternalLink, Copy, Check, ShieldCheck } from 'lucide-react';

interface SponsorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GITHUB_SPONSORS_URL = 'https://github.com/sponsors/SonyLucky7';
const BINANCE_USDT_ADDRESS = '0x992de9de5b80e98272e64a6f4cc3a49f4ec80198';

export const SponsorModal: React.FC<SponsorModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(BINANCE_USDT_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xl animate-fade-in select-none"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg ios-glass-sheet rounded-[28px] overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-white/[0.08] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#d4f458]/15 ring-1 ring-[#d4f458]/30 flex items-center justify-center">
              <Heart className="w-5 h-5 text-[#d4f458] fill-[#d4f458]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white tracking-[-0.02em]">
                Sponsor Melody
              </h2>
              <p className="text-xs text-[#a1a1aa]">
                Support open-source development &amp; 24/7 high-speed servers
              </p>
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
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 custom-scrollbar">
          {/* 1. GitHub Sponsors */}
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full bg-white/[0.09] text-white/80 border border-white/15">
                GitHub Sponsors
              </span>
              <h3 className="text-sm font-semibold text-white mt-2">
                Sponsor @SonyLucky7 on GitHub
              </h3>
              <p className="text-xs text-[#a1a1aa] mt-0.5">
                One-time or monthly sponsorship directly via GitHub.
              </p>
            </div>

            <a
              href={GITHUB_SPONSORS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-full bg-[#d4f458] hover:bg-[#c6e845] active:scale-[0.99] text-[#0b0b0f] font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <Heart className="w-4 h-4 fill-[#0b0b0f]" />
              <span>Sponsor on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
          </div>

          {/* 2. Binance USDT (BEP20) */}
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full bg-white/[0.09] text-white/80 border border-white/15">
                  Binance Crypto
                </span>
                <h3 className="text-sm font-semibold text-white mt-2">
                  Deposit USDT to Binance (BEP20)
                </h3>
              </div>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-white/[0.08] text-white/90 border border-white/15">
                BSC · BEP20
              </span>
            </div>

            {/* Crisp White QR Container */}
            <div className="flex flex-col items-center gap-2.5">
              <div className="p-3 bg-white rounded-2xl shadow-xl ring-1 ring-white/20">
                <img
                  src="/binance-usdt-qr-compact.png"
                  alt="Binance USDT BEP20 QR Code"
                  className="w-44 h-44 sm:w-48 sm:h-48 object-contain"
                />
              </div>
              <span className="text-[11px] text-[#71717a]">
                Scan with Binance or any BNB Smart Chain (BEP20) wallet
              </span>
            </div>

            {/* Network + Copyable Wallet Address */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-black/40 border border-white/[0.07]">
                <span className="text-[#a1a1aa]">Network</span>
                <span className="font-semibold text-white">BNB Smart Chain (BEP20)</span>
              </div>

              <div className="p-3 rounded-xl bg-black/45 border border-white/[0.09] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#a1a1aa] uppercase tracking-[0.06em]">
                    USDT Wallet Address
                  </span>
                  <button
                    onClick={handleCopyAddress}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      copied
                        ? 'bg-[#d4f458] text-[#0b0b0f]'
                        : 'bg-white/[0.1] hover:bg-white/[0.18] text-white border border-white/15'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="font-mono text-xs text-white/90 break-all select-text bg-white/[0.04] px-2.5 py-2 rounded-lg border border-white/[0.06]">
                  {BINANCE_USDT_ADDRESS}
                </p>
              </div>

              <p className="text-[11px] text-[#71717a] text-center">
                Only send USDT via BNB Smart Chain (BEP20). Don&apos;t send NFTs to this address.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-black/35 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-[#71717a] flex-shrink-0">
          <div className="flex items-center gap-1.5 text-white/75">
            <ShieldCheck className="w-4 h-4 text-white/70" />
            <span>100% Voluntary Open-Source Support</span>
          </div>
          <span>Thank you for supporting Melody</span>
        </div>
      </div>
    </div>
  );
};
