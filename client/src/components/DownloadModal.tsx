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

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PlatformTab = 'android' | 'tv' | 'windows' | 'mac' | 'ios';

export const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<PlatformTab>('android');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const apkUrl = '/Melody-v1.2.9.apk';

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
            <img
              src="/Melody-AppIcon-1024.png"
              alt="Melody Icon"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] shadow-lg ring-1 ring-white/15 object-cover"
            />
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-white tracking-[-0.025em] flex items-center gap-2">
                Download Melody
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/85 border border-white/15">
                  v1.2.9
                </span>
              </h2>
              <p className="text-xs text-[#a1a1aa]">
                Lossless studio audio across all your devices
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

        {/* Platform Selector Tabs — Pure White Active Pill */}
        <div className="flex items-center gap-1.5 px-4 py-3 bg-black/25 border-b border-white/[0.07] overflow-x-auto no-scrollbar flex-shrink-0">
          {[
            { id: 'android' as PlatformTab, label: 'Android', icon: Smartphone },
            { id: 'tv' as PlatformTab, label: 'Google & Android TV', icon: Tv },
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
                    ? 'bg-white text-[#09090b] shadow-[0_4px_14px_rgba(255,255,255,0.14)]'
                    : 'text-white/60 hover:text-white hover:bg-white/[0.07]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 custom-scrollbar flex-1">
          {/* 1. ANDROID */}
          {activeTab === 'android' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-white">Melody for Android</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/85 border border-white/15">
                      Official APK
                    </span>
                  </div>
                  <p className="text-xs text-[#a1a1aa]">
                    Android 7.0 – 16 · Signed Release APK · Lock Screen Controls &amp; Offline Mode
                  </p>
                </div>

                <a
                  href={apkUrl}
                  download="Melody-v1.2.9.apk"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-white hover:bg-[#e4e4e7] active:scale-95 text-[#09090b] font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Download APK (v1.2.9)</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Lossless Offline Storage',
                    desc: 'Save tracks directly to your app library for 0-data playback.',
                  },
                  {
                    title: 'Lock Screen & Widgets',
                    desc: 'Home screen widget, Bluetooth auto-resume & lock screen controls.',
                  },
                  {
                    title: 'Monochrome iOS Glass UI',
                    desc: 'Distraction-free smoked glass interface where album art leads.',
                  },
                  {
                    title: 'Studio Equalizer',
                    desc: '6-band parametric EQ and real-time audio engine.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-white/75 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                      <p className="text-[11px] text-[#71717a] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-1">
                <button
                  onClick={copyUrl}
                  className="text-xs text-[#a1a1aa] hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {copied ? 'Direct link copied to clipboard' : 'Copy direct download link'}
                </button>
              </div>
            </div>
          )}

          {/* 2. GOOGLE & ANDROID TV */}
          {activeTab === 'tv' && (
            <div className="space-y-4">
              <div className="relative w-full h-44 sm:h-52 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img
                  src="/Melody-Android-TV-Preview.jpg"
                  alt="Melody on Google TV and Android TV"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20 pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/15">
                      10-Foot Leanback
                    </span>
                    <h3 className="text-sm font-semibold text-white mt-1.5">Melody for Smart TVs</h3>
                  </div>
                  <span className="text-xs font-mono text-white/85 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
                    4K HDR 320k
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-white">Android TV &amp; Google TV</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/85 border border-white/15">
                      Leanback
                    </span>
                  </div>
                  <p className="text-xs text-[#a1a1aa]">
                    Sony Bravia, Mi TV, TCL, OnePlus TV, Chromecast with Google TV &amp; Fire TV
                  </p>
                </div>

                <a
                  href={apkUrl}
                  download="Melody-v1.2.9.apk"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-white hover:bg-[#e4e4e7] active:scale-95 text-[#09090b] font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Download TV APK</span>
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.07] space-y-3">
                <h4 className="text-xs font-semibold text-white flex items-center gap-2 uppercase tracking-[0.06em]">
                  <Tv className="w-4 h-4 text-white/70" />
                  How to Install on Smart TV
                </h4>
                <ol className="text-xs text-[#a1a1aa] space-y-2 list-decimal list-inside leading-relaxed">
                  <li>
                    Download the <strong className="text-white">Melody TV APK</strong> on your phone or PC.
                  </li>
                  <li>
                    Install <strong className="text-white">&quot;Send Files to TV&quot;</strong> (SFTV) from Google Play Store on both devices.
                  </li>
                  <li>
                    Transfer the APK to your TV and select <strong className="text-white">Install</strong>.
                  </li>
                  <li>
                    Open <strong className="text-white">Melody</strong> from your TV Apps row for 320k living room sound.
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* 3. WINDOWS */}
          {activeTab === 'windows' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-white">Melody for Windows</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/85 border border-white/15">
                      Standalone App
                    </span>
                  </div>
                  <p className="text-xs text-[#a1a1aa]">
                    Keyboard Media Keys · Studio Equalizer · Taskbar Controls
                  </p>
                </div>

                <button
                  onClick={() => {
                    const prompt = (window as any).deferredPrompt;
                    if (prompt) {
                      prompt.prompt();
                    } else {
                      alert('To install on Windows: Open this website in Microsoft Edge or Google Chrome, then click the "Install Melody" icon in the URL address bar.');
                    }
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-white hover:bg-[#e4e4e7] active:scale-95 text-[#09090b] font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer flex-shrink-0"
                >
                  <Monitor className="w-4 h-4" />
                  <span>Install for Windows</span>
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.07] space-y-2.5">
                <h4 className="text-xs font-semibold text-white flex items-center gap-2 uppercase tracking-[0.06em]">
                  <Zap className="w-4 h-4 text-white/70" />
                  1-Click Desktop Setup
                </h4>
                <p className="text-xs text-[#a1a1aa] leading-relaxed">
                  In Edge or Chrome, click the{' '}
                  <strong className="text-white">&quot;Install app&quot;</strong> icon in the address bar (or{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">
                    Menu → Apps → Install Melody
                  </kbd>
                  ) to run Melody as a clean native desktop window.
                </p>
              </div>
            </div>
          )}

          {/* 4. MACOS */}
          {activeTab === 'mac' && (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold text-white">Melody for macOS</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/80">
                  Sonoma / Sequoia
                </span>
              </div>
              <p className="text-xs text-[#a1a1aa] leading-relaxed">
                Install Melody to your Mac Dock with full Control Center and Lock Screen media support.
              </p>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.07] space-y-2 text-xs text-[#a1a1aa]">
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
                <span className="text-base font-semibold text-white">Melody for iPhone &amp; iPad</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/[0.1] text-white/80">
                  iOS Web App
                </span>
              </div>
              <p className="text-xs text-[#a1a1aa] leading-relaxed">
                Add Melody to your Home Screen for a full-screen native iOS experience without browser chrome:
              </p>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.07] space-y-2.5 text-xs text-[#a1a1aa]">
                {[
                  <>Open <strong className="text-white">melody-chi-nine.vercel.app</strong> in <strong className="text-white">Safari</strong>.</>,
                  <>Tap the <strong className="text-white">Share</strong> button at the bottom toolbar.</>,
                  <>Scroll down and tap <strong className="text-white">&quot;Add to Home Screen&quot;</strong>.</>,
                  <>Tap <strong className="text-white">Add</strong> in the top right corner.</>,
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-white/[0.12] text-white font-semibold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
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
            <ShieldCheck className="w-4 h-4 text-white/70" />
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
