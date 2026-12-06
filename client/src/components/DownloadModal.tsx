import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Tv,
  Monitor,
  Apple,
  Download,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Sparkles,
} from 'lucide-react';
import { MelodyLogo } from './MelodyLogo';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PlatformTab = 'android' | 'tv' | 'windows' | 'mac' | 'ios';

export const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<PlatformTab>('android');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const apkUrl = '/Melody-v1.3.0.apk';

  const copyUrl = () => {
    const fullUrl = `${window.location.origin}${apkUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xl animate-fade-in select-none"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl ios-glass-sheet rounded-[28px] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative px-5 py-4 sm:px-6 sm:py-5 border-b border-white/[0.08] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <MelodyLogo size={42} />
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-[-0.025em] flex items-center gap-2">
                Download Melody
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#d4f458] text-[#0b0b0f]">
                  v1.3.0
                </span>
              </h2>
              <p className="text-xs text-[#9a9aa6]">
                Studio audio across mobile, web &amp; desktop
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

        {/* Platform Selector Tabs — Acid-Lime Active Pill */}
        <div className="flex items-center gap-1.5 px-4 py-3 bg-black/25 border-b border-white/[0.07] overflow-x-auto no-scrollbar flex-shrink-0">
          {[
            { id: 'android' as PlatformTab, label: 'Android Mobile', icon: Smartphone },
            { id: 'tv' as PlatformTab, label: 'Smart TV (Separate)', icon: Tv },
            { id: 'windows' as PlatformTab, label: 'Windows', icon: Monitor },
            { id: 'mac' as PlatformTab, label: 'macOS', icon: Apple },
            { id: 'ios' as PlatformTab, label: 'iOS', icon: Apple },
          ].map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#d4f458] text-[#0b0b0f] shadow-[0_4px_16px_rgba(212,244,88,0.25)]'
                    : 'text-white/65 hover:text-white hover:bg-white/[0.07]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* 1. ANDROID MOBILE */}
          {activeTab === 'android' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">Melody Mobile for Android</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#d4f458]/15 text-[#d4f458] border border-[#d4f458]/30">
                      Phone APK
                    </span>
                  </div>
                  <p className="text-xs text-[#9a9aa6]">
                    Android 7.0 – 16 · Pure Mobile Build · Live Lyrics, Lock Screen Controls &amp; Offline Downloads
                  </p>
                </div>

                <a
                  href={apkUrl}
                  download="Melody-v1.3.0.apk"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#d4f458] hover:bg-[#c6e845] active:scale-95 text-[#0b0b0f] font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0 shadow-[0_6px_22px_rgba(212,244,88,0.25)]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download APK (v1.3.0)</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Lossless Offline Storage',
                    desc: 'Save tracks directly to your phone for instant 0-data offline playback.',
                  },
                  {
                    title: 'Live Synced Lyrics & Queue',
                    desc: 'Full-screen circular artwork player with real-time synced lyrics & up-next queue.',
                  },
                  {
                    title: 'Editorial Dark Glass UI',
                    desc: 'Obsidian glass surfaces, acid-lime focal accents & floating pill dock.',
                  },
                  {
                    title: 'Studio Equalizer & Widgets',
                    desc: '6-band parametric EQ, home screen widget & Bluetooth auto-resume.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#d4f458] flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                      <p className="text-[11px] text-[#8e8e98] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-1">
                <button
                  onClick={copyUrl}
                  className="text-xs text-[#9a9aa6] hover:text-[#d4f458] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {copied ? 'Direct APK link copied to clipboard' : 'Copy direct download link'}
                </button>
              </div>
            </div>
          )}

          {/* 2. SMART TV — SEPARATE STANDALONE BUILD (NOT BUNDLED IN MOBILE APK) */}
          {activeTab === 'tv' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#d4f458]/15 border border-[#d4f458]/30 flex items-center justify-center text-[#d4f458]">
                      <Tv className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Melody TV — Standalone Build</h3>
                      <p className="text-xs text-[#9a9aa6]">
                        Dedicated Android TV &amp; Google TV application
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-[#d4f458]/15 text-[#d4f458] border border-[#d4f458]/30">
                    <Sparkles className="w-3 h-3" />
                    Separate App
                  </span>
                </div>

                <p className="text-xs text-[#a1a1aa] leading-relaxed">
                  To keep the Android Mobile app lightweight, fast, and purely phone-optimized, <strong className="text-white">Melody TV is built and distributed as its own separate standalone TV application</strong> — not bundled inside the phone APK.
                </p>

                <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.07] space-y-1.5 text-xs text-[#9a9aa6]">
                  <p className="font-semibold text-white">Planned Standalone Melody TV Features:</p>
                  <p>• Native D-Pad &amp; TV Remote Leanback navigation</p>
                  <p>• 10-foot living room Now Playing visualizer &amp; large synced lyrics</p>
                  <p>• Dedicated Android TV / Google TV / Fire TV APK release</p>
                </div>
              </div>
            </div>
          )}

          {/* 3. WINDOWS */}
          {activeTab === 'windows' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">Melody for Windows</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/85 border border-white/15">
                      PWA App
                    </span>
                  </div>
                  <p className="text-xs text-[#9a9aa6]">
                    Keyboard Media Keys · Studio Equalizer · Taskbar Controls
                  </p>
                </div>

                <button
                  onClick={() => {
                    const prompt = (window as any).deferredPrompt;
                    if (prompt) {
                      prompt.prompt();
                    }
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#d4f458] hover:bg-[#c6e845] active:scale-95 text-[#0b0b0f] font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0"
                >
                  <Monitor className="w-4 h-4" />
                  <span>Install Web App</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.07] space-y-2.5">
                <h4 className="text-xs font-semibold text-white flex items-center gap-2 uppercase tracking-[0.06em]">
                  <Zap className="w-4 h-4 text-[#d4f458]" />
                  1-Click Desktop Setup
                </h4>
                <p className="text-xs text-[#9a9aa6] leading-relaxed">
                  In Edge or Chrome, click the{' '}
                  <strong className="text-white">&quot;Install app&quot;</strong> icon in the address bar (or{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">
                    Menu → Apps → Install Melody
                  </kbd>
                  ) to launch Melody as a standalone desktop window with the official Melody icon.
                </p>
              </div>
            </div>
          )}

          {/* 4. MACOS */}
          {activeTab === 'mac' && (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">Melody for macOS</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/80">
                  Sonoma / Sequoia
                </span>
              </div>
              <p className="text-xs text-[#9a9aa6] leading-relaxed">
                Install Melody to your Mac Dock with full Control Center and Lock Screen media support.
              </p>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.07] space-y-2 text-xs text-[#9a9aa6]">
                <p className="font-semibold text-white">Safari Instructions:</p>
                <p>1. Open this page in Safari</p>
                <p>2. Click <strong className="text-white">File</strong> in the top menu bar</p>
                <p>3. Select <strong className="text-white">&quot;Add to Dock...&quot;</strong></p>
                <p>4. Launch Melody directly from your Mac Dock</p>
              </div>
            </div>
          )}

          {/* 5. IOS */}
          {activeTab === 'ios' && (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">Melody for iPhone &amp; iPad</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#d4f458]/15 text-[#d4f458] border border-[#d4f458]/30">
                  iOS Web App
                </span>
              </div>
              <p className="text-xs text-[#9a9aa6] leading-relaxed">
                Add Melody to your Home Screen for a full-screen native iOS app icon and borderless experience:
              </p>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.07] space-y-2.5 text-xs text-[#9a9aa6]">
                {[
                  <>Open <strong className="text-white">melody-chi-nine.vercel.app</strong> in <strong className="text-white">Safari</strong>.</>,
                  <>Tap the <strong className="text-white">Share</strong> button at the bottom toolbar.</>,
                  <>Scroll down and tap <strong className="text-white">&quot;Add to Home Screen&quot;</strong>.</>,
                  <>Tap <strong className="text-white">Add</strong> in the top right corner.</>,
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#d4f458] text-[#0b0b0f] font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 sm:px-6 bg-black/35 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-[#71717a] flex-shrink-0">
          <div className="flex items-center gap-1.5 text-white/75">
            <ShieldCheck className="w-4 h-4 text-[#d4f458]" />
            <span>Verified Signed Release</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-4">
              Privacy Policy
            </a>
            <a href="/terms.html" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-4">
              Terms
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
