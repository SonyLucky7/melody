import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Laptop,
  Smartphone,
  LogOut,
  ShieldCheck,
  Heart,
  Music,
  Share2,
  Clock,
  Sliders,
  Database,
} from 'lucide-react';
import { UserProfile, ActiveDevice, fetchDevices, logoutDevice } from '../services/api';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  onLogout: () => void;
  likedCount: number;
  playlistsCount: number;
  recentCount?: number;
  onNavigateHistory?: () => void;
  onNavigatePlaylists?: () => void;
  onNavigateLiked?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onLogout,
  likedCount,
  playlistsCount,
  recentCount = 0,
  onNavigateHistory,
  onNavigatePlaylists,
  onNavigateLiked,
}) => {
  const [devices, setDevices] = useState<ActiveDevice[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [loggingOutDeviceId, setLoggingOutDeviceId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadDevices();
    }
  }, [isOpen]);

  const loadDevices = async () => {
    setLoadingDevices(true);
    try {
      const res = await fetchDevices();
      setDevices(res.devices || []);
    } catch {
      setDevices([]);
    } finally {
      setLoadingDevices(false);
    }
  };

  const handleCopyKey = () => {
    if (!userProfile?.formattedKey) return;
    navigator.clipboard.writeText(userProfile.formattedKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyLoginLink = () => {
    if (!userProfile?.licenceKey) return;
    const link = `${window.location.origin}/?activate_key=${userProfile.licenceKey}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleLogoutDevice = async (deviceId: string) => {
    setLoggingOutDeviceId(deviceId);
    try {
      const ok = await logoutDevice(deviceId);
      if (ok) {
        setDevices((prev) => prev.filter((d) => d.device_id !== deviceId));
      }
    } catch {}
    setLoggingOutDeviceId(null);
  };

  if (!isOpen || !userProfile) return null;

  const initials = `${userProfile.firstName?.[0] || 'M'}${userProfile.surname?.[0] || 'U'}`.toUpperCase();
  const isLifetime = userProfile.plan === 'lifetime';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-[28px] ios-glass-sheet flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — Pure Titanium Smoked Glass */}
        <div className="relative p-6 pb-5 border-b border-white/[0.08]">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full text-white/55 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            {/* Monochrome Brushed-Silver Avatar */}
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-b from-white/[0.18] to-white/[0.06] ring-1 ring-white/20 text-white font-semibold text-xl tracking-wider shadow-lg">
              {initials}
            </div>

            <div className="flex-1 min-w-0 pr-8">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-[0.08em] uppercase bg-white/[0.1] text-white/90 border border-white/15">
                  {isLifetime ? 'Lifetime Access' : 'Active Member'}
                </span>
                <span className="text-white/65 text-xs font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
              <h2 className="text-xl font-semibold text-white truncate tracking-[-0.02em]">
                {userProfile.firstName} {userProfile.surname}
              </h2>
              <p className="text-xs text-[#71717a] font-mono">
                {userProfile.mobile ? `+91 ${userProfile.mobile}` : ''}
                {userProfile.email ? ` · ${userProfile.email}` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm custom-scrollbar">
          {/* Cloud Sync Stats */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => {
                onClose();
                onNavigateLiked?.();
              }}
              className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all text-center group cursor-pointer"
            >
              <Heart className="w-4 h-4 text-white/75 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-lg font-semibold text-white tabular-nums">{likedCount}</div>
              <div className="text-[11px] text-[#71717a] font-medium">Liked</div>
            </button>
            <button
              onClick={() => {
                onClose();
                onNavigatePlaylists?.();
              }}
              className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all text-center group cursor-pointer"
            >
              <Music className="w-4 h-4 text-white/75 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-lg font-semibold text-white tabular-nums">{playlistsCount}</div>
              <div className="text-[11px] text-[#71717a] font-medium">Playlists</div>
            </button>
            <button
              onClick={() => {
                onClose();
                onNavigateHistory?.();
              }}
              className="p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all text-center group cursor-pointer"
            >
              <Clock className="w-4 h-4 text-white/75 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-lg font-semibold text-white tabular-nums">{recentCount}</div>
              <div className="text-[11px] text-[#71717a] font-medium">Recent</div>
            </button>
          </div>

          {/* Audio Preferences */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#a1a1aa]">
                <Sliders className="w-3.5 h-3.5 text-white/70" />
                <span>Audio &amp; Cloud Sync</span>
              </div>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-white/[0.1] text-white/85">
                Active
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/35 border border-white/[0.06]">
                <div>
                  <div className="font-medium text-white">Streaming Quality</div>
                  <div className="text-[10px] text-[#71717a]">High-fidelity stream from edge CDN</div>
                </div>
                <span className="font-mono text-xs font-semibold text-white px-2.5 py-1 rounded-lg bg-white/[0.08] border border-white/10">
                  320 kbps
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/35 border border-white/[0.06]">
                <div>
                  <div className="font-medium text-white">Cloud Library Sync</div>
                  <div className="text-[10px] text-[#71717a]">Playlists &amp; favourites sync automatically</div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
                  <Database className="w-3.5 h-3.5 text-white/60" />
                  <span>Synced</span>
                </div>
              </div>
            </div>
          </div>

          {/* Licence Key Card */}
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-[#a1a1aa] uppercase tracking-[0.06em]">
                Sync Licence Key
              </span>
              <span className="text-[11px] text-[#71717a]">
                {isLifetime ? 'Never Expires' : userProfile.expiresAt ? `Valid till ${new Date(userProfile.expiresAt).toLocaleDateString()}` : 'Active'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/45 border border-white/[0.09] font-mono text-sm sm:text-base font-semibold text-white tracking-widest">
              <span className="truncate">{userProfile.formattedKey}</span>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onClick={handleCopyKey}
                  className="px-2.5 py-1 text-xs font-sans rounded-lg bg-white/[0.1] hover:bg-white/[0.18] text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Copy Key"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={handleCopyLoginLink}
                  className="px-2.5 py-1 text-xs font-sans rounded-lg bg-white text-[#09090b] hover:bg-[#e4e4e7] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Copy Auto-Login Link"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Link'}</span>
                </button>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#71717a]">
              Use this key on your phone, desktop, or Android app to sync playlists and liked songs.
            </p>
          </div>

          {/* Connected Devices */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#71717a]">
                Connected Devices ({devices.length} / 5)
              </h3>
              <button
                onClick={loadDevices}
                className="text-xs text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-2">
              {loadingDevices ? (
                <div className="py-4 text-center text-xs text-[#71717a]">Loading devices...</div>
              ) : devices.length === 0 ? (
                <div className="py-3 text-center text-xs text-[#71717a]">No active devices found.</div>
              ) : (
                devices.map((device) => {
                  const isMobile = /Android|iPhone|iOS/i.test(device.device_name);
                  return (
                    <div
                      key={device.device_id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-white/[0.07] text-white/80">
                          {isMobile ? <Smartphone className="w-4 h-4" /> : <Laptop className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="font-medium text-white text-xs">{device.device_name}</div>
                          <div className="text-[10px] text-[#71717a] font-mono">
                            {device.device_id.substring(0, 14)} · {new Date(device.last_active_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleLogoutDevice(device.device_id)}
                        disabled={loggingOutDeviceId === device.device_id}
                        className="px-2.5 py-1 text-xs text-[#a1a1aa] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Remove device"
                      >
                        {loggingOutDeviceId === device.device_id ? 'Removing...' : 'Sign Out'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/35 border-t border-white/[0.07] flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-full transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-[#09090b] bg-white hover:bg-[#e4e4e7] rounded-full transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
