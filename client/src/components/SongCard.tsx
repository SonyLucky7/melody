import React from 'react';
import { Play, Pause, Loader2, ListPlus } from 'lucide-react';
import { Song } from '../types';
import { usePlayer } from '../context/PlayerContext';
import { getFullCoverUrl, prewarmSongs } from '../services/api';

interface SongCardProps {
  song: Song;
  queueContext?: Song[];
  onSelectArtist?: (artist: string) => void;
  onAddToPlaylist?: (song: Song) => void;
}

export const SongCard: React.FC<SongCardProps> = ({ song, queueContext, onSelectArtist, onAddToPlaylist }) => {
  const {
    currentSong,
    isPlaying,
    isLoadingTrack,
    playSong,
    togglePlay,
  } = usePlayer();

  const isCurrent = currentSong?.id === song.id;

  const handleCardClick = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(song, queueContext);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      onMouseEnter={() => prewarmSongs([song.id])}
      onTouchStart={() => prewarmSongs([song.id])}
      className="group relative p-2.5 sm:p-3 ios-glass-card rounded-[20px] cursor-pointer flex flex-col"
    >
      <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.04] mb-2.5 shadow-lg shadow-black/30 ring-1 ring-white/[0.09]">
        <img
          src={getFullCoverUrl(song.cover_url)}
          alt={song.title}
          loading="lazy"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (!target.src.includes('Melody-Logo-512.png')) {
              target.src = '/Melody-Logo-512.png';
            }
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Acid-Lime / Frosted Play Circle */}
        <div
          className={`absolute bottom-2 right-2 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-200 ${
            isCurrent
              ? 'bg-[#d4f458] text-[#0b0b0f] opacity-100 scale-100'
              : 'bg-[#181820]/90 text-white border border-white/15 opacity-95 sm:opacity-0 sm:translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-[#d4f458] group-hover:text-[#0b0b0f]'
          }`}
        >
          {isCurrent && isLoadingTrack ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </div>

        {/* Always-tappable Add to Playlist trigger on mobile & hover on desktop */}
        {onAddToPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            className="absolute top-2 left-2 p-1.5 rounded-full bg-black/60 text-white opacity-90 sm:opacity-0 group-hover:opacity-100 hover:bg-black/80 backdrop-blur-xl ring-1 ring-white/15 transition-all cursor-pointer"
            title="Add to Playlist"
          >
            <ListPlus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-col px-0.5">
        <span
          className={`text-[13px] font-semibold tracking-[-0.01em] truncate transition-colors ${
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
          className="text-[11px] text-[#9a9aa6] hover:text-white truncate mt-0.5 font-medium cursor-pointer transition-colors"
        >
          {song.artist}
        </span>
      </div>
    </div>
  );
};
