import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, Heart, CheckCircle2, Clock, Check, Loader2, ListPlus } from 'lucide-react';
import { Song } from '../types';
import { usePlayer } from '../context/PlayerContext';
import { getFullCoverUrl, fetchSongs } from '../services/api';
import { isArtistMatch } from '../App';

interface ArtistViewProps {
  artistName: string;
  songs: Song[];
  onBack?: () => void;
  onAddToPlaylist?: (song: Song) => void;
}

const ARTIST_METADATA: Record<string, { banner: string; avatar: string; listeners: string; bio: string; rank: string }> = {
  'Sai Abhyankkar': {
    banner: 'linear-gradient(180deg, rgba(168, 85, 247, 0.72) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/covers/sai-abhyankkar-avatar.jpg',
    listeners: '14,820,000',
    bio: 'Sai Abhyankkar is an Indian music composer, singer, and multi-instrumentalist behind viral Think Indie anthems Katchi Sera, Aasa Kooda, Sithira Puthiri, Vizhi Veekura, and blockbuster Tamil, Telugu & Malayalam soundtracks.',
    rank: '#1 in South Indie & Film Music',
  },
  'The Weeknd': {
    banner: 'linear-gradient(180deg, rgba(140, 40, 160, 0.7) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/covers/the-weeknd-avatar.jpg',
    listeners: '108,412,891',
    bio: 'Abel Makkonen Tesfaye, known professionally as The Weeknd, is a Canadian singer, songwriter, and record producer known for his sonic versatility and dark lyricism.',
    rank: '#1 in the world',
  },
  'Lana Del Rey': {
    banner: 'linear-gradient(180deg, rgba(110, 60, 150, 0.7) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/covers/lana-collection.jpg',
    listeners: '62,941,200',
    bio: 'Elizabeth Woolridge Grant, known professionally as Lana Del Rey, is an American singer-songwriter recognized for her cinematic glamour and melancholic romance.',
    rank: '#18 in the world',
  },
  'Ariana Grande': {
    banner: 'linear-gradient(180deg, rgba(160, 80, 180, 0.7) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/covers/ariana-positions-mvrzwtf6.jpg',
    listeners: '94,182,310',
    bio: 'Ariana Grande-Butera is an American singer, songwriter, and actress celebrated for her four-octave vocal range and iconic pop and R&B hits.',
    rank: '#3 in the world',
  },
  'Sidhu Moose Wala': {
    banner: 'linear-gradient(180deg, rgba(180, 70, 70, 0.7) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/covers/desi-295-mvs26s80.jpg',
    listeners: '21,500,400',
    bio: 'Shubhdeep Singh Sidhu, known as Sidhu Moose Wala, was an iconic Punjabi singer, rapper, and songwriter whose fearless style revolutionized Punjabi music globally.',
    rank: '#1 in Punjabi Music',
  },
  'Yo Yo Honey Singh': {
    banner: 'linear-gradient(180deg, rgba(190, 120, 40, 0.7) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/covers/desi-desi-kalakaar-mvs2csms.jpg',
    listeners: '18,920,000',
    bio: 'Hirdesh Singh, known as Yo Yo Honey Singh, is an Indian music producer, rapper, and pop singer who pioneered the modern Indian hip-hop and pop era.',
    rank: '#1 in Desi Pop',
  },
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const ArtistView: React.FC<ArtistViewProps> = ({ artistName, songs, onAddToPlaylist }) => {
  const {
    currentSong,
    isPlaying,
    isLoadingTrack,
    playSong,
    togglePlay,
    favourites,
    toggleFavourite,
  } = usePlayer();

  const [isFollowing, setIsFollowing] = useState(false);
  const [fetchedArtistSongs, setFetchedArtistSongs] = useState<Song[]>([]);
  const [showAll, setShowAll] = useState(true);

  // Automatically fetch complete artist discography directly from PostgreSQL
  useEffect(() => {
    let isMounted = true;
    setFetchedArtistSongs([]);
    fetchSongs(artistName, '', 500).then((res) => {
      if (isMounted && res && res.length > 0) {
        setFetchedArtistSongs(res);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [artistName]);

  const artistSongs = useMemo(() => {
    const mergedMap = new Map<number, Song>();
    const lowerTarget = artistName.toLowerCase().trim();
    const matchesTrack = (s: Song) => {
      if (isArtistMatch(s.artist, artistName)) return true;
      // Only match title if explicitly credited as featured/with artist
      const tl = (s.title || '').toLowerCase();
      return (
        lowerTarget.length >= 4 &&
        (tl.includes(`with ${lowerTarget}`) || tl.includes(`feat. ${lowerTarget}`) || tl.includes(`feat ${lowerTarget}`) || tl.includes(`ft. ${lowerTarget}`))
      );
    };

    songs.forEach((s) => {
      if (matchesTrack(s)) mergedMap.set(s.id, s);
    });
    fetchedArtistSongs.forEach((s) => {
      if (matchesTrack(s)) mergedMap.set(s.id, s);
    });

    return Array.from(mergedMap.values());
  }, [songs, fetchedArtistSongs, artistName]);

  const meta = ARTIST_METADATA[artistName] || {
    banner: 'linear-gradient(180deg, rgba(88, 28, 135, 0.7) 0%, rgba(18, 18, 18, 1) 100%)',
    avatar: '/Melody-Logo-512.png',
    listeners: '4,520,100',
    bio: `${artistName} is featured on Melody Studio Streaming.`,
    rank: 'Featured Artist',
  };

  const isCurrentArtistPlaying = currentSong && artistSongs.some((s) => s.id === currentSong.id) && isPlaying;

  const handlePlayArtist = () => {
    if (isCurrentArtistPlaying) {
      togglePlay();
    } else if (artistSongs.length > 0) {
      playSong(artistSongs[0], artistSongs);
    }
  };

  const visibleSongs = showAll ? artistSongs : artistSongs.slice(0, 10);

  return (
    <div className="space-y-6 animate-fade-in pb-16 select-none">
      {/* 1. iOS Frosted Glass Artist Hero Banner */}
      <div className="relative rounded-[28px] overflow-hidden ios-glass-card p-5 sm:p-8 md:p-10 min-h-[210px] sm:min-h-[260px] flex flex-col justify-end">
        <div
          className="absolute inset-0 bg-cover bg-center scale-125 blur-[70px] opacity-35 pointer-events-none"
          style={{ backgroundImage: `url(${meta.avatar})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090a10]/90 via-[#090a10]/35 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end text-center sm:text-left gap-4 sm:gap-6">
          <img
            src={meta.avatar}
            alt={artistName}
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
            }}
            className="w-24 h-24 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full object-cover shadow-2xl ring-2 ring-white/20 flex-shrink-0"
          />

          <div className="space-y-1.5 sm:space-y-2">
            <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 px-2.5 py-0.5 rounded-full bg-[#a855f7]/15 backdrop-blur-md ring-1 ring-[#a855f7]/30 text-[11px] font-semibold text-[#c084fc]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#c084fc]" />
              Verified Artist
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em] break-words">
              {artistName}
            </h1>

            <p className="text-xs sm:text-sm text-white/55 font-medium tabular-nums">
              {meta.listeners} monthly listeners &bull; <span className="text-white/90 font-semibold">{meta.rank}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 2. Action Bar */}
      <div className="flex items-center gap-3 pt-1 flex-wrap">
        <button
          onClick={handlePlayArtist}
          disabled={artistSongs.length === 0}
          className="h-11 px-6 rounded-full bg-[#a855f7] hover:bg-[#9333ea] hover:scale-[1.03] active:scale-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(168,85,247,0.25)] transition-all disabled:opacity-40 cursor-pointer"
          title={isCurrentArtistPlaying ? 'Pause' : 'Play'}
        >
          {isCurrentArtistPlaying ? (
            <>
              <Pause className="w-4 h-4 fill-white" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white ml-0.5" />
              <span>Play</span>
            </>
          )}
        </button>

        <button
          onClick={() => setIsFollowing(!isFollowing)}
          className={`h-11 px-5 rounded-full text-xs font-semibold tracking-wide ios-glass-pill active:scale-95 cursor-pointer ${
            isFollowing
              ? 'bg-[#a855f7]/15 text-[#c084fc] border-[#a855f7]/35'
              : 'text-white/85 hover:text-white'
          }`}
        >
          {isFollowing ? (
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#c084fc]" /> Following
            </span>
          ) : (
            'Follow'
          )}
        </button>
      </div>

      {/* 3. Popular Tracks Table */}
      <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Popular</h2>

        {/* Table Header */}
        <div className="grid grid-cols-[28px_1fr_auto] md:grid-cols-[40px_4fr_3fr_1fr_100px] px-3 sm:px-4 py-2 border-b border-white/10 text-xs font-semibold text-[#b3b3b3] uppercase tracking-wider">
          <span className="text-center">#</span>
          <span>Title</span>
          <span className="hidden md:block">Album</span>
          <span className="hidden md:block text-right">Plays</span>
          <span className="text-right flex items-center justify-end">
            <Clock className="w-4 h-4" />
          </span>
        </div>

        {/* Track Rows */}
        <div className="space-y-1">
          {visibleSongs.map((song, idx) => {
            const isSongCurrent = currentSong?.id === song.id;
            const isLiked = favourites.has(song.id);

            // Realistic formatted fake play count
            const fakePlays = ((idx + 1) * 38472910 + (song.id * 148293)).toLocaleString();

            return (
              <div
                key={song.id}
                onClick={() => {
                  if (isSongCurrent) {
                    togglePlay();
                  } else {
                    playSong(song, artistSongs);
                  }
                }}
                className={`group grid grid-cols-[28px_1fr_auto] md:grid-cols-[40px_4fr_3fr_1fr_100px] items-center px-3 sm:px-4 py-2 sm:py-2.5 rounded-[16px] cursor-pointer transition-colors ${
                  isSongCurrent ? 'bg-white/[0.1] ring-1 ring-[#a855f7]/30' : 'hover:bg-white/[0.06]'
                }`}
              >
                {/* Index / Play Icon / Equalizer */}
                <div className="flex items-center justify-center text-xs font-mono text-white/45">
                  {isSongCurrent && isLoadingTrack ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c084fc]" />
                  ) : isSongCurrent && isPlaying ? (
                    <span className="flex items-end gap-0.5 h-3">
                      <span className="w-0.5 h-full bg-[#a855f7] rounded-full animate-pulse"></span>
                      <span className="w-0.5 h-2/3 bg-[#a855f7] rounded-full animate-pulse delay-75"></span>
                      <span className="w-0.5 h-4/5 bg-[#a855f7] rounded-full animate-pulse delay-150"></span>
                    </span>
                  ) : (
                    <span className={`group-hover:hidden ${isSongCurrent ? 'text-[#c084fc] font-bold' : ''}`}>
                      {idx + 1}
                    </span>
                  )}
                  <span className="hidden group-hover:block text-[#c084fc]">
                    {isSongCurrent && isLoadingTrack ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c084fc]" />
                    ) : isSongCurrent && isPlaying ? (
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                  </span>
                </div>

                {/* Title & Cover */}
                <div className="flex items-center gap-3.5 min-w-0 pr-4">
                  <img
                    src={getFullCoverUrl(song.cover_url)}
                    alt={song.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                    }}
                    className="w-10 h-10 rounded-[11px] object-cover shadow-md flex-shrink-0"
                  />
                  <div className="flex flex-col truncate">
                    <span
                      className={`text-sm font-semibold truncate ${
                        isSongCurrent ? 'text-[#c084fc]' : 'text-white/95'
                      }`}
                    >
                      {song.title}
                    </span>
                    <span className="text-xs text-[#9a9aa6] truncate">{song.artist}</span>
                  </div>
                </div>

                {/* Album */}
                <div className="hidden md:block text-xs text-[#b3b3b3] truncate font-medium pr-4">
                  {song.album || 'Single'}
                </div>

                {/* Play Count */}
                <div className="hidden md:block text-xs font-mono text-[#b3b3b3] text-right">
                  {fakePlays}
                </div>

                {/* Actions: Like, Add to Playlist & Duration */}
                <div className="flex items-center justify-end gap-3">
                  {/* Like Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavourite(song);
                    }}
                    className="p-1 text-neutral-400 hover:text-white transition-colors"
                    title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isLiked ? 'fill-[#a855f7] text-[#c084fc]' : 'opacity-70 sm:opacity-0 group-hover:opacity-100'
                      }`}
                    />
                  </button>

                  {/* Add to Playlist Button */}
                  {onAddToPlaylist && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToPlaylist(song);
                      }}
                      className="p-1 text-neutral-400 hover:text-white transition-colors opacity-70 sm:opacity-0 group-hover:opacity-100"
                      title="Add to Playlist"
                    >
                      <ListPlus className="w-4 h-4" />
                    </button>
                  )}
                  <span className="text-xs font-mono text-[#b3b3b3]">
                    {formatDuration(song.duration_seconds)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* See More / See Less Button */}
        {artistSongs.length > 5 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] hover:text-white px-4 py-2 transition-colors"
          >
            {showAll ? 'Show Less' : `See More (${artistSongs.length} tracks)`}
          </button>
        )}
      </div>

      {/* 4. Discography Section */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.02em]">Discography</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {artistSongs.slice(0, 25).map((song) => (
            <div
              key={song.id}
              onClick={() => playSong(song, artistSongs)}
              className="group p-3 ios-glass-card rounded-[20px] cursor-pointer flex flex-col"
            >
              <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.04] mb-3 shadow-lg ring-1 ring-white/10">
                <img
                  src={getFullCoverUrl(song.cover_url)}
                  alt={song.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-[#a855f7] hover:bg-[#9333ea] text-white flex items-center justify-center shadow-xl opacity-0 scale-90 translate-y-2 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </div>
              </div>
              <span className="text-[13px] font-semibold text-white truncate">{song.title}</span>
              <span className="text-[11px] text-white/50 truncate mt-0.5">Single</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. About Section */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.02em]">About</h2>
        <div className="p-6 ios-glass-card rounded-[24px] space-y-4 max-w-2xl">
          <div className="flex items-center gap-4">
            <img
              src={meta.avatar}
              alt={artistName}
              className="w-14 h-14 rounded-full object-cover ring-1 ring-white/15 shadow-md"
            />
            <div>
              <div className="text-base font-bold text-white tracking-[-0.01em]">{artistName}</div>
              <div className="text-xs text-white/60 font-medium tabular-nums">{meta.listeners} monthly listeners</div>
            </div>
          </div>
          <p className="text-sm text-white/65 leading-relaxed">{meta.bio}</p>
        </div>
      </div>
    </div>
  );
};
