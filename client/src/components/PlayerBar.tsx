import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Volume1,
  Heart,
  Sliders,
  Maximize2,
  Loader2,
  ListMusic,
  AlignCenter,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getFullCoverUrl } from '../services/api';
import { MelodyLogo } from './MelodyLogo';

interface PlayerBarProps {
  onSelectArtist?: (artist: string) => void;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({ onSelectArtist }) => {
  const {
    currentSong,
    isPlaying,
    isLoadingTrack,
    playbackError,
    clearPlaybackError,
    currentTime,
    duration,
    volume,
    isShuffle,
    repeatMode,
    isRepeatOne,
    favourites,
    isEqEnabled,
    eqPreset,
    setIsEqModalOpen,
    setIsNowPlayingOpen,
    setNowPlayingTab,
    playSong,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    toggleFavourite,
  } = usePlayer();

  const [isHoveringSeek, setIsHoveringSeek] = useState(false);
  const isLiked = currentSong ? favourites.has(currentSong.id) : false;
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const openFullPlayer = (tab: 'playing' | 'queue' | 'lyrics' = 'playing') => {
    if (!currentSong) return;
    setNowPlayingTab(tab);
    setIsNowPlayingOpen(true);
  };

  return (
    <>
      {/* MOBILE COMPACT FLOATING MINI-PLAYER (Hidden cleanly when idle — zero wasted space!) */}
      {currentSong && (
        <div className="md:hidden fixed left-3.5 right-3.5 bottom-[calc(74px+env(safe-area-inset-bottom))] z-40 select-none pointer-events-auto">
          {playbackError && (
            <div className="mb-2 mx-auto w-fit max-w-full flex items-center gap-2 px-3.5 py-1.5 rounded-full ios-glass-sheet text-white/90 text-[11px] font-medium shadow-xl">
              <span className="truncate">{playbackError}</span>
              <button
                onClick={() => {
                  clearPlaybackError();
                  playSong(currentSong);
                }}
                className="px-2.5 py-0.5 rounded-full bg-[#d4f458] text-[#0b0b0f] font-semibold text-[10px] flex-shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          <div
            onClick={() => openFullPlayer('playing')}
            className="relative ios-glass-dock rounded-full pl-2 pr-2.5 py-1.5 flex items-center justify-between gap-2.5 cursor-pointer overflow-hidden"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <img
                src={getFullCoverUrl(currentSong.cover_url)}
                alt={currentSong.title}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                }}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-white/20 flex-shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-semibold text-white truncate leading-tight">
                  {currentSong.title}
                </span>
                <span className="text-[11px] text-[#9a9aa6] truncate leading-tight mt-0.5">
                  {currentSong.artist}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => toggleFavourite(currentSong)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/65 active:scale-90 transition-transform"
                title="Like"
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#d4f458] text-[#d4f458]' : ''}`} />
              </button>
              <button
                onClick={togglePlay}
                className="w-9 h-9 rounded-full bg-[#d4f458] text-[#0b0b0f] flex items-center justify-center active:scale-95 transition-transform shadow-[0_4px_16px_rgba(212,244,88,0.3)]"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isLoadingTrack ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0b0b0f]" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-[#0b0b0f] text-[#0b0b0f]" />
                ) : (
                  <Play className="w-4 h-4 fill-[#0b0b0f] text-[#0b0b0f] ml-0.5" />
                )}
              </button>
              <button
                onClick={nextTrack}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/75 active:scale-90 transition-transform"
                title="Next"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>
            </div>

            {/* Subtle Lime Progress Hairline at bottom of pill */}
            <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-white/10 rounded-full overflow-hidden pointer-events-none">
              <div
                className="h-full bg-[#d4f458] rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP FLOATING DARK GLASS PLAYER DOCK */}
      <div className="hidden md:block px-3 pb-2.5 pt-0.5 z-40 flex-shrink-0 select-none">
        <footer className="relative h-[76px] ios-glass-dock rounded-[26px] px-5 flex items-center justify-between gap-2 overflow-visible">
          {playbackError && currentSong && (
            <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-1.5 rounded-full ios-glass-sheet text-white/90 text-xs font-medium shadow-xl z-50 whitespace-nowrap">
              <span>{playbackError}</span>
              <button
                onClick={() => {
                  clearPlaybackError();
                  playSong(currentSong);
                }}
                className="px-2.5 py-0.5 rounded-full bg-[#d4f458] text-[#0b0b0f] font-semibold text-[11px] cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* 1. Left: Track Info & Artwork */}
          <div className="flex items-center gap-3.5 w-[28%] max-w-[330px] min-w-0">
            {currentSong ? (
              <>
                <div
                  onClick={() => openFullPlayer('playing')}
                  className="relative group/cover cursor-pointer flex-shrink-0"
                  title="Open Now Playing"
                >
                  <img
                    src={getFullCoverUrl(currentSong.cover_url)}
                    alt={currentSong.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                    }}
                    className="w-12 h-12 rounded-full object-cover shadow-lg ring-1 ring-white/15 group-hover/cover:brightness-75 transition-all"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/cover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                  </div>
                </div>
                <div
                  onClick={() => openFullPlayer('playing')}
                  className="flex flex-col truncate max-w-[190px] cursor-pointer"
                  title="Open Now Playing"
                >
                  <span className="text-sm font-semibold text-white truncate tracking-[-0.015em]">
                    {currentSong.title}
                  </span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onSelectArtist) onSelectArtist(currentSong.artist);
                    }}
                    className="text-xs text-[#9a9aa6] truncate hover:text-white cursor-pointer transition-colors"
                  >
                    {currentSong.artist}
                  </span>
                </div>
                <button
                  onClick={() => toggleFavourite(currentSong)}
                  className="ml-1 p-1.5 rounded-full hover:bg-white/[0.08] active:scale-90 transition-all cursor-pointer"
                  title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
                >
                  <Heart
                    className={`w-4 h-4 transition-all ${
                      isLiked ? 'fill-[#d4f458] text-[#d4f458]' : 'text-white/45 hover:text-white'
                    }`}
                  />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3 text-white/45">
                <MelodyLogo size={42} />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white/80">Ready to Play</span>
                  <span className="text-[11px] text-[#646470]">Select any track or mix</span>
                </div>
              </div>
            )}
          </div>

          {/* 2. Center: Transport & Acid-Lime Scrubber */}
          <div className="flex flex-col items-center gap-1.5 flex-1 max-w-xl px-2 min-w-0">
            <div className="flex items-center gap-4 lg:gap-5">
              <button
                onClick={toggleShuffle}
                className={`p-1.5 rounded-full transition-all cursor-pointer ${
                  isShuffle ? 'text-[#d4f458] bg-[#d4f458]/15' : 'text-white/45 hover:text-white hover:bg-white/[0.07]'
                }`}
                title={isShuffle ? 'Disable shuffle' : 'Enable shuffle'}
              >
                <Shuffle className="w-[15px] h-[15px]" />
              </button>

              <button
                onClick={prevTrack}
                disabled={!currentSong}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/[0.07] active:scale-90 transition-all disabled:opacity-30 cursor-pointer"
                title="Previous"
              >
                <SkipBack className="w-[18px] h-[18px] fill-current" />
              </button>

              <button
                onClick={togglePlay}
                disabled={!currentSong}
                className="w-10 h-10 rounded-full bg-[#d4f458] hover:bg-[#c6e845] hover:scale-[1.04] active:scale-95 text-[#0b0b0f] flex items-center justify-center shadow-[0_6px_22px_rgba(212,244,88,0.28)] transition-all disabled:opacity-30 cursor-pointer"
                title={isLoadingTrack ? 'Loading...' : isPlaying ? 'Pause' : 'Play'}
              >
                {isLoadingTrack ? (
                  <Loader2 className="w-4 h-4 text-[#0b0b0f] animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-[#0b0b0f] text-[#0b0b0f]" />
                ) : (
                  <Play className="w-4 h-4 fill-[#0b0b0f] text-[#0b0b0f] ml-0.5" />
                )}
              </button>

              <button
                onClick={nextTrack}
                disabled={!currentSong}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/[0.07] active:scale-90 transition-all disabled:opacity-30 cursor-pointer"
                title="Next"
              >
                <SkipForward className="w-[18px] h-[18px] fill-current" />
              </button>

              <button
                onClick={toggleRepeat}
                className={`p-1.5 rounded-full transition-all relative cursor-pointer ${
                  repeatMode !== 'off' ? 'text-[#d4f458] bg-[#d4f458]/15' : 'text-white/45 hover:text-white hover:bg-white/[0.07]'
                }`}
                title="Repeat"
              >
                <Repeat className="w-[15px] h-[15px]" />
                {isRepeatOne && (
                  <span className="absolute -top-0.5 -right-0.5 text-[8px] font-bold leading-none bg-[#d4f458] text-[#0b0b0f] rounded-full px-1 py-[1px]">
                    1
                  </span>
                )}
              </button>
            </div>

            <div className="flex w-full items-center gap-2.5 text-xs font-medium text-[#8e8e98]">
              <span className="w-9 text-right text-[11px] tabular-nums">{formatTime(currentTime)}</span>

              <div
                className="relative flex-1 h-3 flex items-center cursor-pointer group"
                onMouseEnter={() => setIsHoveringSeek(true)}
                onMouseLeave={() => setIsHoveringSeek(false)}
              >
                <div className={`w-full rounded-full overflow-hidden bg-white/15 transition-all duration-150 ${isHoveringSeek ? 'h-[5px]' : 'h-[3px]'}`}>
                  <div
                    className="h-full rounded-full bg-[#d4f458] transition-[width] duration-75"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.25}
                  value={currentTime}
                  onChange={(e) => seek(parseFloat(e.target.value))}
                  disabled={!currentSong}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                {isHoveringSeek && (
                  <div
                    className="absolute w-3 h-3 bg-[#d4f458] rounded-full shadow-[0_0_10px_rgba(212,244,88,0.7)] pointer-events-none -translate-x-1/2"
                    style={{ left: `${progressPercent}%` }}
                  />
                )}
              </div>

              <span className="w-9 text-[11px] tabular-nums">{formatTime(duration)}</span>
            </div>
          </div>

          {/* 3. Right: Lyrics, Queue, Equalizer, Volume & Expand */}
          <div className="flex items-center justify-end gap-1.5 lg:gap-2 w-[28%] max-w-[320px] min-w-0 flex-shrink-0">
            <button
              onClick={() => openFullPlayer('lyrics')}
              disabled={!currentSong}
              className="p-2 rounded-full text-white/50 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-25 cursor-pointer"
              title="Lyrics"
            >
              <AlignCenter className="w-4 h-4" />
            </button>

            <button
              onClick={() => openFullPlayer('queue')}
              disabled={!currentSong}
              className="p-2 rounded-full text-white/50 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-25 cursor-pointer"
              title="Queue"
            >
              <ListMusic className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsEqModalOpen(true)}
              className={`p-2 rounded-full transition-all flex-shrink-0 cursor-pointer ${
                isEqEnabled ? 'text-[#d4f458] bg-[#d4f458]/15' : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
              }`}
              title={`Equalizer (${isEqEnabled ? eqPreset : 'Off'})`}
            >
              <Sliders className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 group/vol">
              <button
                onClick={() => setVolume(volume === 0 ? 0.8 : 0)}
                className="text-white/55 hover:text-white transition-colors p-1 cursor-pointer"
              >
                {volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <div className="relative w-16 lg:w-20 h-3 flex items-center cursor-pointer">
                <div className="w-full h-[3px] bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#d4f458] rounded-full transition-colors"
                    style={{ width: `${volume * 100}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>

            <button
              onClick={() => openFullPlayer('playing')}
              disabled={!currentSong}
              className="p-2 rounded-full text-white/50 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-25 cursor-pointer"
              title="Expand Now Playing"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </footer>
      </div>
    </>
  );
};
