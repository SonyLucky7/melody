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
  Laptop,
  Sliders,
  Maximize2,
  Loader2,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getFullCoverUrl } from '../services/api';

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
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="px-2.5 sm:px-3 pb-1.5 md:pb-2.5 pt-0.5 z-40 flex-shrink-0 select-none">
      <footer className="relative h-[62px] md:h-[76px] ios-glass-dock rounded-[22px] md:rounded-[26px] px-3 md:px-5 flex items-center justify-between gap-2 overflow-visible">
        {/* Playback Error Toast Pill */}
        {playbackError && currentSong && (
          <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-1.5 rounded-full ios-glass-sheet border-red-400/30 text-red-200 text-xs font-medium shadow-xl z-50 whitespace-nowrap">
            <span>{playbackError}</span>
            <button
              onClick={() => {
                clearPlaybackError();
                playSong(currentSong);
              }}
              className="px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-[11px] cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Top Hairline Progress Strip on Mobile */}
        <div className="md:hidden absolute bottom-0 left-4 right-4 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-white/85 rounded-full transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* 1. Left: Track Info & Cover (Click opens Now Playing) */}
        <div className="flex items-center gap-2.5 md:gap-3.5 flex-1 min-w-0 md:flex-none md:w-[28%] max-w-[330px]">
          {currentSong ? (
            <>
              <div
                onClick={() => setIsNowPlayingOpen(true)}
                className="relative group/cover cursor-pointer flex-shrink-0"
                title="Open Now Playing"
              >
                <img
                  src={getFullCoverUrl(currentSong.cover_url)}
                  alt={currentSong.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                  }}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-[12px] object-cover shadow-lg shadow-black/45 ring-1 ring-white/15 group-hover/cover:brightness-75 transition-all"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/cover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                </div>
              </div>
              <div
                onClick={() => setIsNowPlayingOpen(true)}
                className="flex flex-col truncate max-w-[130px] sm:max-w-[190px] cursor-pointer group/title"
                title="Open Now Playing"
              >
                <span className="text-[13px] md:text-sm font-semibold text-white truncate tracking-[-0.01em] group-hover/title:text-[#d896ff] transition-colors">
                  {currentSong.title}
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectArtist) onSelectArtist(currentSong.artist);
                  }}
                  className="text-[11px] md:text-xs text-white/55 truncate hover:text-white cursor-pointer transition-colors"
                >
                  {currentSong.artist}
                </span>
              </div>
              <button
                onClick={() => toggleFavourite(currentSong)}
                className="ml-1 p-1.5 rounded-full hover:bg-white/10 active:scale-90 transition-all text-white/55 hover:text-white cursor-pointer"
                title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isLiked ? 'fill-rose-400 text-rose-400' : 'text-white/55 hover:text-white'
                  }`}
                />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3 text-white/45">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-[12px] bg-white/[0.06] ring-1 ring-white/[0.1] flex items-center justify-center">
                <span className="text-[11px] font-semibold text-white/50">M</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white/80">Choose a track</span>
                <span className="text-[11px] text-white/40">Ready to stream</span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Center: iOS Transport Controls & Precision Hairline Scrubber */}
        <div className="flex flex-col items-center gap-1 md:gap-1.5 w-auto md:flex-1 md:max-w-xl px-1 sm:px-2 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3.5 lg:gap-5">
            {/* Shuffle */}
            <button
              onClick={toggleShuffle}
              className={`hidden sm:flex p-1.5 rounded-full transition-all relative cursor-pointer ${
                isShuffle ? 'text-[#bf5af2] bg-[#bf5af2]/15' : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
              }`}
              title={isShuffle ? 'Disable shuffle' : 'Enable shuffle'}
            >
              <Shuffle className="w-[15px] h-[15px]" />
            </button>

            {/* Previous */}
            <button
              onClick={prevTrack}
              disabled={!currentSong}
              className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/[0.07] active:scale-90 transition-all disabled:opacity-35 cursor-pointer"
              title="Previous track"
            >
              <SkipBack className="w-4 h-4 md:w-[18px] md:h-[18px] fill-current" />
            </button>

            {/* Pure Frosted White Circular Play/Pause */}
            <button
              onClick={togglePlay}
              disabled={!currentSong}
              className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white hover:bg-white/90 hover:scale-[1.04] active:scale-95 text-[#09090d] flex items-center justify-center shadow-[0_6px_22px_rgba(255,255,255,0.2)] transition-all disabled:opacity-35 disabled:hover:scale-100 cursor-pointer"
              title={isLoadingTrack ? 'Buffering track...' : isPlaying ? 'Pause' : 'Play'}
            >
              {isLoadingTrack ? (
                <Loader2 className="w-4 h-4 text-[#09090d] animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-[#09090d] text-[#09090d]" />
              ) : (
                <Play className="w-4 h-4 fill-[#09090d] text-[#09090d] ml-0.5" />
              )}
            </button>

            {/* Next */}
            <button
              onClick={nextTrack}
              disabled={!currentSong}
              className="p-1.5 rounded-full text-white/75 hover:text-white hover:bg-white/[0.07] active:scale-90 transition-all disabled:opacity-35 cursor-pointer"
              title="Next track"
            >
              <SkipForward className="w-4 h-4 md:w-[18px] md:h-[18px] fill-current" />
            </button>

            {/* Repeat */}
            <button
              onClick={toggleRepeat}
              className={`hidden sm:flex p-1.5 rounded-full transition-all relative cursor-pointer ${
                repeatMode !== 'off' ? 'text-[#bf5af2] bg-[#bf5af2]/15' : 'text-white/50 hover:text-white hover:bg-white/[0.07]'
              }`}
              title={
                repeatMode === 'off'
                  ? 'Enable repeat'
                  : repeatMode === 'all'
                  ? 'Enable repeat one'
                  : 'Disable repeat'
              }
            >
              <Repeat className="w-[15px] h-[15px]" />
              {isRepeatOne && (
                <span className="absolute -top-0.5 -right-0.5 text-[8px] font-black leading-none bg-[#bf5af2] text-white rounded-full px-1 py-[1px]">
                  1
                </span>
              )}
            </button>
          </div>

          {/* Hairline iOS Scrubber (Desktop) */}
          <div className="hidden md:flex w-full items-center gap-2.5 text-xs font-medium text-white/45">
            <span className="w-9 text-right text-[11px] tabular-nums">{formatTime(currentTime)}</span>

            <div
              className="relative flex-1 h-3 flex items-center cursor-pointer group"
              onMouseEnter={() => setIsHoveringSeek(true)}
              onMouseLeave={() => setIsHoveringSeek(false)}
            >
              <div className={`w-full rounded-full overflow-hidden bg-white/15 transition-all duration-150 ${isHoveringSeek ? 'h-[5px]' : 'h-[3.5px]'}`}>
                <div
                  className={`h-full rounded-full transition-colors ${
                    isHoveringSeek ? 'bg-[#bf5af2]' : 'bg-white/90'
                  }`}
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
                  className="absolute w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.6)] pointer-events-none -translate-x-1/2"
                  style={{ left: `${progressPercent}%` }}
                />
              )}
            </div>

            <span className="w-9 text-[11px] tabular-nums">{formatTime(duration)}</span>
          </div>
        </div>

        {/* 3. Right: Equalizer, Volume & Expand (Desktop) */}
        <div className="hidden md:flex items-center justify-end gap-2 lg:gap-2.5 md:w-[28%] max-w-[300px] min-w-0 flex-shrink-0">
          <button
            onClick={() => setIsEqModalOpen(true)}
            className={`p-2 rounded-full transition-all relative flex-shrink-0 cursor-pointer ${
              isEqEnabled ? 'text-[#bf5af2] bg-[#bf5af2]/15' : 'text-white/55 hover:text-white hover:bg-white/[0.07]'
            }`}
            title={`Equalizer (${isEqEnabled ? eqPreset : 'Bypassed'})`}
          >
            <Sliders className="w-4 h-4" />
          </button>

          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] ring-1 ring-white/[0.08] text-[11px] text-white/60 flex-shrink-0">
            <Laptop className="w-3.5 h-3.5 text-[#bf5af2]" />
            <span className="truncate max-w-[85px]">Melody</span>
          </div>

          <div className="flex items-center gap-2 group/vol">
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

            <div className="relative w-20 h-3 flex items-center cursor-pointer">
              <div className="w-full h-[3.5px] bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white/85 group-hover/vol:bg-[#bf5af2] rounded-full transition-colors"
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
            onClick={() => setIsNowPlayingOpen(true)}
            disabled={!currentSong}
            className="p-2 rounded-full text-white/55 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-20 cursor-pointer"
            title="Expand Now Playing"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
};
