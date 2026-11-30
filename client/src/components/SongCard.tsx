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
      className="group relative p-3 ios-glass-card rounded-[20px] cursor-pointer flex flex-col"
    >
      <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.04] mb-3 shadow-lg shadow-black/30 ring-1 ring-white/[0.1]">
        <img
          src={getFullCoverUrl(song.cover_url)}
          alt={song.title}
          loading="lazy"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (!target.src.includes('melody-chi-nine.vercel.app')) {
              target.src = `https://melody-chi-nine.vercel.app${song.cover_url?.startsWith('/') ? '' : '/'}${song.cover_url}`;
            } else {
              target.src = '/Melody-Logo-512.png';
            }
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Floating iOS Frosted White Play Button */}
        <div
          className={`absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-white/95 hover:bg-white active:scale-95 text-[#09090d] backdrop-blur-md flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all duration-300 ${
            isCurrent
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-90 translate-y-2 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0'
          }`}
        >
          {isCurrent && isLoadingTrack ? (
            <Loader2 className="w-4 h-4 text-[#09090d] animate-spin" />
          ) : isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 fill-[#09090d]" />
          ) : (
            <Play className="w-4 h-4 fill-[#09090d] ml-0.5" />
          )}
        </div>

        {/* Top-Left Add to Playlist Trigger */}
        {onAddToPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            className="absolute top-2 left-2 p-1.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:scale-110 hover:bg-black/70 backdrop-blur-xl ring-1 ring-white/15 transition-all shadow-md"
            title="Add to Playlist"
          >
            <ListPlus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-col px-0.5">
        <span
          className={`text-[13px] font-semibold tracking-[-0.01em] truncate transition-colors ${
            isCurrent ? 'text-[#d896ff]' : 'text-white'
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
          className="text-[11px] text-white/55 hover:text-white truncate mt-0.5 font-medium cursor-pointer transition-colors"
        >
          {song.artist}
        </span>
      </div>
    </div>
  );
};
