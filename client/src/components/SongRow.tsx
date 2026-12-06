import React from 'react';
import { Play, Pause, Heart, Loader2, ListPlus, Trash2 } from 'lucide-react';
import { Song } from '../types';
import { usePlayer } from '../context/PlayerContext';
import { getFullCoverUrl, prewarmSongs } from '../services/api';

interface SongRowProps {
  index: number;
  song: Song;
  queueContext?: Song[];
  onSelectArtist?: (artist: string) => void;
  onAddToPlaylist?: (song: Song) => void;
  onRemoveFromPlaylist?: (song: Song) => void;
}

function formatDuration(sec: number): string {
  if (!sec || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const SongRow: React.FC<SongRowProps> = ({
  index,
  song,
  queueContext,
  onSelectArtist,
  onAddToPlaylist,
  onRemoveFromPlaylist,
}) => {
  const {
    currentSong,
    isPlaying,
    isLoadingTrack,
    playSong,
    togglePlay,
    favourites,
    toggleFavourite,
  } = usePlayer();

  const isCurrent = currentSong?.id === song.id;
  const isLiked = favourites.has(song.id);

  const handleRowClick = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(song, queueContext);
    }
  };

  return (
    <div
      onClick={handleRowClick}
      onMouseEnter={() => prewarmSongs([song.id])}
      onTouchStart={() => prewarmSongs([song.id])}
      className={`group flex items-center justify-between px-2.5 sm:px-3.5 py-2.5 rounded-[18px] cursor-pointer transition-all ${
        isCurrent
          ? 'bg-white/[0.09] ring-1 ring-[#d4f458]/30'
          : 'hover:bg-white/[0.05]'
      }`}
    >
      <div className="flex items-center gap-3 sm:gap-3.5 flex-1 min-w-0">
        {/* Desktop Index / Playing Equalizer */}
        <div className="hidden sm:flex w-6 items-center justify-center text-xs tabular-nums text-[#646470]">
          {isCurrent && isLoadingTrack ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#d4f458]" />
          ) : isCurrent && isPlaying ? (
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-full bg-[#d4f458] rounded-full animate-pulse" />
              <span className="w-0.5 h-2/3 bg-[#d4f458] rounded-full animate-pulse delay-75" />
              <span className="w-0.5 h-4/5 bg-[#d4f458] rounded-full animate-pulse delay-150" />
            </span>
          ) : (
            <span className={isCurrent ? 'text-[#d4f458] font-semibold' : ''}>{index + 1}</span>
          )}
        </div>

        {/* Rounded-Square Artwork matching Reference Mockup */}
        <img
          src={getFullCoverUrl(song.cover_url)}
          alt={song.title}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
          }}
          className="w-12 h-12 sm:w-11 sm:h-11 rounded-[13px] object-cover shadow-md ring-1 ring-white/10 flex-shrink-0"
        />

        <div className="flex flex-col min-w-0 pr-2">
          <span
            className={`text-[14px] font-semibold tracking-[-0.015em] truncate ${
              isCurrent ? 'text-[#d4f458]' : 'text-white'
            }`}
          >
            {song.title}
          </span>
          <span
            onClick={(e) => {
              if (onSelectArtist) {
                e.stopPropagation();
                onSelectArtist(song.artist);
              }
            }}
            className="text-xs text-[#9a9aa6] truncate hover:text-white cursor-pointer transition-colors mt-0.5"
          >
            {song.artist} <span className="text-[#646470]">· {formatDuration(song.duration_seconds)}</span>
          </span>
        </div>
      </div>

      {/* Desktop Album */}
      <div className="hidden lg:block w-1/4 truncate text-xs text-[#646470] font-medium pr-4">
        {song.album || 'Single'}
      </div>

      {/* Right Actions + Circular Play Button matching Mockup */}
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(song);
          }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white/45 hover:text-white hover:bg-white/[0.07] transition-all cursor-pointer"
          title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#d4f458] text-[#d4f458]' : ''}`} />
        </button>

        {onAddToPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/45 hover:text-white hover:bg-white/[0.07] transition-all cursor-pointer"
            title="Add to Playlist"
          >
            <ListPlus className="w-4 h-4" />
          </button>
        )}

        {onRemoveFromPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveFromPlaylist(song);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/45 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
            title="Remove from Playlist"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        {/* Signature Circular Play Circle on Right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleRowClick();
          }}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
            isCurrent
              ? 'bg-[#d4f458] text-[#0b0b0f]'
              : 'bg-[#1c1c24] hover:bg-[#272733] border border-white/[0.07] text-white'
          }`}
          title={isCurrent && isPlaying ? 'Pause' : 'Play'}
        >
          {isCurrent && isLoadingTrack ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isCurrent && isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
};
