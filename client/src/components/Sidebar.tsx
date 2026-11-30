import React from 'react';
import { Home, Search, Library, PlusSquare, Heart, Clock, Key, Laptop, ArrowDownCircle, HelpCircle, User, Headphones } from 'lucide-react';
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
    <aside className="hidden md:flex w-64 md:w-[272px] ios-glass-shell flex-col h-full rounded-[26px] text-white/65 p-3.5 select-none flex-shrink-0">
      {/* Brand Logo Header */}
      <div 
        onClick={() => onSelectView('home')} 
        className="flex items-center gap-3 px-2.5 py-2.5 cursor-pointer group transition-all rounded-2xl hover:bg-white/[0.05]"
      >
        <img 
          src="/Melody-AppIcon-1024.png" 
          alt="Melody Logo" 
          className="w-9 h-9 rounded-[12px] shadow-lg shadow-black/40 ring-1 ring-white/15 group-hover:scale-105 transition-transform" 
        />
        <div className="flex flex-col">
          <span className="text-lg font-bold tracking-[-0.025em] text-white flex items-center gap-1.5 leading-none">
            Melody
          </span>
          <span className="text-[10px] text-white/45 font-medium tracking-[0.08em] uppercase mt-1">
            Studio Audio
          </span>
        </div>
      </div>

      {/* Main Nav Links (iOS Frosted Sidebar Pills) */}
      <nav className="mt-2 space-y-1 flex-shrink-0">
        <button
          onClick={() => onSelectView('home')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-[13px] font-semibold transition-all cursor-pointer ${
            currentView === 'home'
              ? 'text-white bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
              : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <Home className={`w-[18px] h-[18px] ${currentView === 'home' ? 'text-[#bf5af2]' : 'text-white/55'}`} />
          <span>Home</span>
        </button>

        <button
          onClick={() => onSelectView('search')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-[13px] font-semibold transition-all cursor-pointer ${
            currentView === 'search'
              ? 'text-white bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
              : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <Search className={`w-[18px] h-[18px] ${currentView === 'search' ? 'text-[#bf5af2]' : 'text-white/55'}`} />
          <span>Search</span>
        </button>

        <button
          onClick={() => onSelectView('library')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl text-[13px] font-semibold transition-all cursor-pointer ${
            currentView === 'library'
              ? 'text-white bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
              : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <Library className={`w-[18px] h-[18px] ${currentView === 'library' ? 'text-[#bf5af2]' : 'text-white/55'}`} />
          <span>Library</span>
        </button>
      </nav>

      {/* Quick Library Shortcuts */}
      <div className="mt-3 pt-3 border-t border-white/[0.07] space-y-1 flex-shrink-0">
        <button
          onClick={onCreatePlaylist}
          className="w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-[13px] font-medium hover:text-white hover:bg-white/[0.06] transition-all text-white/65 cursor-pointer"
        >
          <div className="w-6 h-6 rounded-lg bg-white/[0.08] ring-1 ring-white/[0.09] flex items-center justify-center text-white/85">
            <PlusSquare className="w-3.5 h-3.5" />
          </div>
          <span>New Playlist</span>
        </button>

        <button
          onClick={() => onSelectView('favourites')}
          className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
            currentView === 'favourites'
              ? 'text-white bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
              : 'hover:text-white hover:bg-white/[0.06] text-white/65'
          }`}
        >
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#bf5af2]/80 to-[#ff375f]/80 flex items-center justify-center text-white shadow-sm ring-1 ring-white/20">
            <Heart className="w-3.5 h-3.5 fill-white" />
          </div>
          <span>Liked Songs</span>
        </button>

        <button
          onClick={() => onSelectView('history')}
          className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
            currentView === 'history'
              ? 'text-white bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
              : 'hover:text-white hover:bg-white/[0.06] text-white/65'
          }`}
        >
          <div className="w-6 h-6 rounded-lg bg-white/[0.08] ring-1 ring-white/[0.09] flex items-center justify-center text-[#bf5af2]">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <span>Recently Played</span>
        </button>
      </div>

      {/* Unified Scrollable Playlists & Artists Drawer */}
      <div className="mt-3 pt-3 border-t border-white/[0.07] flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
        <div>
          <div className="text-[11px] font-semibold text-white/40 uppercase px-3 py-1 tracking-[0.08em]">
            Playlists · {playlists.length}
          </div>
          <div className="space-y-0.5 mt-0.5">
            {playlists.map((pl) => (
              <button
                key={pl.id}
                onClick={() => onSelectView('playlist', pl)}
                className="w-full text-left px-3 py-1.5 rounded-xl text-[13px] text-white/70 hover:text-white hover:bg-white/[0.06] truncate transition-colors block cursor-pointer"
                title={pl.name}
              >
                {pl.name}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Artists Quick Links */}
        <div className="pt-2.5 border-t border-white/[0.06]">
          <div className="text-[11px] font-semibold text-white/40 uppercase px-3 py-1 tracking-[0.08em]">
            Artists
          </div>
          <div className="space-y-0.5 mt-0.5">
            {[
              { name: 'Sidhu Moose Wala', initial: 'S' },
              { name: 'Yo Yo Honey Singh', initial: 'Y' },
              { name: 'Ariana Grande', initial: 'A' },
              { name: 'The Weeknd', initial: 'W' },
              { name: 'Lana Del Rey', initial: 'L' },
            ].map((artist) => (
              <button
                key={artist.name}
                onClick={() => onSelectView('artist', artist.name)}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[13px] truncate transition-all text-left cursor-pointer ${
                  currentView === 'artist' && selectedArtist === artist.name
                    ? 'text-white font-semibold bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                    : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <div className="w-5 h-5 rounded-full bg-white/[0.09] ring-1 ring-white/[0.12] flex items-center justify-center text-[10px] font-semibold text-white/85 flex-shrink-0">
                  {artist.initial}
                </div>
                <span className="truncate">{artist.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Footer Actions */}
      <div className="pt-3 border-t border-white/[0.07] space-y-2">
        {userProfile ? (
          <div
            onClick={onOpenProfile}
            className="p-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.09] cursor-pointer transition-all group"
            title="View Full Profile & Devices"
          >
            <div className="flex items-center justify-between text-[11px] mb-0.5">
              <span className="font-semibold text-white truncate transition-colors">
                {userProfile.firstName} {userProfile.surname}
              </span>
              <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-[#bf5af2]/20 text-[#d896ff]">
                {userProfile.plan === 'lifetime' ? 'Lifetime' : 'Annual'}
              </span>
            </div>
            <div className="font-mono text-[10px] text-white/45 truncate">
              {userProfile.formattedKey}
            </div>
          </div>
        ) : null}

        <div className="flex gap-1.5">
          {userProfile ? (
            <button
              onClick={onOpenProfile}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-xs font-medium ios-glass-pill text-white/85 hover:text-white cursor-pointer active:scale-[0.97]"
              title="View Profile & Settings"
            >
              <User className="w-3.5 h-3.5 text-[#bf5af2]" />
              <span>Profile</span>
            </button>
          ) : (
            <button
              onClick={onOpenActivation}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-xs font-medium ios-glass-pill text-white/80 hover:text-white cursor-pointer active:scale-[0.97]"
              title="Log In with Licence Key"
            >
              <Key className="w-3.5 h-3.5 text-[#bf5af2]" />
              <span>Log In</span>
            </button>
          )}

          <button
            onClick={onOpenDevices}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-xs font-medium ios-glass-pill text-white/80 hover:text-white cursor-pointer active:scale-[0.97]"
            title="Manage Devices"
          >
            <Laptop className="w-3.5 h-3.5 text-white/60" />
            <span>Devices</span>
          </button>
        </div>

        {/* Download App Button */}
        {onOpenDownload ? (
          <button
            onClick={onOpenDownload}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-full text-xs font-semibold bg-white/95 hover:bg-white text-[#09090d] transition-all shadow-lg shadow-black/25 active:scale-[0.98] cursor-pointer"
            title="Download Melody for Android, TV, Windows, Mac & iOS"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Get Melody App</span>
          </button>
        ) : (
          <a
            href="/Melody-v1.2.8.apk"
            download
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-full text-xs font-semibold bg-white/95 hover:bg-white text-[#09090d] transition-all shadow-lg shadow-black/25"
            title="Download Melody Android APK (v1.2.8)"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Download Android App</span>
          </a>
        )}

        {/* Sponsor & Support Row */}
        <div className="flex gap-1.5">
          {onOpenSponsor && (
            <button
              onClick={onOpenSponsor}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-xs font-medium ios-glass-pill text-white/80 hover:text-white cursor-pointer active:scale-[0.97]"
              title="Sponsor Melody on GitHub or Binance USDT (BEP20)"
            >
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              <span>Sponsor</span>
            </button>
          )}

          <button
            onClick={onOpenSupport ? onOpenSupport : onOpenHelp}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-xs font-medium ios-glass-pill text-white/75 hover:text-white cursor-pointer active:scale-[0.97]"
            title="24/7 Customer Support & FAQ"
          >
            <Headphones className="w-3.5 h-3.5 text-white/60" />
            <span>Support</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
