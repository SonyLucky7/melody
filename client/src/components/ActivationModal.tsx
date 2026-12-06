import React, { useState } from 'react';
import {
  X,
  Key,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { activateLicence } from '../services/api';

interface ActivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: () => void;
  onDeviceLimitReached?: (devices: any[]) => void;
  initialTab?: string;
  onOpenHelp?: () => void;
}

export const ActivationModal: React.FC<ActivationModalProps> = ({
  isOpen,
  onClose,
  onActivated,
  onDeviceLimitReached,
}) => {
  const [loginKey, setLoginKey] = useState('');
  const [deviceName, setDeviceName] = useState(() => {
    if (typeof window !== 'undefined' && navigator.userAgent) {
      if (/Android/i.test(navigator.userAgent)) return 'Android Device';
      if (/iPhone|iPad/i.test(navigator.userAgent)) return 'iOS Device';
      if (/Mac/i.test(navigator.userAgent)) return 'Mac Web Player';
      if (/Windows/i.test(navigator.userAgent)) return 'Windows Web Player';
    }
    return 'Web Player';
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const clean = loginKey.trim().replace(/[\s-]/g, '').toUpperCase();
    if (clean.length < 6) {
      setErrorMsg('Please enter a valid Licence Key.');
      return;
    }

    setLoading(true);
    try {
      const { status, data } = await activateLicence(clean, deviceName.trim());
      if (data?.success || (status >= 200 && status < 300 && data?.token)) {
        setSuccessMsg(data?.message || 'Signed in! Your playlists and liked songs are synced.');
        setTimeout(() => {
          onActivated();
          onClose();
        }, 1200);
      } else {
        if (data?.error === 'DEVICE_LIMIT_REACHED' && data?.devices) {
          if (onDeviceLimitReached) {
            onDeviceLimitReached(data.devices);
            onClose();
            return;
          }
        }
        setErrorMsg(data?.message || 'Failed to authenticate key.');
      }
    } catch (err: any) {
      const resp = err.response?.data;
      if (resp?.error === 'DEVICE_LIMIT_REACHED' && resp?.devices) {
        if (onDeviceLimitReached) {
          onDeviceLimitReached(resp.devices);
          onClose();
          return;
        }
      }
      setErrorMsg(resp?.message || 'Network error connecting to Melody Cloud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md ios-glass-sheet rounded-[28px] p-6 overflow-hidden flex flex-col max-h-[90vh]"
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
          <div className="w-11 h-11 rounded-2xl bg-[#d4f458]/15 ring-1 ring-[#d4f458]/30 flex items-center justify-center text-[#d4f458] flex-shrink-0">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-[-0.02em]">
              Cloud Sync Sign In
            </h3>
            <p className="text-xs text-[#a1a1aa]">
              Restore playlists, liked songs &amp; profile
            </p>
          </div>
        </div>

        {/* Feedback */}
        {errorMsg && (
          <div className="mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-3 p-3 rounded-xl bg-white/[0.08] border border-white/20 text-white text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-[#a1a1aa] uppercase tracking-[0.06em] mb-1.5">
              Licence Key (e.g. RAHS-HA98-7654)
            </label>
            <input
              type="text"
              placeholder="RAHS-HA98-7654"
              value={loginKey}
              onChange={(e) => setLoginKey(e.target.value.toUpperCase())}
              className="w-full bg-black/45 border border-white/[0.1] focus:border-white/35 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white tracking-widest placeholder:text-white/25 outline-none transition-colors"
              maxLength={16}
              required
              autoFocus
            />
            <p className="text-[11px] text-[#71717a] mt-1">
              Connects your cloud library across web and mobile devices.
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#a1a1aa] uppercase tracking-[0.06em] mb-1.5">
              Device Name
            </label>
            <input
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="w-full bg-black/45 border border-white/[0.1] focus:border-white/35 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/25 outline-none transition-colors"
              maxLength={30}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              loading
                ? 'bg-white/10 text-white/40 cursor-not-allowed'
                : 'bg-[#d4f458] text-[#0b0b0f] hover:bg-[#c6e845] cursor-pointer active:scale-[0.99]'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>{loading ? 'Authenticating...' : 'Sign In & Sync Profile'}</span>
          </button>
        </form>

        {/* Perks Note */}
        <div className="mt-4 p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.07] text-xs space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-white/75 flex-shrink-0" />
            <span className="font-semibold text-white">100% Free Forever</span>
          </div>
          <p className="text-[11px] text-[#71717a]">
            320 kbps streaming, custom playlists, and offline Android downloads with zero fees.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-[#71717a]">
          <span>Need assistance?</span>
          <a
            href="https://github.com/SonyLucky7/melody/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/80 hover:text-white font-semibold transition-colors"
          >
            Support Portal
          </a>
        </div>
      </div>
    </div>
  );
};
