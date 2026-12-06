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
} from 'lucide-react';
import { MelodyLogo } from './MelodyLogo';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PlatformTab = 'android' | 'tv' | 'windows' | 'mac' | 'ios';

export const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<PlatformTab>('android');
  const [copiedKey, setCopiedKey] = useState<'mobile' | 'tv' | null>(null);

  if (!isOpen) return null;

  const mobileApkUrl = '/Melody-v1.3.1.apk';
  const tvApkUrl = '/Melody-TV-v1.0.0.apk';

  const copyUrl = (kind: 'mobile' | 'tv') => {
    const path = kind === 'mobile' ? mobileApkUrl : tvApkUrl;
    const fullUrl = `${window.location.origin}${path}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedKey(kind);
    setTimeout(() => setCopiedKey(null), 2000);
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
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#a855f7] text-white">
                  v1.3.1
                </span>
              </h2>
              <p className="text-xs text-[#9a9aa6]">
                Studio audio across mobile, Smart TV, web &amp; desktop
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

        {/* Platform Selector Tabs — Melody Purple Active Pill */}
        <div className="flex items-center gap-1.5 px-4 py-3 bg-black/25 border-b border-white/[0.07] overflow-x-auto no-scrollbar flex-shrink-0">
          {[
            { id: 'android' as PlatformTab, label: 'Android Mobile', icon: Smartphone },
            { id: 'tv' as PlatformTab, label: 'Android / Google TV', icon: Tv },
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
                    ? 'bg-[#a855f7] text-white shadow-[0_4px_18px_rgba(168,85,247,0.35)]'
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
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#a855f7]/20 text-[#c084fc] border border-[#a855f7]/35">
                      Phone APK
                    </span>
                  </div>
                  <p className="text-xs text-[#9a9aa6]">
                    Android 7.0 – 16 · Pure Mobile Build · Live Lyrics, Lock Screen Controls &amp; Offline Downloads
                  </p>
                </div>

                <a
                  href={mobileApkUrl}
                  download="Melody-v1.3.1.apk"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0 shadow-[0_6px_22px_rgba(168,85,247,0.35)]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download APK (v1.3.1)</span>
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
                    title: 'Editorial Dark Glass + Purple UI',
                    desc: 'Obsidian glass surfaces, signature Melody Purple accents & floating pill dock.',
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
                    <CheckCircle2 className="w-4 h-4 text-[#a855f7] flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                      <p className="text-[11px] text-[#8e8e98] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-1">
                <button
                  onClick={() => copyUrl('mobile')}
                  className="text-xs text-[#9a9aa6] hover:text-[#c084fc] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {copiedKey === 'mobile' ? 'Direct Mobile APK link copied' : 'Copy direct Mobile APK link'}
                </button>
              </div>
            </div>
          )}

          {/* 2. STANDALONE ANDROID TV / GOOGLE TV APP */}
          {activeTab === 'tv' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">Melody TV — Standalone App</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#a855f7]/20 text-[#c084fc] border border-[#a855f7]/35">
                      TV APK v1.0.0
                    </span>
                  </div>
                  <p className="text-xs text-[#9a9aa6]">
                    Dedicated Leanback TV App (`com.melody.tv`) · Sony Bravia, Mi TV, TCL, OnePlus TV, Chromecast &amp; Fire TV
                  </p>
                </div>

                <a
                  href={tvApkUrl}
                  download="Melody-TV-v1.0.0.apk"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0 shadow-[0_6px_22px_rgba(168,85,247,0.35)]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download TV APK (v1.0.0)</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Separate Dedicated TV App',
                    desc: 'Completely independent from the phone app — lightweight & pure 10-foot UI.',
                  },
                  {
                    title: 'Big-Screen Live Lyrics',
                    desc: 'Cinema Now Playing screen with giant live auto-scrolling synced lyrics.',
                  },
                  {
                    title: 'D-Pad & Remote Control Ready',
                    desc: 'Glowing Melody Purple focus rings + hardware Play/Pause/Next/Prev remote keys.',
                  },
                  {
                    title: 'Full 877+ Studio Catalog',
                    desc: 'Instant access to A Telugu, A Hindi, Top The Weeknd, Phonk, Motivation & more.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#a855f7] flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                      <p className="text-[11px] text-[#8e8e98] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.07] space-y-2.5">
                <h4 className="text-xs font-semibold text-white flex items-center gap-2 uppercase tracking-[0.06em]">
                  <Tv className="w-4 h-4 text-[#c084fc]" />
                  How to Install on Smart TV
                </h4>
                <ol className="text-xs text-[#9a9aa6] space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Download <strong className="text-white">Melody-TV-v1.0.0.apk</strong> on your phone or PC.
                  </li>
                  <li>
                    Transfer to your TV using <strong className="text-white">&quot;Send Files to TV&quot;</strong> (SFTV) or a USB drive.
                  </li>
                  <li>
                    Install and launch <strong className="text-white">Melody TV</strong> right from your Google TV / Android TV apps row.
                  </li>
                </ol>
              </div>

              <div className="text-center pt-1">
                <button
                  onClick={() => copyUrl('tv')}
                  className="text-xs text-[#9a9aa6] hover:text-[#c084fc] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {copiedKey === 'tv' ? 'Direct TV APK link copied' : 'Copy direct TV APK link'}
                </button>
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
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0"
                >
                  <Monitor className="w-4 h-4" />
                  <span>Install Web App</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.07] space-y-2.5">
                <h4 className="text-xs font-semibold text-white flex items-center gap-2 uppercase tracking-[0.06em]">
                  <Zap className="w-4 h-4 text-[#c084fc]" />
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
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#a855f7]/20 text-[#c084fc] border border-[#a855f7]/35">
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
                    <span className="w-5 h-5 rounded-full bg-[#a855f7] text-white font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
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
            <ShieldCheck className="w-4 h-4 text-[#a855f7]" />
            <span>Verified Signed Releases (Mobile &amp; TV)</span>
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
