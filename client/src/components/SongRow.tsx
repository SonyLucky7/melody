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
      className={`group flex items-center justify-between px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl cursor-pointer transition-all ${
        isCurrent
          ? 'bg-white/[0.1] ring-1 ring-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
          : 'hover:bg-white/[0.06]'
      }`}
    >
      <div className="flex items-center gap-3 sm:gap-3.5 flex-1 min-w-0">
        {/* Track # or Play Button or Loading Spinner or Animated Equalizer */}
        <div className="w-6 flex items-center justify-center text-xs tabular-nums text-white/45">
          {isCurrent && isLoadingTrack ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#bf5af2]" />
          ) : isCurrent && isPlaying ? (
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-full bg-[#bf5af2] rounded-full animate-pulse"></span>
              <span className="w-0.5 h-2/3 bg-[#bf5af2] rounded-full animate-pulse delay-75"></span>
              <span className="w-0.5 h-4/5 bg-[#bf5af2] rounded-full animate-pulse delay-150"></span>
            </span>
          ) : (
            <span className={`group-hover:hidden ${isCurrent ? 'text-[#d896ff] font-semibold' : ''}`}>
              {index + 1}
            </span>
          )}
          <span className="hidden group-hover:block text-white">
            {isCurrent && isLoadingTrack ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
            ) : isCurrent && isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
          </span>
        </div>

        {/* Thumbnail & Track Info */}
        <img
          src={getFullCoverUrl(song.cover_url)}
          alt={song.title}
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
          }}
          className="w-10 h-10 rounded-[10px] object-cover shadow-md ring-1 ring-white/10 flex-shrink-0"
        />

        <div className="flex flex-col truncate pr-2">
          <span className={`text-[13.5px] font-semibold tracking-[-0.01em] truncate ${isCurrent ? 'text-[#d896ff]' : 'text-white'}`}>
            {song.title}
          </span>
          <span
            onClick={(e) => {
              if (onSelectArtist) {
                e.stopPropagation();
                onSelectArtist(song.artist);
              }
            }}
            className="text-xs text-white/55 truncate hover:text-white cursor-pointer transition-colors"
          >
            {song.artist}
          </span>
        </div>
      </div>

      {/* Album Name */}
      <div className="hidden md:block w-1/4 truncate text-xs text-white/45 font-medium pr-4">
        {song.album || 'Single'}
      </div>

      {/* Actions: Heart Like, Add to Playlist, & Duration */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(song);
          }}
          className="p-1.5 rounded-full text-white/45 hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer"
          title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        >
          <Heart
            className={`w-4 h-4 ${
              isLiked ? 'fill-rose-400 text-rose-400' : 'opacity-70 sm:opacity-0 group-hover:opacity-100'
            }`}
          />
        </button>

        {onAddToPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            className="p-1.5 rounded-full text-white/45 hover:text-white hover:bg-white/[0.08] transition-all opacity-70 sm:opacity-0 group-hover:opacity-100 cursor-pointer"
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
            className="p-1.5 rounded-full text-white/45 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            title="Remove from this Playlist"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        <span className="text-xs tabular-nums text-white/45 w-10 text-right">
          {formatDuration(song.duration_seconds)}
        </span>
      </div>
    </div>
  );
};
