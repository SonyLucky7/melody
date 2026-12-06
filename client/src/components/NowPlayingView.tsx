import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  ChevronLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Sliders,
  Disc3,
  AudioLines,
  Circle,
  ListMusic,
  AlignCenter,
  Share2,
  X,
  Loader2,
  Trash2,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getFullCoverUrl } from '../services/api';
import { fetchSongLyrics, findActiveLyricIndex, SongLyricsResult } from '../services/lyrics';

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatRemaining(current: number, total: number): string {
  if (!Number.isFinite(total) || total <= 0) return '0:00';
  const rem = Math.max(0, total - current);
  return `-${formatTime(rem)}`;
}

const VINYL_GROOVE_RADII = [
  189, 185, 182, 179, 176, 173, 170, 167,
  161, 158, 155, 152, 149, 146, 143, 140,
  134, 131, 128, 125, 122, 119, 116, 113,
  107, 104, 101, 98, 95, 92, 84,
];

export const NowPlayingView: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    isLoadingTrack,
    currentTime,
    duration,
    isShuffle,
    repeatMode,
    isRepeatOne,
    favourites,
    activeQueue,
    clearQueue,
    removeFromQueue,
    playFromQueue,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    toggleShuffle,
    toggleRepeat,
    toggleFavourite,
    isNowPlayingOpen,
    setIsNowPlayingOpen,
    nowPlayingTheme,
    setNowPlayingTheme,
    nowPlayingTab,
    setNowPlayingTab,
    getAudioFrequencyData,
    isEqEnabled,
    setIsEqModalOpen,
  } = usePlayer();

  const [spectrumBars, setSpectrumBars] = useState<number[]>(new Array(38).fill(5));
  const [isHoveringSeek, setIsHoveringSeek] = useState(false);
  const [lyricsData, setLyricsData] = useState<SongLyricsResult>({ synced: [], plain: [], instrumental: false });
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const animFrameRef = useRef<number | null>(null);
  const smoothedRef = useRef<number[]>(new Array(38).fill(5));
  const activeLyricRef = useRef<HTMLDivElement | null>(null);

  // Fetch synced lyrics whenever current song changes while player is open
  useEffect(() => {
    if (!isNowPlayingOpen || !currentSong) return;
    let cancelled = false;
    setLoadingLyrics(true);
    fetchSongLyrics(currentSong.title, currentSong.artist, currentSong.duration_seconds).then((res) => {
      if (!cancelled) {
        setLyricsData(res);
        setLoadingLyrics(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isNowPlayingOpen, currentSong?.id]);

  // Active synced lyric index
  const activeLyricIdx = useMemo(
    () => findActiveLyricIndex(lyricsData.synced, currentTime),
    [lyricsData.synced, currentTime]
  );

  // Auto-scroll active lyric line in full Lyrics tab
  useEffect(() => {
    if (nowPlayingTab === 'lyrics' && activeLyricRef.current) {
      activeLyricRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIdx, nowPlayingTab]);

  // Smooth studio spectrum visualizer loop
  useEffect(() => {
    if (!isNowPlayingOpen || nowPlayingTab !== 'playing' || nowPlayingTheme !== 'radial') {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const BAR_COUNT = 38;
    const updateVisualizer = () => {
      const data = getAudioFrequencyData();
      const nextVals: number[] = [];

      if (data && isPlaying) {
        const usableLen = Math.floor(data.length * 0.72);
        const step = Math.max(1, Math.floor(usableLen / BAR_COUNT));
        for (let i = 0; i < BAR_COUNT; i++) {
          const mirrorIdx = Math.abs(i - (BAR_COUNT - 1) / 2);
          const binIdx = Math.min(data.length - 1, Math.floor(mirrorIdx * step * 1.4));
          const raw = (data[binIdx] || 0) / 255;
          const target = Math.max(5, Math.round(Math.pow(raw, 1.15) * 62));
          const prev = smoothedRef.current[i] || 5;
          const smooth = prev + (target - prev) * 0.28;
          smoothedRef.current[i] = smooth;
          nextVals.push(Math.round(smooth));
        }
      } else if (isPlaying) {
        const t = Date.now() / 310;
        for (let i = 0; i < BAR_COUNT; i++) {
          const dist = Math.abs(i - (BAR_COUNT - 1) / 2) / (BAR_COUNT / 2);
          const env = Math.max(0.22, 1 - dist * 0.72);
          const w1 = Math.sin(t * 1.3 + i * 0.36) * 0.5 + 0.5;
          const w2 = Math.cos(t * 2.1 - i * 0.24) * 0.5 + 0.5;
          const target = Math.max(5, Math.round((w1 * 0.6 + w2 * 0.4) * 52 * env));
          const prev = smoothedRef.current[i] || 5;
          const smooth = prev + (target - prev) * 0.22;
          smoothedRef.current[i] = smooth;
          nextVals.push(Math.round(smooth));
        }
      } else {
        for (let i = 0; i < BAR_COUNT; i++) {
          const prev = smoothedRef.current[i] || 5;
          const smooth = prev + (5 - prev) * 0.16;
          smoothedRef.current[i] = smooth;
          nextVals.push(Math.round(smooth));
        }
      }

      setSpectrumBars(nextVals);
      animFrameRef.current = requestAnimationFrame(updateVisualizer);
    };

    animFrameRef.current = requestAnimationFrame(updateVisualizer);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isNowPlayingOpen, nowPlayingTab, nowPlayingTheme, isPlaying, getAudioFrequencyData]);

  // Escape closes Now Playing
  useEffect(() => {
    if (!isNowPlayingOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsNowPlayingOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isNowPlayingOpen, setIsNowPlayingOpen]);

  if (!isNowPlayingOpen || !currentSong) return null;

  const coverUrl = getFullCoverUrl(currentSong.cover_url);
  const isLiked = favourites.has(currentSong.id);
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const currentIdxInQueue = activeQueue.findIndex((s) => s.id === currentSong.id);
  const upNextTracks =
    currentIdxInQueue >= 0 ? activeQueue.slice(currentIdxInQueue + 1) : activeQueue.filter((s) => s.id !== currentSong.id);

  // 3-line preview for Now Playing screen (matching center mockup)
  const previewLines = (() => {
    if (lyricsData.synced.length > 0) {
      const idx = Math.max(0, activeLyricIdx);
      return {
        prev: idx > 0 ? lyricsData.synced[idx - 1].text : '',
        curr: lyricsData.synced[idx]?.text || '',
        next: idx + 1 < lyricsData.synced.length ? lyricsData.synced[idx + 1].text : '',
      };
    }
    if (lyricsData.plain.length > 0) {
      const ratio = duration > 0 ? Math.min(0.95, currentTime / duration) : 0;
      const idx = Math.min(lyricsData.plain.length - 1, Math.floor(ratio * lyricsData.plain.length));
      return {
        prev: idx > 0 ? lyricsData.plain[idx - 1] : '',
        curr: lyricsData.plain[idx] || '',
        next: idx + 1 < lyricsData.plain.length ? lyricsData.plain[idx + 1] : '',
      };
    }
    return null;
  })();

  const handleShare = () => {
    const shareText = `Listening to ${currentSong.title} by ${currentSong.artist} on Melody`;
    if (navigator.share) {
      navigator.share({ title: currentSong.title, text: shareText, url: window.location.origin }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(`${shareText} — ${window.location.origin}`).catch(() => {});
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0b0b0f] overflow-hidden select-none animate-fade-in">
      {/* 1. Full-Bleed Blurred Album-Art Atmospheric Top Wash melting into #0b0b0f */}
      <div
        className="absolute inset-x-0 top-0 h-[68%] bg-cover bg-center scale-125 blur-[72px] saturate-[1.35] opacity-65 pointer-events-none transition-all duration-1000"
        style={{ backgroundImage: `url(${coverUrl})` }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(11,11,15,0.22) 0%, rgba(11,11,15,0.42) 34%, rgba(11,11,15,0.94) 64%, #0b0b0f 80%)',
        }}
      />

      {/* 2. Top Navigation Bar (Circular Back | Centered Title | Circular Heart) */}
      <header className="relative z-30 pt-[max(14px,env(safe-area-inset-top))] pb-2 px-5 sm:px-8 flex items-center justify-between max-w-2xl w-full mx-auto flex-shrink-0">
        <button
          onClick={() => setIsNowPlayingOpen(false)}
          className="w-10 h-10 rounded-full bg-white/[0.14] hover:bg-white/[0.22] backdrop-blur-xl border border-white/[0.14] text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer"
          title="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center min-w-0 px-3">
          <span className="text-[15px] font-semibold text-white tracking-[-0.015em]">
            {nowPlayingTab === 'queue' ? 'Your Queue' : nowPlayingTab === 'lyrics' ? 'Lyrics' : 'Now Playing'}
          </span>
          {nowPlayingTab === 'playing' && (
            <div className="flex items-center gap-1 mt-1.5 bg-black/30 p-0.5 rounded-full border border-white/[0.1] backdrop-blur-xl">
              {[
                { id: 'cover' as const, label: 'Art', icon: Circle },
                { id: 'vinyl' as const, label: 'Vinyl', icon: Disc3 },
                { id: 'radial' as const, label: 'Wave', icon: AudioLines },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setNowPlayingTheme(id)}
                  className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                    nowPlayingTheme === id
                      ? 'bg-[#d4f458] text-[#0b0b0f]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  <Icon className="w-2.5 h-2.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => toggleFavourite(currentSong)}
          className={`w-10 h-10 rounded-full backdrop-blur-xl border flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
            isLiked
              ? 'bg-[#d4f458]/20 border-[#d4f458]/50 text-[#d4f458]'
              : 'bg-white/[0.14] hover:bg-white/[0.22] border-white/[0.14] text-white'
          }`}
          title={isLiked ? 'Remove from Liked' : 'Save to Liked'}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#d4f458] text-[#d4f458]' : ''}`} />
        </button>
      </header>

      {/* 3. Main Stage Content based on Tab */}
      {nowPlayingTab === 'playing' && (
        <div className="relative z-20 flex-1 min-h-0 flex flex-col justify-between max-w-xl w-full mx-auto px-6 pb-2">
          {/* Centerpiece Artwork / Vinyl / Spectrum */}
          <div className="flex-1 min-h-0 flex items-center justify-center py-2">
            {nowPlayingTheme === 'cover' && (
              <div
                className={`relative aspect-square w-[min(35vh,68vw)] max-w-[310px] rounded-full overflow-hidden transition-all duration-700 ease-out ring-2 ring-white/[0.16] ${
                  isPlaying
                    ? 'scale-100 shadow-[0_28px_80px_rgba(0,0,0,0.75)]'
                    : 'scale-[0.94] shadow-[0_18px_48px_rgba(0,0,0,0.55)]'
                }`}
              >
                <img
                  key={`circle-cover-${currentSong.id}`}
                  src={coverUrl}
                  alt={currentSong.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {nowPlayingTheme === 'vinyl' && (
              <div className="relative w-[min(36vh,70vw)] h-[min(36vh,70vw)] max-w-[315px] max-h-[315px] flex items-center justify-center">
                <div className="absolute inset-3 rounded-full bg-black/80 blur-2xl translate-y-4 pointer-events-none" />
                <div
                  className="relative w-[92%] h-[92%] rounded-full p-[5px] flex items-center justify-center shadow-[0_24px_65px_rgba(0,0,0,0.92)]"
                  style={{
                    background:
                      'linear-gradient(145deg, rgba(212,244,88,0.25) 0%, rgba(40,40,46,0.9) 45%, rgba(14,14,18,0.98) 100%)',
                  }}
                >
                  <div
                    className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-[#0c0c0e]"
                    style={{
                      animation: 'spin 11s linear infinite',
                      animationPlayState: isPlaying ? 'running' : 'paused',
                    }}
                  >
                    <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                      <circle cx="200" cy="200" r="199" fill="#0d0d11" />
                      {VINYL_GROOVE_RADII.map((r, idx) => (
                        <circle
                          key={r}
                          cx="200"
                          cy="200"
                          r={r}
                          fill="none"
                          stroke={idx % 3 === 0 ? 'rgba(255,255,255,0.065)' : 'rgba(255,255,255,0.03)'}
                          strokeWidth={r === 84 ? '1.1' : '0.65'}
                        />
                      ))}
                    </svg>
                    <div className="relative w-[40%] h-[40%] rounded-full overflow-hidden z-10 ring-2 ring-black/80">
                      <img
                        src={coverUrl}
                        alt={currentSong.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="absolute w-3.5 h-3.5 rounded-full z-30 bg-[#0b0b0f] ring-2 ring-white/25" />
                </div>
              </div>
            )}

            {nowPlayingTheme === 'radial' && (
              <div className="flex flex-col items-center justify-center gap-6 w-full max-w-md">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden shadow-2xl ring-2 ring-[#d4f458]/30">
                  <img
                    src={coverUrl}
                    alt={currentSong.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-full px-2">
                  <div className="h-16 sm:h-20 flex items-end justify-center gap-[3px] sm:gap-[5px]">
                    {spectrumBars.map((h, i) => (
                      <div
                        key={i}
                        className="w-[3px] sm:w-[4px] rounded-full transition-[height] duration-75"
                        style={{
                          height: `${Math.max(4, h)}px`,
                          background: 'linear-gradient(to top, rgba(212,244,88,0.22) 0%, #d4f458 75%, #ffffff 100%)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Centered Title, Artist & Live 3-Line Synced Lyrics Preview */}
          <div className="text-center space-y-1.5 mb-3">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-white tracking-[-0.025em] truncate px-2">
              {currentSong.title}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#9a9aa6] truncate px-4">
              {currentSong.artist}
            </p>

            {/* 3-Line Synced Lyrics Preview (Tap to expand Lyrics tab) */}
            <div
              onClick={() => setNowPlayingTab('lyrics')}
              className="mt-3 pt-2 pb-1 px-2 min-h-[68px] flex flex-col items-center justify-center gap-1 cursor-pointer group"
              title="Tap for full synced lyrics"
            >
              {loadingLyrics ? (
                <span className="text-xs text-white/30">Fetching lyrics...</span>
              ) : previewLines ? (
                <>
                  <p className="text-xs text-white/25 truncate max-w-full min-h-[16px]">
                    {previewLines.prev}
                  </p>
                  <p className="text-[14px] sm:text-[15px] font-semibold text-white truncate max-w-full tracking-[-0.01em] group-hover:text-[#d4f458] transition-colors">
                    {previewLines.curr}
                  </p>
                  <p className="text-xs text-white/25 truncate max-w-full min-h-[16px]">
                    {previewLines.next}
                  </p>
                </>
              ) : lyricsData.instrumental ? (
                <p className="text-xs text-white/40">Instrumental · 320 kbps Studio Audio</p>
              ) : (
                <p className="text-xs text-white/30 group-hover:text-white/55 transition-colors">
                  {currentSong.album || 'Melody Studio Audio'} · Tap for lyrics &amp; details
                </p>
              )}
            </div>
          </div>

          {/* Acid-Lime Progress Scrubber + Elapsed / Remaining Timestamps */}
          <div className="space-y-1.5 mb-4">
            <div
              className="relative h-5 flex items-center cursor-pointer"
              onMouseEnter={() => setIsHoveringSeek(true)}
              onMouseLeave={() => setIsHoveringSeek(false)}
            >
              <div className={`w-full rounded-full overflow-hidden bg-white/15 transition-all ${isHoveringSeek ? 'h-[6px]' : 'h-[4px]'}`}>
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
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                aria-label="Seek audio position"
              />
              <div
                className="absolute w-3.5 h-3.5 bg-[#d4f458] rounded-full shadow-[0_0_12px_rgba(212,244,88,0.7)] pointer-events-none -translate-x-1/2"
                style={{ left: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-[#8e8e98]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatRemaining(currentTime, duration)}</span>
            </div>
          </div>

          {/* Primary Transport Row (Shuffle | Prev | Large Lime Play/Pause | Next | Queue) */}
          <div className="flex items-center justify-between max-w-sm w-full mx-auto mb-3">
            <button
              onClick={toggleShuffle}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isShuffle ? 'text-[#d4f458] bg-[#d4f458]/15' : 'text-white/55 hover:text-white'
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-[18px] h-[18px]" />
            </button>

            <button
              onClick={prevTrack}
              className="w-12 h-12 rounded-full bg-[#1a1a22] hover:bg-[#24242f] border border-white/[0.08] text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer"
              title="Previous"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>

            <button
              onClick={togglePlay}
              className="w-[66px] h-[66px] rounded-full bg-[#d4f458] hover:bg-[#c6e845] active:scale-95 text-[#0b0b0f] flex items-center justify-center shadow-[0_0_32px_rgba(212,244,88,0.38)] transition-all cursor-pointer"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isLoadingTrack ? (
                <Loader2 className="w-7 h-7 animate-spin text-[#0b0b0f]" />
              ) : isPlaying ? (
                <Pause className="w-7 h-7 fill-[#0b0b0f] text-[#0b0b0f]" />
              ) : (
                <Play className="w-7 h-7 fill-[#0b0b0f] text-[#0b0b0f] ml-0.5" />
              )}
            </button>

            <button
              onClick={nextTrack}
              className="w-12 h-12 rounded-full bg-[#1a1a22] hover:bg-[#24242f] border border-white/[0.08] text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer"
              title="Next"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>

            <button
              onClick={() => setNowPlayingTab('queue')}
              className="w-10 h-10 rounded-full text-white/55 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition-all cursor-pointer"
              title="Up Next Queue"
            >
              <ListMusic className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Secondary Compact Frosted Utility Strip (Repeat · Equalizer · Share) */}
          <div className="flex items-center justify-center gap-2 mb-1">
            <button
              onClick={toggleRepeat}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer border ${
                repeatMode !== 'off'
                  ? 'bg-[#d4f458]/15 border-[#d4f458]/40 text-[#d4f458]'
                  : 'bg-white/[0.05] border-white/[0.08] text-white/60 hover:text-white'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>{isRepeatOne ? 'Repeat 1' : repeatMode === 'all' ? 'Repeat All' : 'Repeat'}</span>
            </button>

            <button
              onClick={() => setIsEqModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer border ${
                isEqEnabled
                  ? 'bg-[#d4f458]/15 border-[#d4f458]/40 text-[#d4f458]'
                  : 'bg-white/[0.05] border-white/[0.08] text-white/60 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>EQ</span>
            </button>

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-white transition-all cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedShare ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: YOUR QUEUE (Inspired by Liquid Audio Left Screen) */}
      {nowPlayingTab === 'queue' && (
        <div className="relative z-20 flex-1 min-h-0 flex flex-col max-w-xl w-full mx-auto px-5 pt-2 pb-2 overflow-hidden">
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8e98]">Up Next</p>
              <h2 className="text-xl font-bold text-white tracking-[-0.02em]">
                {upNextTracks.length} {upNextTracks.length === 1 ? 'track' : 'tracks'} waiting
              </h2>
            </div>
            {upNextTracks.length > 0 && (
              <button
                onClick={clearQueue}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-xs font-medium text-white/75 hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>

          {/* Highlighted Currently Playing Card */}
          <div className="p-3 rounded-[20px] bg-white/[0.09] border border-[#d4f458]/30 flex items-center gap-3 mb-3 flex-shrink-0">
            <img
              src={coverUrl}
              alt={currentSong.title}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
              }}
              className="w-12 h-12 rounded-[12px] object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#d4f458]">Now Playing</div>
              <div className="text-sm font-semibold text-white truncate">{currentSong.title}</div>
              <div className="text-xs text-[#9a9aa6] truncate">{currentSong.artist}</div>
            </div>
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-[#d4f458] text-[#0b0b0f] flex items-center justify-center flex-shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-[#0b0b0f]" /> : <Play className="w-4 h-4 fill-[#0b0b0f] ml-0.5" />}
            </button>
          </div>

          {/* Scrollable Up Next Cards */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {upNextTracks.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#8e8e98]">
                Queue is clear. Play any playlist or track to fill Up Next.
              </div>
            ) : (
              upNextTracks.slice(0, 60).map((s) => (
                <div
                  key={`q-${s.id}`}
                  onClick={() => playFromQueue(s)}
                  className="flex items-center gap-3 p-2.5 rounded-[18px] bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.07] cursor-pointer transition-all"
                >
                  <img
                    src={getFullCoverUrl(s.cover_url)}
                    alt={s.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                    }}
                    className="w-11 h-11 rounded-[11px] object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-white truncate">{s.title}</div>
                    <div className="text-[11px] text-[#9a9aa6] truncate">{s.artist}</div>
                  </div>
                  <span className="text-[11px] tabular-nums text-[#8e8e98] mr-1">
                    {formatTime(s.duration_seconds)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromQueue(s.id);
                    }}
                    className="p-1.5 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Remove from queue"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FULL SYNCED LYRICS (Inspired by Liquid Audio Right Screen) */}
      {nowPlayingTab === 'lyrics' && (
        <div className="relative z-20 flex-1 min-h-0 flex flex-col max-w-xl w-full mx-auto px-5 pt-2 pb-2 overflow-hidden">
          {/* Compact Top Mini-Card */}
          <div className="p-2.5 rounded-[20px] bg-white/[0.08] border border-white/[0.1] flex items-center gap-3 mb-4 flex-shrink-0">
            <img
              src={coverUrl}
              alt={currentSong.title}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
              }}
              className="w-11 h-11 rounded-[11px] object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white truncate">{currentSong.title}</div>
              <div className="text-xs text-[#9a9aa6] truncate">{currentSong.artist}</div>
            </div>
            <button
              onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-[#d4f458] text-[#0b0b0f] flex items-center justify-center flex-shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-[#0b0b0f]" /> : <Play className="w-4 h-4 fill-[#0b0b0f] ml-0.5" />}
            </button>
          </div>

          {/* Scrollable Synced Lyrics Body */}
          <div className="flex-1 overflow-y-auto px-2 py-6 space-y-5 text-center no-scrollbar">
            {loadingLyrics ? (
              <div className="py-16 flex flex-col items-center gap-3 text-[#9a9aa6]">
                <Loader2 className="w-6 h-6 animate-spin text-[#d4f458]" />
                <span className="text-xs">Loading synchronized lyrics...</span>
              </div>
            ) : lyricsData.synced.length > 0 ? (
              lyricsData.synced.map((line, i) => {
                const isActive = i === activeLyricIdx;
                return (
                  <div
                    key={`${line.timeSec}-${i}`}
                    ref={isActive ? activeLyricRef : null}
                    onClick={() => seek(line.timeSec)}
                    className={`cursor-pointer transition-all duration-300 leading-snug ${
                      isActive
                        ? 'text-xl sm:text-2xl font-bold text-white scale-[1.03] drop-shadow-[0_0_20px_rgba(255,255,255,0.28)]'
                        : Math.abs(i - activeLyricIdx) === 1
                        ? 'text-base sm:text-lg font-medium text-white/45'
                        : 'text-sm sm:text-base font-medium text-white/22 hover:text-white/50'
                    }`}
                  >
                    {line.text}
                  </div>
                );
              })
            ) : lyricsData.plain.length > 0 ? (
              lyricsData.plain.map((line, i) => (
                <p key={i} className="text-base sm:text-lg font-medium text-white/80 leading-relaxed">
                  {line}
                </p>
              ))
            ) : (
              <div className="py-16 text-center space-y-2">
                <AlignCenter className="w-8 h-8 text-white/25 mx-auto" />
                <p className="text-sm font-medium text-white/75">
                  {lyricsData.instrumental ? 'Instrumental Track' : 'Synced lyrics not available for this track'}
                </p>
                <p className="text-xs text-[#8e8e98]">
                  Streaming in 320 kbps Studio Audio on Melody
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Bottom 3-Tab Switcher inside Now Playing (Queue | Now Playing | Lyrics) */}
      <div className="relative z-30 pb-[max(14px,env(safe-area-inset-bottom))] pt-2 px-6 max-w-md w-full mx-auto flex-shrink-0">
        <div className="flex items-center justify-around ios-glass-dock rounded-full py-1.5 px-2">
          {[
            { id: 'queue' as const, label: 'Queue', icon: ListMusic },
            { id: 'playing' as const, label: 'Now Playing', icon: Play },
            { id: 'lyrics' as const, label: 'Lyrics', icon: AlignCenter },
          ].map(({ id, label, icon: Icon }) => {
            const active = nowPlayingTab === id;
            return (
              <button
                key={id}
                onClick={() => setNowPlayingTab(id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active ? 'bg-[#d4f458] text-[#0b0b0f]' : 'text-white/60 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
