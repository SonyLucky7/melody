import React from 'react';
import { Home, Search, Library, Plus, Heart, Clock, Key, Laptop, ArrowDownCircle, User, Headphones } from 'lucide-react';
import { Playlist } from '../types';
import { UserProfile } from '../services/api';

interface SidebarProps {
  currentView: string;
  selectedArtist?: string;
  onSelectView: (view: string, data?: any) => void;
  playlists: Playlist[];
  onCreatePlaylist: () => void;
  onOpenActivation: () => void;
  onOpenDevices: () => void;
  onOpenHelp?: () => void;
  onOpenProfile?: () => void;
  onOpenDownload?: () => void;
  onOpenSupport?: () => void;
  onOpenSponsor?: () => void;
  userProfile?: UserProfile | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  selectedArtist,
  onSelectView,
  playlists,
  onCreatePlaylist,
  onOpenActivation,
  onOpenDevices,
  onOpenHelp,
  onOpenProfile,
  onOpenDownload,
  onOpenSupport,
  onOpenSponsor,
  userProfile,
}) => {
  return (
    <aside className="hidden md:flex w-[256px] lg:w-[268px] ios-glass-shell flex-col h-full rounded-[26px] text-white/60 p-3.5 select-none flex-shrink-0">
      {/* Minimalist Brand Header */}
      <div
        onClick={() => onSelectView('home')}
        className="flex items-center gap-3 px-2.5 py-2 cursor-pointer group transition-all rounded-2xl hover:bg-white/[0.05]"
      >
        <img
          src="/Melody-AppIcon-1024.png"
          alt="Melody"
          className="w-8 h-8 rounded-[10px] shadow-md shadow-black/50 ring-1 ring-white/15 group-hover:scale-105 transition-transform"
        />
        <div className="flex flex-col">
          <span className="text-[17px] font-semibold tracking-[-0.03em] text-white leading-none">
            Melody
          </span>
          <span className="text-[10px] text-white/40 font-medium tracking-[0.06em] uppercase mt-1">
            Studio Audio
          </span>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="mt-3 space-y-0.5 flex-shrink-0">
        {[
          { id: 'home', label: 'Listen Now', icon: Home },
          { id: 'search', label: 'Search', icon: Search },
          { id: 'library', label: 'Library', icon: Library },
        ].map(({ id, label, icon: Icon }) => {
          const active = currentView === id;
          return (
            <button
              key={id}
              onClick={() => onSelectView(id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-[13px] transition-all cursor-pointer ${
                active
                  ? 'text-white font-semibold bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                  : 'text-white/60 font-medium hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Icon className={`w-[17px] h-[17px] ${active ? 'text-white' : 'text-white/45'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Collection Shortcuts */}
      <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-0.5 flex-shrink-0">
        <button
          onClick={() => onSelectView('favourites')}
          className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-[13px] transition-all cursor-pointer ${
            currentView === 'favourites'
              ? 'text-white font-semibold bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
              : 'text-white/60 font-medium hover:text-white hover:bg-white/[0.05]'
          }`}
        >
          <Heart className={`w-[16px] h-[16px] ${currentView === 'favourites' ? 'fill-white text-white' : 'text-white/50'}`} />
          <span>Liked Songs</span>
        </button>

        <button
          onClick={() => onSelectView('history')}
          className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-[13px] transition-all cursor-pointer ${
            currentView === 'history'
              ? 'text-white font-semibold bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
              : 'text-white/60 font-medium hover:text-white hover:bg-white/[0.05]'
          }`}
        >
          <Clock className={`w-[16px] h-[16px] ${currentView === 'history' ? 'text-white' : 'text-white/50'}`} />
          <span>Recently Played</span>
        </button>
      </div>

      {/* Scrollable Playlists & Artists */}
      <div className="mt-3 pt-3 border-t border-white/[0.06] flex-1 min-h-0 overflow-y-auto space-y-3.5 pr-1">
        <div>
          <div className="flex items-center justify-between px-3 py-1">
            <span className="text-[11px] font-semibold text-white/35 uppercase tracking-[0.08em]">
              Playlists · {playlists.length}
            </span>
            <button
              onClick={onCreatePlaylist}
              className="p-1 rounded-full text-white/45 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              title="New Playlist"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-0.5 mt-0.5">
            {playlists.map((pl) => (
              <button
                key={pl.id}
                onClick={() => onSelectView('playlist', pl)}
                className="w-full text-left px-3 py-1.5 rounded-xl text-[13px] text-white/65 hover:text-white hover:bg-white/[0.05] truncate transition-colors block cursor-pointer"
                title={pl.name}
              >
                {pl.name}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2.5 border-t border-white/[0.06]">
          <div className="text-[11px] font-semibold text-white/35 uppercase px-3 py-1 tracking-[0.08em]">
            Artists
          </div>
          <div className="space-y-0.5 mt-0.5">
            {['Sidhu Moose Wala', 'Yo Yo Honey Singh', 'Ariana Grande', 'The Weeknd', 'Lana Del Rey'].map((artist) => {
              const active = currentView === 'artist' && selectedArtist === artist;
              return (
                <button
                  key={artist}
                  onClick={() => onSelectView('artist', artist)}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[13px] truncate transition-all text-left cursor-pointer ${
                    active
                      ? 'text-white font-semibold bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                      : 'text-white/60 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white/[0.08] ring-1 ring-white/[0.1] flex items-center justify-center text-[10px] font-medium text-white/75 flex-shrink-0">
                    {artist[0]}
                  </span>
                  <span className="truncate">{artist}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quiet Monochrome Footer Utility Dock */}
      <div className="pt-3 border-t border-white/[0.06] space-y-2">
        {userProfile && (
          <div
            onClick={onOpenProfile}
            className="p-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] cursor-pointer transition-all"
            title="Profile & Settings"
          >
            <div className="flex items-center justify-between text-[11px] mb-0.5">
              <span className="font-semibold text-white truncate">
                {userProfile.firstName} {userProfile.surname}
              </span>
              <span className="text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded-full bg-white/[0.1] text-white/80">
                {userProfile.plan === 'lifetime' ? 'Lifetime' : 'Annual'}
              </span>
            </div>
            <div className="font-mono text-[10px] text-white/40 truncate">
              {userProfile.formattedKey}
            </div>
          </div>
        )}

        {onOpenDownload ? (
          <button
            onClick={onOpenDownload}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-full text-xs font-semibold bg-white hover:bg-neutral-200 text-[#09090b] transition-all active:scale-[0.98] cursor-pointer"
            title="Download Melody App"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Get Melody App</span>
          </button>
        ) : (
          <a
            href="/Melody-v1.2.9.apk"
            download
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-full text-xs font-semibold bg-white hover:bg-neutral-200 text-[#09090b] transition-all"
            title="Download Melody Android APK (v1.2.9)"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Download Android App</span>
          </a>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          {userProfile ? (
            <button
              onClick={onOpenProfile}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11px] font-medium ios-glass-pill text-white/75 hover:text-white cursor-pointer active:scale-[0.97]"
            >
              <User className="w-3.5 h-3.5 text-white/60" />
              <span>Account</span>
            </button>
          ) : (
            <button
              onClick={onOpenActivation}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11px] font-medium ios-glass-pill text-white/75 hover:text-white cursor-pointer active:scale-[0.97]"
            >
              <Key className="w-3.5 h-3.5 text-white/60" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={onOpenDevices}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11px] font-medium ios-glass-pill text-white/75 hover:text-white cursor-pointer active:scale-[0.97]"
          >
            <Laptop className="w-3.5 h-3.5 text-white/60" />
            <span>Devices</span>
          </button>

          {onOpenSponsor && (
            <button
              onClick={onOpenSponsor}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11px] font-medium ios-glass-pill text-white/75 hover:text-white cursor-pointer active:scale-[0.97]"
            >
              <Heart className="w-3.5 h-3.5 text-white/65" />
              <span>Sponsor</span>
            </button>
          )}

          <button
            onClick={onOpenSupport ? onOpenSupport : onOpenHelp}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11px] font-medium ios-glass-pill text-white/75 hover:text-white cursor-pointer active:scale-[0.97]"
          >
            <Headphones className="w-3.5 h-3.5 text-white/60" />
            <span>Support</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
