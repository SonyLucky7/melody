import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { PlayerBar } from './components/PlayerBar';
import { SongCard } from './components/SongCard';
import { SongRow } from './components/SongRow';
import { ArtistView } from './components/ArtistView';
import { ActivationModal } from './components/ActivationModal';
import { DeviceModal } from './components/DeviceModal';
import { EqualizerModal } from './components/EqualizerModal';
import { NowPlayingView } from './components/NowPlayingView';
import { HelpModal } from './components/HelpModal';
import { ProfileModal } from './components/ProfileModal';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';
import { DownloadModal } from './components/DownloadModal';
import { SupportModal } from './components/SupportModal';
import { SponsorModal } from './components/SponsorModal';
import { MelodyLogo } from './components/MelodyLogo';
import { usePlayer } from './context/PlayerContext';
import {
  fetchSongs,
  fetchPlaylists,
  fetchRecentlyPlayed,
  fetchFavourites,
  createPlaylist,
  deletePlaylist,
  removeSongFromPlaylist,
  fetchPlaylistSongs,
  getFullCoverUrl,
  getUserProfile,
  setUserProfile,
  clearUserProfile,
  fetchDevices,
  activateLicence,
  prewarmSongs,
  UserProfile,
} from './services/api';
import { Song, Playlist, ActiveDevice } from './types';
import {
  Search,
  Heart,
  Clock,
  Disc,
  Play,
  Pause,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  ArrowDownCircle,
  Laptop,
  LogOut,
  Copy,
  Check,
  User,
  HelpCircle,
  Plus,
  Home,
  Library,
  X,
  Headphones,
  ArrowUpRight,
  Trash2,
  ListMusic,
} from 'lucide-react';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// Curated Public Playlists always available to EVERYONE across mobile & desktop
export const PUBLIC_PLAYLISTS: Playlist[] = [
  {
    id: 18,
    name: 'Lucky',
    description: 'Love Me Not, Sailor Song, All The Stars, Love Story, I Wanna Be Yours, Young And Beautiful, Sweater Weather, Golden Brown & chill favorites.',
    total_songs: 14,
    cover_url: 'https://mosaic.scdn.co/640/ab67616d00001e0233b05d358247bbe9971370f2ab67616d00001e024ae8ff731c49965bf2083405ab67616d00001e02c027ad28821777b00dcaa888ab67616d00001e02e6065f209e0a01986206bd53',
  },
  {
    id: 17,
    name: 'Sai Abhyankkar Essentials',
    description: 'Katchi Sera, Aasa Kooda, Sithira Puthiri, Vizhi Veekura, Oorum Blood, Pavazha Malli, God Mode, Veezha Veera & full discography.',
    total_songs: 76,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/sai-abhyankkar-avatar.jpg',
  },
  {
    id: 15,
    name: 'A Hindi',
    description: 'Jhume Re Gori, Afghan Jalebi, Chikni Chameli, Dholida, Pinga, Ghoomar, Nagada Sang Dhol & Bollywood hits.',
    total_songs: 10,
    cover_url: 'https://mosaic.scdn.co/640/ab67616d00001e0209da21afe2776c8de40a80c5ab67616d00001e027037561f1e7a2c5ff3cd0a38ab67616d00001e028cc367c22cb50f8e2d0f9777ab67616d00001e02d54393280e88a142bf31265f',
  },
  {
    id: 14,
    name: 'A Telugu',
    description: 'Vennelave Vennelave, Maate Vinadhuga, Inthandham, Aeroplane, Punchiri, Pesamale, IMAYE, Katchi Sera, Aasa Kooda & South melodies.',
    total_songs: 38,
    cover_url: 'https://mosaic.scdn.co/640/ab67616d00001e02455b426149833ff977f81656ab67616d00001e027e23cd1ca5abcf039d176f08ab67616d00001e027fe12eefb56610912fa8f9b4ab67616d00001e0284351604b643064b97982db5',
  },
  {
    id: 13,
    name: 'Top The Weeknd Songs',
    description: 'Blinding Lights, Starboy, Save Your Tears, Die For You, Timeless, São Paulo & global hits.',
    total_songs: 28,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg',
  },
  {
    id: 10,
    name: 'Motivation Vol. 1',
    description: 'Drake, Lil Wayne, 50 Cent, Eminem & high-energy workout bangers.',
    total_songs: 92,
    cover_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 11,
    name: 'Motivation Vol. 2',
    description: 'Trophies, Steady Mobbin, We Dem Boyz, Black and Yellow workout power.',
    total_songs: 91,
    cover_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 12,
    name: 'Brazil Phonk Essentials',
    description: 'Montagem, Automotivo, Brazilian drift phonk, funk pesado & bass boosts.',
    total_songs: 327,
    cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23',
  },
  {
    id: 9,
    name: 'TikTok Phonk',
    description: 'Kordhell, DVRST, Hensonn, phonk drift and bass heavy tracks.',
    total_songs: 323,
    cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23',
  },
  {
    id: 3,
    name: 'Slowed + Reverb Essentials',
    description: 'Late night slowed and reverbed vibes, lofi & atmospheric chill.',
    total_songs: 137,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/weeknd-song-7.jpg',
  },
  {
    id: 4,
    name: 'Sidhu Moose Wala Legends',
    description: '295, The Last Ride, Legend, Levels, So High & all iconic anthems.',
    total_songs: 9,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg',
  },
  {
    id: 5,
    name: 'Yo Yo Honey Singh Blockbusters',
    description: 'Dope Shope, Blue Eyes, Desi Kalakaar, Love Dose & legendary Punjabi hits.',
    total_songs: 10,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/desi-dope-shope-mvs2dv2r.jpg',
  },
  {
    id: 6,
    name: 'The Weeknd Master Collection',
    description: 'Blinding Lights, Starboy, After Hours, Die For You & Abel classics.',
    total_songs: 54,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg',
  },
  {
    id: 7,
    name: 'Lana Del Rey Aesthetics',
    description: 'Summertime Sadness, Video Games, Young and Beautiful, Born to Die.',
    total_songs: 31,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/lana-collection.jpg',
  },
  {
    id: 8,
    name: 'Ariana Grande Top Hits',
    description: '7 rings, thank u next, Dangerous Woman, positions & pop royalty.',
    total_songs: 60,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/ariana-7-rings-mvrzjch5.jpg',
  },
];

// Editorial pastel & acid-lime hero banner themes matching the reference showcase
const EDITORIAL_HERO_THEMES = [
  { from: '#d8b4fe', to: '#b382f5', playBg: '#1c1230', playText: '#ffffff' }, // Lilac Velvet (mockup primary)
  { from: '#c4b5fd', to: '#a78bfa', playBg: '#180e2b', playText: '#ffffff' }, // Melody Signature Lavender-Purple
  { from: '#e6ded4', to: '#cbbba9', playBg: '#141210', playText: '#ffffff' }, // Warm Stone
  { from: '#cbd5e1', to: '#9eb0c8', playBg: '#0f1622', playText: '#ffffff' }, // Cool Mist Slate
  { from: '#f2c1d6', to: '#d796b4', playBg: '#23101a', playText: '#ffffff' }, // Dusty Rose
];

export function isArtistMatch(songArtist: string, targetArtist: string): boolean {
  if (!songArtist || !targetArtist) return false;
  const s = songArtist.toLowerCase().trim();
  const t = targetArtist.toLowerCase().trim();
  if (s === t) return true;

  const aliases: Record<string, string[]> = {
    'the weeknd': ['weeknd', 'abel tesfaye', 'the weekend'],
    'yo yo honey singh': ['honey singh', 'honeysingh', 'yo yo honey'],
    'sidhu moose wala': ['sidhu moose', 'moose wala', 'moosewala'],
    'lana del rey': ['lana del rey', 'elizabeth grant'],
    'ariana grande': ['ariana grande', 'ariana'],
    '2pac': ['2pac', 'tupac', 'makaveli'],
    '50 cent': ['50 cent', '50cent', 'curtis jackson'],
    'eminem': ['eminem', 'slim shady', 'marshall mathers'],
    'kulwinder billa': ['kulwinder billa'],
    'sai abhyankkar': ['sai abhyankkar', 'abhyankkar'],
  };

  for (const [canonical, aliasList] of Object.entries(aliases)) {
    const isTarget = t === canonical || aliasList.some((a) => t === a || (a.length >= 5 && t.includes(a)));
    if (isTarget) {
      return s.includes(canonical) || aliasList.some((a) => s.includes(a));
    }
  }

  if (t.length >= 4 && s.includes(t)) return true;

  const sClean = s.replace(/[^a-z0-9]/g, '');
  const tClean = t.replace(/[^a-z0-9]/g, '');
  if (tClean.length >= 5 && sClean.includes(tClean)) return true;

  const tokens = songArtist
    .split(/[,/&|;]|(?:\s+ft\.?\s+)|\s+feat\.?\s+/i)
    .map((tok) => tok.trim().toLowerCase())
    .filter((tok) => tok.length >= 2);
  return tokens.some((tok) => tok === t || (t.length >= 5 && tok.includes(t)) || (tok.length >= 5 && t.includes(tok)));
}

export function getPlaylistTracks(playlist: Playlist, songCatalog: Song[]): Song[] {
  if (!playlist || !songCatalog || songCatalog.length === 0) return [];
  const nameLower = (playlist.name || '').toLowerCase();
  const id = Number(playlist.id);

  if (id === 18 || nameLower === 'lucky') {
    return songCatalog.filter((x) => x.album?.toLowerCase() === 'lucky');
  }

  if (id === 17 || nameLower.includes('sai abhyankkar')) {
    return songCatalog.filter((x) => isArtistMatch(x.artist, 'Sai Abhyankkar'));
  }

  if (id === 15 || nameLower === 'a hindi') {
    return songCatalog.filter((x) => {
      const a = x.album?.toLowerCase();
      return a === 'a hindi' || x.title.toLowerCase().includes('chikni chameli');
    });
  }

  if (id === 14 || nameLower === 'a telugu' || nameLower === 'adithi') {
    return songCatalog.filter((x) => {
      const a = x.album?.toLowerCase();
      return a === 'a telugu' || a === 'adithi';
    });
  }

  if (id === 13 || nameLower.includes('top the weeknd')) {
    return songCatalog.filter(
      (x) =>
        x.album?.toLowerCase().includes('top the weeknd') ||
        isArtistMatch(x.artist, 'The Weeknd') ||
        isArtistMatch(x.artist, 'Kulwinder Billa')
    );
  }

  if (id === 10 || nameLower.includes('motivation vol. 1') || nameLower === 'motivation 1') {
    return songCatalog.filter((x) => x.album === 'Motivation Vol. 1');
  }
  if (id === 11 || nameLower.includes('motivation vol. 2') || nameLower === 'motivation 2') {
    return songCatalog.filter((x) => x.album === 'Motivation Vol. 2');
  }
  if (nameLower.includes('motivation')) {
    return songCatalog.filter((x) => x.album?.toLowerCase().includes('motivation'));
  }
  if (id === 12 || nameLower.includes('brazil')) {
    return songCatalog.filter(
      (x) =>
        x.album?.toLowerCase().includes('brazil') ||
        x.title.toLowerCase().includes('montagem') ||
        x.title.toLowerCase().includes('automotivo') ||
        x.album?.toLowerCase().includes('phonk') ||
        x.language?.toLowerCase() === 'phonk' ||
        x.title.toLowerCase().includes('phonk')
    );
  }
  if (id === 9 || nameLower.includes('phonk')) {
    return songCatalog.filter(
      (x) =>
        x.album?.toLowerCase().includes('phonk') ||
        x.language?.toLowerCase() === 'phonk' ||
        x.title.toLowerCase().includes('phonk') ||
        x.title.toLowerCase().includes('montagem') ||
        x.album?.toLowerCase().includes('brazil')
    );
  }
  if (id === 3 || nameLower.includes('slowed') || nameLower.includes('reverb')) {
    return songCatalog.filter(
      (x) =>
        x.title.toLowerCase().includes('slowed') ||
        x.title.toLowerCase().includes('reverb') ||
        x.album?.toLowerCase().includes('slowed')
    );
  }
  if (id === 4 || nameLower.includes('sidhu') || nameLower.includes('moose')) {
    return songCatalog.filter((x) => isArtistMatch(x.artist, 'Sidhu Moose Wala'));
  }
  if (id === 5 || nameLower.includes('honey') || nameLower.includes('yo yo')) {
    return songCatalog.filter((x) => isArtistMatch(x.artist, 'Yo Yo Honey Singh'));
  }
  if (id === 6 || nameLower.includes('weeknd')) {
    return songCatalog.filter((x) => isArtistMatch(x.artist, 'The Weeknd'));
  }
  if (id === 7 || nameLower.includes('lana')) {
    return songCatalog.filter((x) => isArtistMatch(x.artist, 'Lana Del Rey'));
  }
  if (id === 8 || nameLower.includes('ariana')) {
    return songCatalog.filter((x) => isArtistMatch(x.artist, 'Ariana Grande'));
  }

  const byAlbum = songCatalog.filter((x) => x.album && x.album.toLowerCase() === nameLower);
  if (byAlbum.length > 0) return byAlbum;

  return [];
}

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string>('The Weeknd');
  const [playlistSongs, setPlaylistSongs] = useState<Song[]>([]);
  const [libraryFilter, setLibraryFilter] = useState<'All' | 'Playlists' | 'Liked Songs' | 'Artists'>('All');

  // Navigation History
  const [viewHistory, setViewHistory] = useState<Array<{ view: string; data?: any }>>([{ view: 'home' }]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [songs, setSongs] = useState<Song[]>(() => {
    try {
      const cached = localStorage.getItem('melody_cached_songs');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const cached = localStorage.getItem('melody_cached_playlists');
      if (cached) {
        const parsed: Playlist[] = JSON.parse(cached);
        const map = new Map<number, Playlist>();
        PUBLIC_PLAYLISTS.forEach((p) => map.set(p.id, p));
        parsed.forEach((p) => map.set(p.id, { ...map.get(p.id), ...p }));
        return Array.from(map.values());
      }
      return PUBLIC_PLAYLISTS;
    } catch {
      return PUBLIC_PLAYLISTS;
    }
  });
  const [recentSongs, setRecentSongs] = useState<Song[]>(() => {
    try {
      const cached = localStorage.getItem('melody_cached_recents');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [likedSongsList, setLikedSongsList] = useState<Song[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [loading, setLoading] = useState(false);

  // Custom Glass Dialogs & Toast (replaces browser alert/prompt/confirm!)
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [newPlaylistInput, setNewPlaylistInput] = useState('');
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [pendingDeletePlaylist, setPendingDeletePlaylist] = useState<Playlist | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3200);
  };

  // User Profile & Authentication State
  const [userProfile, setUserProfileState] = useState<UserProfile | null>(() => getUserProfile());
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [copiedMenuKey, setCopiedMenuKey] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Modals
  const [isActivationOpen, setIsActivationOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [activationInitialTab, setActivationInitialTab] = useState<'vip' | 'login'>('vip');
  const [isDevicesOpen, setIsDevicesOpen] = useState(false);
  const [deviceLimitDevices, setDeviceLimitDevices] = useState<ActiveDevice[]>([]);
  const [songToAddToPlaylist, setSongToAddToPlaylist] = useState<Song | null>(null);
  const [isSponsorModalOpen, setIsSponsorModalOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  const { currentSong, isPlaying, isShuffle, togglePlay, toggleShuffle, playSong, favourites, refreshFavourites } = usePlayer();

  // Synchronized Liked Songs
  const syncedLikedSongs = React.useMemo(() => {
    const byId = new Map<number, Song>();
    likedSongsList.forEach((s) => {
      if (favourites.has(s.id)) byId.set(s.id, s);
    });
    songs.forEach((s) => {
      if (favourites.has(s.id) && !byId.has(s.id)) byId.set(s.id, s);
    });
    return Array.from(byId.values());
  }, [likedSongsList, songs, favourites]);

  // Auto-resolve playlist tracks if catalog loaded after navigation
  useEffect(() => {
    if (currentView === 'playlist' && selectedPlaylist && songs.length > 0 && playlistSongs.length === 0) {
      const resolved = getPlaylistTracks(selectedPlaylist, songs);
      if (resolved.length > 0) setPlaylistSongs(resolved);
    }
  }, [songs, currentView, selectedPlaylist, playlistSongs.length]);

  useEffect(() => {
    if (currentView === 'playlist' && playlistSongs.length > 0) {
      prewarmSongs(playlistSongs.slice(0, 10).map((s) => s.id));
    }
  }, [currentView, playlistSongs]);

  useEffect(() => {
    loadCatalog();
    checkUrlActivation();
  }, []);

  const checkUrlActivation = async () => {
    if (typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    const keyToActivate = urlParams.get('activate_key') || urlParams.get('key');
    if (!keyToActivate) return;

    try {
      const res = await activateLicence(keyToActivate.trim(), 'Web Player');
      if (res.status === 200 && res.data?.token) {
        if (res.data.user) {
          setUserProfileState(res.data.user);
          setUserProfile(res.data.user);
        }
        window.history.replaceState({}, document.title, window.location.pathname);
        loadCatalog();
        showToast(`Signed in as ${res.data.user?.firstName || 'Melody Member'}`);
      }
    } catch (e) {
      console.warn('[Auto Activation Notice]:', e);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadCatalog = async () => {
    setLoading(true);
    const [fetchedSongs, fetchedPlaylists, fetchedRecent, fetchedFavs, devicesData] = await Promise.all([
      fetchSongs('', '', 1000),
      fetchPlaylists(),
      fetchRecentlyPlayed(),
      fetchFavourites(),
      fetchDevices(),
    ]);

    setSongs(fetchedSongs);
    if (fetchedSongs.length > 0) {
      prewarmSongs(fetchedSongs.slice(0, 10).map((s) => s.id));
    }

    const playlistMap = new Map<number, Playlist>();
    PUBLIC_PLAYLISTS.forEach((p) => playlistMap.set(p.id, p));
    fetchedPlaylists.forEach((p) => {
      const existing = playlistMap.get(p.id);
      playlistMap.set(p.id, {
        ...existing,
        ...p,
        total_songs: p.total_songs || existing?.total_songs || 0,
      });
    });

    const combinedPlaylists = Array.from(playlistMap.values());
    setPlaylists(combinedPlaylists);
    setRecentSongs(fetchedRecent);
    setLikedSongsList(fetchedFavs);

    try {
      if (fetchedSongs.length > 0) localStorage.setItem('melody_cached_songs', JSON.stringify(fetchedSongs));
      if (combinedPlaylists.length > 0) localStorage.setItem('melody_cached_playlists', JSON.stringify(combinedPlaylists));
      if (fetchedRecent.length > 0) localStorage.setItem('melody_cached_recents', JSON.stringify(fetchedRecent));
    } catch {}

    if (devicesData.user) {
      setUserProfileState(devicesData.user);
      setUserProfile(devicesData.user);
    }
    refreshFavourites();
    setLoading(false);
  };

  const openVipModal = () => {
    setActivationInitialTab('vip');
    setIsActivationOpen(true);
  };

  const openLoginModal = () => {
    setActivationInitialTab('login');
    setIsActivationOpen(true);
  };

  const handleLogout = () => {
    clearUserProfile();
    setUserProfileState(null);
    setIsProfileMenuOpen(false);
    loadCatalog();
    showToast('Signed out of Melody Cloud');
  };

  const handleCopyMenuKey = () => {
    if (!userProfile?.formattedKey) return;
    navigator.clipboard.writeText(userProfile.formattedKey);
    setCopiedMenuKey(true);
    showToast('Sync key copied to clipboard');
    setTimeout(() => setCopiedMenuKey(false), 2000);
  };

  const handleSelectView = async (view: string, data?: any, fromNav = false) => {
    let targetView = view;
    if (view === 'liked') targetView = 'favourites';
    setCurrentView(targetView);

    if (targetView === 'artist' && data) {
      setSelectedArtist(data);
    } else if (targetView === 'playlist' && data) {
      const fullPlaylist = playlists.find((p) => p.id === data.id) || PUBLIC_PLAYLISTS.find((p) => p.id === data.id) || data;
      setSelectedPlaylist(fullPlaylist);

      const instant = getPlaylistTracks(fullPlaylist, songs);
      setPlaylistSongs(instant);

      fetchPlaylistSongs(fullPlaylist.id)
        .then((s) => {
          if (s && s.length > 0) {
            if (fullPlaylist.id === 13 || !PUBLIC_PLAYLISTS.some((p) => p.id === fullPlaylist.id)) {
              setPlaylistSongs(s);
            } else {
              const merged = new Map<number, Song>();
              s.forEach((track) => merged.set(track.id, track));
              instant.forEach((track) => {
                if (!merged.has(track.id)) merged.set(track.id, track);
              });
              setPlaylistSongs(Array.from(merged.values()));
            }
          } else if (instant.length > 0) {
            setPlaylistSongs(instant);
          }
        })
        .catch(() => {
          if (instant.length > 0) setPlaylistSongs(instant);
        });
    } else if (targetView === 'favourites') {
      const favs = await fetchFavourites();
      setLikedSongsList(favs);
    } else if (targetView === 'history') {
      const rec = await fetchRecentlyPlayed();
      setRecentSongs(rec);
    }

    if (!fromNav) {
      const newHistory = viewHistory.slice(0, historyIndex + 1);
      newHistory.push({ view: targetView, data });
      setViewHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const prev = viewHistory[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      handleSelectView(prev.view, prev.data, true);
    } else if (currentView !== 'home') {
      handleSelectView('home');
    }
  };

  const handleForward = () => {
    if (historyIndex < viewHistory.length - 1) {
      const next = viewHistory[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      handleSelectView(next.view, next.data, true);
    }
  };

  const openCreatePlaylistModal = () => {
    setNewPlaylistInput('');
    setIsCreatePlaylistOpen(true);
  };

  const submitCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlaylistInput.trim();
    if (!trimmed) return;
    setIsCreatingPlaylist(true);
    try {
      const pl = await createPlaylist(trimmed);
      if (pl) {
        setPlaylists((prev) => [pl, ...prev]);
        setIsCreatePlaylistOpen(false);
        setNewPlaylistInput('');
        showToast(`Created playlist "${pl.name}"`);
        handleSelectView('playlist', pl);
      } else {
        showToast('Could not create playlist right now');
      }
    } finally {
      setIsCreatingPlaylist(false);
    }
  };

  const confirmDeletePlaylist = async () => {
    if (!pendingDeletePlaylist) return;
    const target = pendingDeletePlaylist;
    setPendingDeletePlaylist(null);
    const ok = await deletePlaylist(target.id);
    if (ok) {
      setPlaylists((prev) => prev.filter((p) => p.id !== target.id));
      showToast(`Deleted "${target.name}"`);
      handleSelectView('library');
    }
  };

  const handleRemoveSongFromCurrentPlaylist = async (songId: number) => {
    if (!selectedPlaylist) return;
    const ok = await removeSongFromPlaylist(selectedPlaylist.id, songId);
    if (ok) {
      setPlaylistSongs((prev) => prev.filter((s) => s.id !== songId));
      showToast('Removed track from playlist');
      loadCatalog();
    }
  };

  const handlePlayPlaylistNow = async (pl: Playlist, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const localTracks = getPlaylistTracks(pl, songs);
    if (localTracks.length > 0) {
      const isThisPlaylistActive = currentSong && localTracks.some((t) => t.id === currentSong.id);
      if (isThisPlaylistActive) {
        togglePlay();
      } else {
        playSong(localTracks[0], localTracks);
      }
      return;
    }
    const fetched = await fetchPlaylistSongs(pl.id);
    if (fetched.length > 0) {
      playSong(fetched[0], fetched);
    } else {
      handleSelectView('playlist', pl);
    }
  };

  const filteredSongs = songs.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      (s.album && s.album.toLowerCase().includes(q));

    const matchesLang =
      !selectedLanguage ||
      (selectedLanguage.toLowerCase() === 'slowed'
        ? s.title.toLowerCase().includes('slowed') ||
          s.title.toLowerCase().includes('reverb') ||
          s.album?.toLowerCase().includes('slowed')
        : selectedLanguage.toLowerCase() === 'phonk'
        ? s.language?.toLowerCase() === 'phonk' ||
          s.album?.toLowerCase().includes('phonk') ||
          s.album?.toLowerCase().includes('brazil') ||
          s.title.toLowerCase().includes('montagem')
        : s.language?.toLowerCase() === selectedLanguage.toLowerCase() ||
          s.album?.toLowerCase().includes(selectedLanguage.toLowerCase()));
    return matchesSearch && matchesLang;
  });

  const LANGUAGE_FILTERS = [
    { label: 'All', value: '' },
    { label: 'Tamil', value: 'Tamil' },
    { label: 'Telugu', value: 'Telugu' },
    { label: 'Hindi', value: 'Hindi' },
    { label: 'English', value: 'English' },
    { label: 'Punjabi', value: 'Punjabi' },
    { label: 'Phonk', value: 'Phonk' },
    { label: 'Slowed', value: 'Slowed' },
  ];

  const saiAbhyankkarSongs = songs.filter((s) => isArtistMatch(s.artist, 'Sai Abhyankkar'));
  const theWeekndSongs = songs.filter((s) => isArtistMatch(s.artist, 'The Weeknd'));
  const lanaSongs = songs.filter((s) => isArtistMatch(s.artist, 'Lana Del Rey'));
  const arianaSongs = songs.filter((s) => isArtistMatch(s.artist, 'Ariana Grande'));
  const sidhuSongs = songs.filter((s) => isArtistMatch(s.artist, 'Sidhu Moose Wala'));
  const honeySongs = songs.filter((s) => isArtistMatch(s.artist, 'Yo Yo Honey Singh'));

  const featuredArtists = [
    { name: 'Sai Abhyankkar', img: '/covers/sai-abhyankkar-avatar.jpg', count: saiAbhyankkarSongs.length },
    { name: 'Sidhu Moose Wala', img: '/covers/desi-295-mvs26s80.jpg', count: sidhuSongs.length },
    { name: 'Yo Yo Honey Singh', img: '/covers/desi-desi-kalakaar-mvs2csms.jpg', count: honeySongs.length },
    { name: 'Ariana Grande', img: '/covers/ariana-positions-mvrzwtf6.jpg', count: arianaSongs.length },
    { name: 'The Weeknd', img: '/covers/the-weeknd-avatar.jpg', count: theWeekndSongs.length },
    { name: 'Lana Del Rey', img: '/covers/lana-collection.jpg', count: lanaSongs.length },
  ];

  const matchedSearchArtists = searchQuery
    ? ['Sidhu Moose Wala', 'Yo Yo Honey Singh', 'Ariana Grande', 'The Weeknd', 'Lana Del Rey', '2Pac', '50 Cent', 'Kulwinder Billa'].filter((a) =>
        a.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const getInitials = () => {
    if (!userProfile) return 'M';
    const first = userProfile.firstName?.charAt(0) || '';
    const last = userProfile.surname?.charAt(0) || '';
    return (first + last).toUpperCase() || 'M';
  };

  // Curated hero banners (top 5 distinct mixes for editorial cards)
  const heroPlaylists = playlists.slice(0, 5);
  const topDailyPlaylists = playlists;

  const greetingHeading = userProfile?.firstName ? `Hi, ${userProfile.firstName}` : getGreeting();

  // Library quick-play & shuffle handlers
  const handleQuickPlayLibrary = () => {
    if (libraryFilter === 'Liked Songs' && syncedLikedSongs.length > 0) {
      playSong(syncedLikedSongs[0], syncedLikedSongs);
      return;
    }
    if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  const handleQuickShuffleLibrary = () => {
    const pool = libraryFilter === 'Liked Songs' && syncedLikedSongs.length > 0 ? syncedLikedSongs : songs;
    if (pool.length === 0) return;
    if (!isShuffle) toggleShuffle();
    const randomTrack = pool[Math.floor(Math.random() * pool.length)];
    playSong(randomTrack, pool);
    showToast('Shuffling your library');
  };

  return (
    <div className="relative flex flex-col h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-[#0b0b0f] text-white select-none">
      {/* Ambient Obsidian Backdrop + Subtle Top-Left Plum/Rose Editorial Glow (Matches Reference Mockup) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#0b0b0f]">
        <div
          className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(224, 98, 178, 0.72) 0%, rgba(128, 76, 198, 0.32) 48%, rgba(11, 11, 15, 0) 78%)',
          }}
        />
        {currentSong?.cover_url && (
          <div
            className="absolute inset-0 bg-cover bg-center scale-125 blur-[130px] saturate-[1.08] opacity-[0.12] transition-all duration-1000"
            style={{ backgroundImage: `url(${getFullCoverUrl(currentSong.cover_url)})` }}
          />
        )}
      </div>

      {/* 1. Editorial Top Bar (Mobile matches left mockup: Logo left, Search & Heart & Account circles right) */}
      <header className="relative z-40 h-16 px-4 sm:px-5 flex items-center justify-between gap-3 flex-shrink-0 select-none">
        {/* Left: Crisp Inline SVG Melody Logo + Desktop Back/Forward */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => handleSelectView('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Melody Home"
          >
            <MelodyLogo size={38} className="rounded-full group-hover:scale-105 transition-transform" />
            <span className="text-[18px] font-bold tracking-[-0.03em] text-white leading-none">
              Melody
            </span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 ml-2">
            <button
              onClick={handleBack}
              disabled={historyIndex <= 0}
              className="w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center text-white/70 hover:text-white disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
              title="Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleForward}
              disabled={historyIndex >= viewHistory.length - 1}
              className="w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center text-white/70 hover:text-white disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
              title="Forward"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Desktop Smoked-Glass Search Capsule */}
        <div className="hidden sm:flex items-center max-w-md w-full justify-center">
          <div className="relative w-full group">
            <div className="flex items-center h-10 ios-glass-pill focus-within:bg-white/[0.1] focus-within:border-[#a855f7]/40 rounded-full px-4 transition-all">
              <Search className="w-4 h-4 text-[#8e8e98] group-focus-within:text-[#c084fc] flex-shrink-0 mr-2.5 transition-colors" />
              <input
                type="text"
                placeholder="Search songs, artists, mixes..."
                value={searchQuery}
                onFocus={() => {
                  if (currentView !== 'search') handleSelectView('search');
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== 'search') handleSelectView('search');
                }}
                className="w-full bg-transparent text-[13px] text-white placeholder:text-[#787886] outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-white/45 hover:text-white p-1 -mr-1 cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Mobile Circular Search + Heart + Account | Desktop Acid-Lime Get App + Account */}
        <div className="flex items-center gap-2 flex-shrink-0" ref={profileMenuRef}>
          {/* Mobile Circular Search Icon */}
          <button
            onClick={() => handleSelectView('search')}
            className={`sm:hidden w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 ${
              currentView === 'search'
                ? 'bg-[#a855f7] text-white'
                : 'bg-[#1a1a22]/90 border border-white/[0.08] text-white'
            }`}
            title="Search"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {/* Mobile Circular Liked Heart Icon */}
          <button
            onClick={() => handleSelectView('favourites')}
            className={`sm:hidden w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 ${
              currentView === 'favourites'
                ? 'bg-[#a855f7] text-white'
                : 'bg-[#1a1a22]/90 border border-white/[0.08] text-white'
            }`}
            title="Liked Songs"
          >
            <Heart className={`w-[18px] h-[18px] ${currentView === 'favourites' ? 'fill-current' : ''}`} />
          </button>

          {/* Desktop Get App Acid-Lime CTA */}
          <button
            onClick={() => setIsDownloadModalOpen(true)}
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#a855f7] hover:bg-[#9333ea] active:scale-95 text-white text-xs font-bold transition-all whitespace-nowrap cursor-pointer shadow-[0_6px_20px_rgba(168,85,247,0.22)]"
            title="Download Melody for Android, Windows, Mac & iOS"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Get App</span>
          </button>

          {/* Account & Utilities Circle */}
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="w-10 h-10 rounded-full bg-[#1a1a22]/90 hover:bg-[#24242f] border border-white/[0.08] flex items-center justify-center cursor-pointer active:scale-95 text-white font-semibold text-xs transition-all"
              title={userProfile ? `${userProfile.firstName} ${userProfile.surname}` : 'Account & Menu'}
            >
              {userProfile ? <span>{getInitials()}</span> : <User className="w-[18px] h-[18px] text-white/80" />}
            </button>

            {/* Account Sheet */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-[24px] ios-glass-sheet p-3.5 z-50 text-xs space-y-2.5 animate-fade-in">
                {userProfile ? (
                  <>
                    <div className="flex items-center gap-3 pb-3 border-b border-white/[0.08]">
                      <div className="w-10 h-10 rounded-full bg-[#a855f7] text-white flex items-center justify-center font-bold text-sm">
                        {getInitials()}
                      </div>
                      <div className="overflow-hidden">
                        <div className="font-semibold text-white text-sm truncate">
                          {userProfile.firstName} {userProfile.surname}
                        </div>
                        <div className="text-[11px] text-[#9a9aa6] font-mono">
                          {userProfile.mobile ? `+91 ${userProfile.mobile}` : 'Cloud Synced'}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                      <div className="text-[10px] uppercase font-semibold text-[#8e8e98] tracking-[0.08em] mb-0.5">
                        Licence Key
                      </div>
                      <div className="flex items-center justify-between font-mono font-semibold text-white text-xs tracking-wider">
                        <span>{userProfile.formattedKey}</span>
                        <button
                          onClick={handleCopyMenuKey}
                          className="p-1 hover:bg-white/10 rounded text-white/60 hover:text-[#c084fc] transition-colors cursor-pointer"
                          title="Copy Key"
                        >
                          {copiedMenuKey ? <Check className="w-3.5 h-3.5 text-[#c084fc]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsProfileModalOpen(true);
                        }}
                        className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/85 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#9a9aa6]" />
                        <span>Account &amp; Profile</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleSelectView('liked');
                        }}
                        className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/85 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#c084fc]" />
                        <span>Liked Songs ({syncedLikedSongs.length})</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsDevicesOpen(true);
                        }}
                        className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/85 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Laptop className="w-3.5 h-3.5 text-[#9a9aa6]" />
                        <span>Active Devices</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5 pb-2.5 border-b border-white/[0.08]">
                    <p className="text-[#9a9aa6] text-xs leading-relaxed">
                      Sign in with your sync key to sync playlists and liked songs across Web and Android.
                    </p>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        openLoginModal();
                      }}
                      className="w-full py-2 rounded-full bg-[#a855f7] text-white font-bold text-xs hover:bg-[#9333ea] transition-all cursor-pointer"
                    >
                      Sign In with Key
                    </button>
                  </div>
                )}

                <div className="space-y-0.5 pt-0.5">
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsDownloadModalOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/80 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <ArrowDownCircle className="w-3.5 h-3.5 text-[#c084fc]" />
                    <span>Download Android App</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsSponsorModalOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/75 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#9a9aa6]" />
                    <span>Sponsor Melody</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsSupportModalOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/75 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Headphones className="w-3.5 h-3.5 text-[#9a9aa6]" />
                    <span>Support &amp; Resync</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsHelpOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/75 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#9a9aa6]" />
                    <span>Help &amp; FAQ</span>
                  </button>
                  {userProfile && (
                    <button
                      onClick={handleLogout}
                      className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-red-500/10 text-red-400 flex items-center gap-2.5 transition-colors font-medium cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace: Desktop Sidebar + Main Editorial Canvas */}
      <div className="relative z-10 flex flex-1 overflow-hidden px-0 md:px-3 pb-0 md:pb-1.5 gap-2.5">
        <Sidebar
          currentView={currentView}
          selectedArtist={selectedArtist}
          onSelectView={(v, d) => handleSelectView(v, d)}
          playlists={playlists}
          onCreatePlaylist={openCreatePlaylistModal}
          onOpenActivation={openVipModal}
          onOpenDevices={() => setIsDevicesOpen(true)}
          onOpenHelp={() => setIsHelpOpen(true)}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          onOpenDownload={() => setIsDownloadModalOpen(true)}
          onOpenSupport={() => setIsSupportModalOpen(true)}
          onOpenSponsor={() => setIsSponsorModalOpen(true)}
          userProfile={userProfile}
        />

        {/* Scrollable Content Shell (Edge-to-edge on mobile so content glides behind floating pill dock) */}
        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto md:ios-glass-shell md:rounded-[26px] overscroll-contain">
          <div className="px-4 sm:px-7 md:px-8 pt-2 sm:pt-6 flex-1 pb-44 md:pb-16 overflow-x-hidden">
            {/* =======================================================
                VIEW 1: HOME (Matches Screen 1 of Reference Mockup)
               ======================================================= */}
            {currentView === 'home' && (
              <div className="space-y-7 sm:space-y-9">
                {/* Greeting + Pill Filter Row */}
                <div className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <h1 className="text-[28px] sm:text-[34px] font-bold text-white tracking-[-0.03em] leading-tight">
                      {greetingHeading}
                    </h1>
                    <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] font-medium text-[#9a9aa6] tabular-nums">
                      {songs.length} studio tracks
                    </span>
                  </div>

                  {/* Acid-Lime Active Pill Filter Bar */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
                    {LANGUAGE_FILTERS.map((cat) => {
                      const active = selectedLanguage === cat.value;
                      return (
                        <button
                          key={cat.label}
                          onClick={() => setSelectedLanguage(cat.value)}
                          className={`px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-[#a855f7] text-white shadow-[0_6px_20px_rgba(168,85,247,0.25)]'
                              : 'bg-[#1a1a22] hover:bg-[#24242f] border border-white/[0.06] text-white/75 hover:text-white'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filtered Language Category View */}
                {selectedLanguage ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.025em]">
                          {selectedLanguage} Collection
                        </h2>
                        <p className="text-xs text-[#9a9aa6] mt-0.5 tabular-nums">
                          {filteredSongs.length} tracks
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {filteredSongs.length > 0 && (
                          <button
                            onClick={() => playSong(filteredSongs[0], filteredSongs)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#a855f7] hover:bg-[#9333ea] text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Play All</span>
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedLanguage('')}
                          className="px-3.5 py-2 rounded-full bg-[#1a1a22] border border-white/[0.08] text-xs font-medium text-white/75 hover:text-white cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {filteredSongs.map((song, idx) => (
                        <SongRow
                          key={song.id}
                          index={idx}
                          song={song}
                          queueContext={filteredSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>

                    {filteredSongs.length === 0 && (
                      <div className="py-16 text-center text-[#9a9aa6] text-sm">
                        No {selectedLanguage} tracks found right now.
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* SECTION 1: Curated & trending — Wide Editorial Pastel Hero Cards (Exact Reference Mockup) */}
                    <section className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-[19px] sm:text-[22px] font-bold text-white tracking-[-0.025em]">
                          Curated &amp; trending
                        </h2>
                        <button
                          onClick={openCreatePlaylistModal}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1a1a22] hover:bg-[#242430] border border-white/[0.08] text-white/85 text-xs font-medium active:scale-95 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#c084fc]" />
                          <span>New Playlist</span>
                        </button>
                      </div>

                      <div className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                        {heroPlaylists.map((pl, index) => {
                          const theme = EDITORIAL_HERO_THEMES[index % EDITORIAL_HERO_THEMES.length];
                          const tracks = getPlaylistTracks(pl, songs);
                          const isThisPlaying = Boolean(
                            isPlaying && currentSong && tracks.some((t) => t.id === currentSong.id)
                          );

                          return (
                            <div
                              key={pl.id}
                              onClick={() => handleSelectView('playlist', pl)}
                              className="group relative snap-start flex-shrink-0 w-[305px] sm:w-[350px] h-[176px] sm:h-[188px] rounded-[28px] overflow-hidden cursor-pointer shadow-[0_18px_42px_rgba(0,0,0,0.45)] transition-transform active:scale-[0.985]"
                              style={{
                                background: `linear-gradient(128deg, ${theme.from} 0%, ${theme.to} 68%)`,
                              }}
                            >
                              {/* Right-Side Blended Artwork Portrait */}
                              {pl.cover_url && (
                                <div className="absolute inset-y-0 right-0 w-[56%] pointer-events-none overflow-hidden">
                                  <img
                                    src={pl.cover_url}
                                    alt={pl.name}
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = 'none';
                                    }}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    style={{
                                      maskImage: 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.92) 38%, black 100%)',
                                      WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.92) 38%, black 100%)',
                                    }}
                                  />
                                </div>
                              )}

                              {/* Left Editorial Content + Action Bar */}
                              <div className="relative z-10 h-full w-[66%] p-5 flex flex-col justify-between">
                                <div className="space-y-1.5">
                                  <h3 className="text-[19px] sm:text-[21px] font-bold text-[#0b0b0f] tracking-[-0.03em] leading-tight line-clamp-1">
                                    {pl.name}
                                  </h3>
                                  <p className="text-[12px] text-[#0b0b0f]/75 font-medium leading-snug line-clamp-2">
                                    {pl.description || `${pl.total_songs || tracks.length} studio tracks`}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2.5">
                                  <button
                                    onClick={(e) => handlePlayPlaylistNow(pl, e)}
                                    className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                                    style={{ backgroundColor: theme.playBg, color: theme.playText }}
                                    title={isThisPlaying ? 'Pause' : `Play ${pl.name}`}
                                  >
                                    {isThisPlaying ? (
                                      <Pause className="w-4 h-4 fill-current" />
                                    ) : (
                                      <Play className="w-4 h-4 fill-current ml-0.5" />
                                    )}
                                  </button>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectView('playlist', pl);
                                    }}
                                    className="w-9 h-9 rounded-full bg-[#0b0b0f]/10 hover:bg-[#0b0b0f]/20 text-[#0b0b0f] flex items-center justify-center transition-colors cursor-pointer"
                                    title="Open Playlist"
                                  >
                                    <ArrowUpRight className="w-4 h-4" />
                                  </button>

                                  <span className="text-[11px] font-semibold text-[#0b0b0f]/70 tabular-nums">
                                    {pl.total_songs || tracks.length} songs
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* SECTION 2: Top daily playlists — Clean Editorial Rows with Right Circular Play Buttons */}
                    <section className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-[19px] sm:text-[22px] font-bold text-white tracking-[-0.025em]">
                          Top daily playlists
                        </h2>
                        <button
                          onClick={() => handleSelectView('library')}
                          className="text-xs font-semibold text-[#9a9aa6] hover:text-[#c084fc] transition-colors cursor-pointer"
                        >
                          See all
                        </button>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5 sm:gap-2.5">
                        {topDailyPlaylists.slice(0, 8).map((pl) => {
                          const tracks = getPlaylistTracks(pl, songs);
                          const songCount = pl.total_songs ?? pl.song_count ?? tracks.length;
                          const isThisActive = Boolean(
                            currentSong && tracks.some((t) => t.id === currentSong.id)
                          );

                          return (
                            <div
                              key={pl.id}
                              onClick={() => handleSelectView('playlist', pl)}
                              className={`group flex items-center justify-between gap-3.5 px-2.5 py-2 rounded-[18px] cursor-pointer transition-all ${
                                isThisActive ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                              }`}
                            >
                              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <div className="w-[54px] h-[54px] rounded-[14px] overflow-hidden bg-[#1a1a22] ring-1 ring-white/[0.09] flex items-center justify-center flex-shrink-0">
                                  {pl.cover_url ? (
                                    <img
                                      src={pl.cover_url}
                                      alt={pl.name}
                                      loading="lazy"
                                      onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).src = '/Melody-Logo-512.png';
                                      }}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                  ) : (
                                    <Disc className="w-6 h-6 text-white/30" />
                                  )}
                                </div>

                                <div className="flex flex-col min-w-0">
                                  <span
                                    className={`text-[15px] font-semibold truncate tracking-[-0.015em] ${
                                      isThisActive ? 'text-[#c084fc]' : 'text-white'
                                    }`}
                                  >
                                    {pl.name}
                                  </span>
                                  <span className="text-[12px] text-[#8e8e98] truncate mt-0.5 tabular-nums">
                                    By Melody · {songCount} Songs
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={(e) => handlePlayPlaylistNow(pl, e)}
                                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90 cursor-pointer ${
                                  isThisActive
                                    ? 'bg-[#a855f7] text-white shadow-[0_6px_18px_rgba(168,85,247,0.28)]'
                                    : 'bg-[#1c1c24] group-hover:bg-[#272733] border border-white/[0.07] text-white'
                                }`}
                                title={isThisActive && isPlaying ? 'Pause' : `Play ${pl.name}`}
                              >
                                {isThisActive && isPlaying ? (
                                  <Pause className="w-4 h-4 fill-current" />
                                ) : (
                                  <Play className="w-4 h-4 fill-current ml-0.5" />
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* SECTION 3: Popular Artists */}
                    <section className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-[19px] sm:text-[22px] font-bold text-white tracking-[-0.025em]">
                          Popular Artists
                        </h2>
                        <button
                          onClick={() => {
                            setLibraryFilter('Artists');
                            handleSelectView('library');
                          }}
                          className="text-xs font-semibold text-[#9a9aa6] hover:text-[#c084fc] transition-colors cursor-pointer"
                        >
                          See all
                        </button>
                      </div>

                      <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-5">
                        {featuredArtists.map((artist) => (
                          <div
                            key={artist.name}
                            onClick={() => handleSelectView('artist', artist.name)}
                            className="group flex-shrink-0 w-[132px] sm:w-auto p-3.5 ios-glass-card rounded-[22px] cursor-pointer flex flex-col items-center text-center"
                          >
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white/[0.04] mb-2.5 shadow-xl ring-1 ring-white/[0.12]">
                              <img
                                src={artist.img}
                                alt={artist.name}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <span className="font-semibold text-[13px] text-white truncate w-full tracking-[-0.01em]">
                              {artist.name}
                            </span>
                            <span className="text-[11px] text-[#8e8e98] mt-0.5 tabular-nums">
                              {artist.count} tracks
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* SECTION 4: Featured Tracks Grid */}
                    {songs.length > 0 && (
                      <section className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <h2 className="text-[19px] sm:text-[22px] font-bold text-white tracking-[-0.025em]">
                            Fresh Studio Picks
                          </h2>
                          <span className="text-xs text-[#8e8e98] tabular-nums">
                            {songs.length} tracks
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
                          {songs.slice(0, 12).map((song) => (
                            <SongCard
                              key={song.id}
                              song={song}
                              queueContext={songs}
                              onSelectArtist={(a) => handleSelectView('artist', a)}
                              onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                            />
                          ))}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>
            )}

            {/* =======================================================
                VIEW 2: MY MUSIC / LIBRARY (Matches Screen 3 of Mockup)
               ======================================================= */}
            {currentView === 'library' && (
              <div className="relative space-y-6 pb-20">
                {/* Centered "My Music" Header with Back & Create (+) Circles */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={handleBack}
                    className="w-10 h-10 rounded-full bg-[#1a1a22] hover:bg-[#252532] border border-white/[0.08] flex items-center justify-center text-white active:scale-95 transition-all cursor-pointer"
                    title="Back"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <h1 className="text-[18px] sm:text-[22px] font-bold text-white tracking-[-0.02em]">
                    My Music
                  </h1>

                  <button
                    onClick={openCreatePlaylistModal}
                    className="w-10 h-10 rounded-full bg-[#1a1a22] hover:bg-[#252532] border border-white/[0.08] flex items-center justify-center text-white hover:text-[#c084fc] active:scale-95 transition-all cursor-pointer"
                    title="Create New Playlist"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Pill Filter Chips (All active in #a855f7 acid-lime) */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {(['All', 'Playlists', 'Liked Songs', 'Artists'] as const).map((tab) => {
                    const active = libraryFilter === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setLibraryFilter(tab)}
                        className={`px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                          active
                            ? 'bg-[#a855f7] text-white shadow-[0_6px_18px_rgba(168,85,247,0.22)]'
                            : 'bg-[#1a1a22] hover:bg-[#242430] border border-white/[0.06] text-white/75 hover:text-white'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* Filtered Library Lists */}
                {(libraryFilter === 'All' || libraryFilter === 'Playlists') && (
                  <div className="space-y-1.5">
                    {libraryFilter === 'All' && (
                      <div
                        onClick={() => handleSelectView('favourites')}
                        className="group flex items-center justify-between gap-3.5 px-2.5 py-2 rounded-[18px] hover:bg-white/[0.05] cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-[54px] h-[54px] rounded-[14px] bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center flex-shrink-0">
                            <Heart className="w-6 h-6 fill-[#a855f7] text-[#c084fc]" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[15px] font-semibold text-white truncate">Liked Songs</span>
                            <span className="text-[12px] text-[#8e8e98] tabular-nums">
                              Auto-synced · {syncedLikedSongs.length} Songs
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (syncedLikedSongs.length > 0) {
                              playSong(syncedLikedSongs[0], syncedLikedSongs);
                            } else {
                              handleSelectView('favourites');
                            }
                          }}
                          className="w-10 h-10 rounded-full bg-[#1c1c24] group-hover:bg-[#a855f7] group-hover:text-white border border-white/[0.07] text-white flex items-center justify-center flex-shrink-0 transition-all cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </button>
                      </div>
                    )}

                    {playlists.map((pl) => {
                      const tracks = getPlaylistTracks(pl, songs);
                      const songCount = pl.total_songs ?? pl.song_count ?? tracks.length;
                      const isThisActive = Boolean(currentSong && tracks.some((t) => t.id === currentSong.id));
                      return (
                        <div
                          key={pl.id}
                          onClick={() => handleSelectView('playlist', pl)}
                          className={`group flex items-center justify-between gap-3.5 px-2.5 py-2 rounded-[18px] cursor-pointer transition-all ${
                            isThisActive ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <div className="w-[54px] h-[54px] rounded-[14px] overflow-hidden bg-[#1a1a22] ring-1 ring-white/[0.09] flex items-center justify-center flex-shrink-0">
                              {pl.cover_url ? (
                                <img
                                  src={pl.cover_url}
                                  alt={pl.name}
                                  loading="lazy"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = '/Melody-Logo-512.png';
                                  }}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ListMusic className="w-6 h-6 text-[#c084fc]" />
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span
                                className={`text-[15px] font-semibold truncate ${
                                  isThisActive ? 'text-[#c084fc]' : 'text-white'
                                }`}
                              >
                                {pl.name}
                              </span>
                              <span className="text-[12px] text-[#8e8e98] truncate mt-0.5 tabular-nums">
                                By Melody · {songCount} Songs
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={(e) => handlePlayPlaylistNow(pl, e)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90 cursor-pointer ${
                              isThisActive
                                ? 'bg-[#a855f7] text-white'
                                : 'bg-[#1c1c24] group-hover:bg-[#272733] border border-white/[0.07] text-white'
                            }`}
                          >
                            {isThisActive && isPlaying ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {libraryFilter === 'Liked Songs' && (
                  <div className="space-y-1">
                    {syncedLikedSongs.length === 0 ? (
                      <div className="py-16 text-center text-[#8e8e98] text-sm">
                        No liked songs yet. Tap the heart icon on any track.
                      </div>
                    ) : (
                      syncedLikedSongs.map((song, i) => (
                        <SongRow
                          key={song.id}
                          index={i}
                          song={song}
                          queueContext={syncedLikedSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))
                    )}
                  </div>
                )}

                {libraryFilter === 'Artists' && (
                  <div className="space-y-2">
                    {featuredArtists.map((artist) => (
                      <div
                        key={artist.name}
                        onClick={() => handleSelectView('artist', artist.name)}
                        className="group flex items-center justify-between gap-3.5 px-2.5 py-2 rounded-[18px] hover:bg-white/[0.05] cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={artist.img}
                            alt={artist.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                            }}
                            className="w-[54px] h-[54px] rounded-full object-cover ring-1 ring-white/15 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[15px] font-semibold text-white truncate">{artist.name}</div>
                            <div className="text-[12px] text-[#8e8e98] tabular-nums">
                              Artist · {artist.count} Songs
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-white/35 group-hover:text-[#c084fc] transition-colors" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Android Offline Info Promo Card (No web offline download button) */}
                <div
                  onClick={() => setIsDownloadModalOpen(true)}
                  className="flex items-center justify-between gap-3.5 p-4 rounded-[22px] bg-[#16161e] border border-white/[0.07] hover:border-[#a855f7]/30 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center flex-shrink-0 text-[#c084fc]">
                      <ArrowDownCircle className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">Offline Mode on Android</div>
                      <div className="text-xs text-[#8e8e98] truncate">
                        Get Melody Mobile App v1.3.1 for offline downloads
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/40 flex-shrink-0" />
                </div>

                {/* Floating Dark Frosted Quick-Play / Shuffle Capsule (Matches Bottom of Screen 3!) */}
                <div className="fixed left-1/2 -translate-x-1/2 bottom-[calc(146px+env(safe-area-inset-bottom))] md:bottom-28 z-30 pointer-events-auto">
                  <div className="flex items-center gap-1 ios-glass-dock rounded-full px-2 py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.6)]">
                    <button
                      onClick={handleQuickPlayLibrary}
                      className="w-11 h-9 rounded-full hover:bg-white/[0.1] text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                      title="Play Library"
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </button>
                    <div className="w-px h-5 bg-white/15" />
                    <button
                      onClick={handleQuickShuffleLibrary}
                      className={`w-11 h-9 rounded-full hover:bg-white/[0.1] flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                        isShuffle ? 'text-[#c084fc]' : 'text-white'
                      }`}
                      title="Shuffle Library"
                    >
                      <Shuffle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* =======================================================
                VIEW 3: ARTIST PROFILE
               ======================================================= */}
            {currentView === 'artist' && (
              <ArtistView
                artistName={selectedArtist}
                songs={songs}
                onBack={() => handleSelectView('home')}
                onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
              />
            )}

            {/* =======================================================
                VIEW 4: SEARCH
               ======================================================= */}
            {currentView === 'search' && (
              <div className="space-y-5">
                {/* Mobile Search Input */}
                <div className="sm:hidden">
                  <div className="flex items-center h-12 bg-[#1a1a22] border border-white/[0.09] focus-within:border-[#a855f7]/50 rounded-full px-4 transition-all">
                    <Search className="w-4 h-4 text-[#8e8e98] mr-2.5 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search songs, artists, playlists..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      className="w-full bg-transparent text-sm text-white placeholder:text-[#787886] outline-none"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery('')} className="p-1 text-white/50 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Real Catalog Chips when empty */}
                {!searchQuery && (
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8e8e98]">
                      Quick Discover
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {['Sai Abhyankkar', 'Tamil', 'Telugu', 'Hindi', 'The Weeknd', 'Phonk', 'Slowed', 'Sidhu Moose Wala', 'Motivation'].map(
                        (tag) => (
                          <button
                            key={tag}
                            onClick={() => setSearchQuery(tag)}
                            className="px-4 py-2 rounded-full bg-[#1a1a22] hover:bg-[#a855f7] hover:text-white border border-white/[0.07] text-xs font-semibold text-white/85 transition-all cursor-pointer"
                          >
                            {tag}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.025em]">
                    {searchQuery ? 'Search Results' : 'All Studio Tracks'}
                  </h2>
                  <span className="text-xs text-[#8e8e98] tabular-nums">{filteredSongs.length} tracks</span>
                </div>

                {/* Matched Artists */}
                {matchedSearchArtists.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8e8e98]">Artists</h3>
                    <div className="flex flex-wrap gap-2.5">
                      {matchedSearchArtists.map((artistName) => (
                        <div
                          key={artistName}
                          onClick={() => handleSelectView('artist', artistName)}
                          className="flex items-center gap-2.5 p-2.5 pr-4 ios-glass-card rounded-full cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#a855f7] text-white flex items-center justify-center font-bold text-xs">
                            {artistName[0]}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white">{artistName}</div>
                            <div className="text-[10px] text-[#8e8e98]">Artist</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  {filteredSongs.slice(0, searchQuery ? 200 : 60).map((song, i) => (
                    <SongRow
                      key={song.id}
                      index={i}
                      song={song}
                      queueContext={filteredSongs}
                      onSelectArtist={(a) => handleSelectView('artist', a)}
                      onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                    />
                  ))}
                </div>

                {filteredSongs.length === 0 && (
                  <div className="py-16 text-center text-[#8e8e98] text-sm">
                    No songs found matching &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
              </div>
            )}

            {/* =======================================================
                VIEW 5: LIKED SONGS
               ======================================================= */}
            {currentView === 'favourites' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-end text-center sm:text-left gap-5 sm:gap-6 ios-glass-card p-5 sm:p-8 rounded-[28px]">
                  <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[24px] bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center shadow-2xl flex-shrink-0">
                    <Heart className="w-12 h-12 sm:w-16 sm:h-16 fill-[#a855f7] text-[#c084fc]" />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-block px-3 py-0.5 rounded-full bg-[#a855f7]/15 border border-[#a855f7]/30 text-[10px] uppercase font-bold tracking-[0.08em] text-[#c084fc]">
                      Collection
                    </span>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em]">
                      Liked Songs
                    </h1>
                    <p className="text-xs text-[#9a9aa6] tabular-nums">{syncedLikedSongs.length} favourite tracks</p>
                    {syncedLikedSongs.length > 0 && (
                      <div className="pt-2 flex items-center justify-center sm:justify-start gap-2.5">
                        <button
                          onClick={() => playSong(syncedLikedSongs[0], syncedLikedSongs)}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#a855f7] hover:bg-[#9333ea] text-white font-bold text-sm transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>Play All</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  {syncedLikedSongs.map((song, i) => (
                    <SongRow
                      key={song.id}
                      index={i}
                      song={song}
                      queueContext={syncedLikedSongs}
                      onSelectArtist={(a) => handleSelectView('artist', a)}
                      onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                    />
                  ))}
                  {syncedLikedSongs.length === 0 && (
                    <div className="py-12 text-center text-[#8e8e98] text-sm">
                      No liked songs yet. Tap the heart icon on any track.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =======================================================
                VIEW 6: RECENTLY PLAYED
               ======================================================= */}
            {currentView === 'history' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1a1a22] border border-white/[0.08] flex items-center justify-center text-[#c084fc]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">Recently Played</h2>
                </div>

                <div className="space-y-1">
                  {recentSongs.map((song, i) => (
                    <SongRow
                      key={song.id}
                      index={i}
                      song={song}
                      queueContext={recentSongs}
                      onSelectArtist={(a) => handleSelectView('artist', a)}
                      onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                    />
                  ))}
                  {recentSongs.length === 0 && (
                    <div className="py-12 text-center text-[#8e8e98] text-sm">
                      No listening history yet. Start playing your favorite tracks.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =======================================================
                VIEW 7: PLAYLIST DETAIL
               ======================================================= */}
            {currentView === 'playlist' &&
              selectedPlaylist &&
              (() => {
                const isSystemPlaylist = PUBLIC_PLAYLISTS.some((p) => p.id === selectedPlaylist.id);
                return (
                  <div className="space-y-6">
                    <div className="relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-6 p-5 sm:p-8 rounded-[28px] ios-glass-card">
                      {selectedPlaylist.cover_url && (
                        <div
                          className="absolute inset-0 bg-cover bg-center scale-125 blur-[80px] opacity-25 pointer-events-none"
                          style={{ backgroundImage: `url(${selectedPlaylist.cover_url})` }}
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f]/90 via-[#0b0b0f]/40 to-transparent pointer-events-none" />

                      <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-[22px] overflow-hidden shadow-2xl shadow-black/60 flex-shrink-0 ring-1 ring-white/15 bg-[#1a1a22]">
                        {selectedPlaylist.cover_url ? (
                          <img
                            src={selectedPlaylist.cover_url}
                            alt={selectedPlaylist.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Disc className="w-16 h-16 text-white/30" />
                          </div>
                        )}
                      </div>

                      <div className="relative z-10 space-y-2.5 flex-1 min-w-0 text-center sm:text-left w-full">
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#a855f7]/15 border border-[#a855f7]/30 text-[#c084fc] text-[10px] font-bold uppercase tracking-[0.08em]">
                            {isSystemPlaylist ? 'Curated Mix' : 'Your Playlist'}
                          </span>
                          <span className="text-[11px] text-[#9a9aa6]">320k Studio</span>
                        </div>

                        <h1
                          className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em] truncate"
                          title={selectedPlaylist.name}
                        >
                          {selectedPlaylist.name}
                        </h1>

                        {selectedPlaylist.description && (
                          <p className="text-xs sm:text-sm text-[#9a9aa6] max-w-xl line-clamp-2">
                            {selectedPlaylist.description}
                          </p>
                        )}

                        <p className="text-xs text-[#8e8e98] flex items-center justify-center sm:justify-start gap-1.5 tabular-nums">
                          <span>By Melody</span>
                          <span>·</span>
                          <span className="font-semibold text-white/90">{playlistSongs.length} songs</span>
                        </p>

                        <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
                          <button
                            onClick={() => {
                              if (playlistSongs.length > 0) {
                                playSong(playlistSongs[0], playlistSongs);
                              }
                            }}
                            disabled={playlistSongs.length === 0}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#a855f7] hover:bg-[#9333ea] disabled:opacity-40 text-white font-bold text-sm transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>Play All</span>
                          </button>

                          {!isSystemPlaylist && (
                            <button
                              onClick={() => setPendingDeletePlaylist(selectedPlaylist)}
                              className="px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-red-500/15 border border-white/[0.09] hover:border-red-500/30 text-white/75 hover:text-red-300 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      {playlistSongs.map((song, i) => (
                        <SongRow
                          key={song.id}
                          index={i}
                          song={song}
                          queueContext={playlistSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                          onRemoveFromPlaylist={
                            !isSystemPlaylist ? () => handleRemoveSongFromCurrentPlaylist(song.id) : undefined
                          }
                        />
                      ))}
                      {loading && playlistSongs.length === 0 ? (
                        <div className="py-20 flex flex-col items-center justify-center space-y-3">
                          <div className="w-8 h-8 border-2 border-[#a855f7] border-t-transparent rounded-full animate-spin" />
                          <p className="text-sm text-[#9a9aa6] font-medium">Loading tracks...</p>
                        </div>
                      ) : playlistSongs.length === 0 ? (
                        <div className="py-16 text-center text-[#9a9aa6] space-y-2">
                          <Disc className="w-12 h-12 mx-auto text-white/20" />
                          <p className="text-sm font-medium">This playlist is currently empty.</p>
                          <p className="text-xs text-[#646470]">
                            Tap the &apos;+&apos; icon on any track to add it here.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })()}
          </div>
        </main>
      </div>

      {/* Persistent Player Dock (Desktop bottom bar + Mobile floating mini-player above bottom dock) */}
      <PlayerBar onSelectArtist={(artist) => handleSelectView('artist', artist)} />

      {/* FLOATING PILL MOBILE BOTTOM NAVIGATION DOCK (Exact Reference Mockup — Active tab in #a855f7 circle!) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pointer-events-none select-none">
        <nav className="max-w-[356px] mx-auto ios-glass-dock rounded-full p-1.5 flex items-center justify-between pointer-events-auto">
          {[
            { id: 'home', label: 'Home', icon: Home, onClick: () => handleSelectView('home') },
            { id: 'search', label: 'Search', icon: Search, onClick: () => handleSelectView('search') },
            { id: 'library', label: 'My Music', icon: Library, onClick: () => handleSelectView('library') },
            { id: 'favourites', label: 'Liked', icon: Heart, onClick: () => handleSelectView('favourites') },
            { id: 'app', label: 'Get App', icon: ArrowDownCircle, onClick: () => setIsDownloadModalOpen(true) },
          ].map(({ id, label, icon: Icon, onClick }) => {
            const active =
              (id === 'library' && (currentView === 'library' || currentView === 'playlist')) ||
              (id === 'home' && currentView === 'home') ||
              (id === 'search' && currentView === 'search') ||
              (id === 'favourites' && currentView === 'favourites');

            return (
              <button
                key={id}
                onClick={onClick}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                  active
                    ? 'bg-[#a855f7] text-white shadow-[0_6px_18px_rgba(168,85,247,0.35)]'
                    : 'text-white/60 hover:text-white'
                }`}
                aria-label={label}
                title={label}
              >
                <Icon className={`w-[19px] h-[19px] ${active && id === 'favourites' ? 'fill-current' : ''}`} />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Custom Frosted Glass Create Playlist Modal (Replaces window.prompt) */}
      {isCreatePlaylistOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl animate-fade-in"
          onClick={() => setIsCreatePlaylistOpen(false)}
        >
          <div
            className="w-full max-w-sm ios-glass-sheet rounded-[28px] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white tracking-[-0.02em]">New Playlist</h3>
              <button
                onClick={() => setIsCreatePlaylistOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submitCreatePlaylist} className="space-y-4">
              <input
                type="text"
                value={newPlaylistInput}
                onChange={(e) => setNewPlaylistInput(e.target.value)}
                placeholder="e.g. Late Night Drives"
                autoFocus
                maxLength={60}
                className="w-full px-4 py-3 rounded-2xl bg-black/45 border border-white/[0.12] focus:border-[#a855f7]/60 text-sm text-white placeholder:text-[#646470] outline-none"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreatePlaylistOpen(false)}
                  className="px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/80 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingPlaylist || !newPlaylistInput.trim()}
                  className="px-5 py-2 rounded-full bg-[#a855f7] hover:bg-[#9333ea] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  {isCreatingPlaylist ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Confirm Delete Playlist Modal (Replaces window.confirm) */}
      {pendingDeletePlaylist && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl animate-fade-in"
          onClick={() => setPendingDeletePlaylist(null)}
        >
          <div
            className="w-full max-w-sm ios-glass-sheet rounded-[28px] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white">Delete Playlist?</h3>
            <p className="text-xs text-[#9a9aa6] leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-white">&ldquo;{pendingDeletePlaylist.name}&rdquo;</strong>?
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setPendingDeletePlaylist(null)}
                className="px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/80 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeletePlaylist}
                className="px-5 py-2 rounded-full bg-red-500 hover:bg-red-400 text-white text-xs font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Floating Glass Toast */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full ios-glass-sheet text-xs font-semibold text-white flex items-center gap-2 shadow-2xl animate-fade-in pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-[#a855f7]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Interactive Modals */}
      <ActivationModal
        isOpen={isActivationOpen}
        initialTab={activationInitialTab}
        onClose={() => setIsActivationOpen(false)}
        onActivated={() => {
          loadCatalog();
          showToast('Cloud profile synced');
        }}
        onDeviceLimitReached={(devs) => {
          setDeviceLimitDevices(devs);
          setIsDevicesOpen(true);
        }}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <DeviceModal
        isOpen={isDevicesOpen}
        onClose={() => setIsDevicesOpen(false)}
        devicesList={deviceLimitDevices}
        onSlotFreed={() => {
          openLoginModal();
        }}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onOpenActivation={openVipModal}
      />

      <EqualizerModal />

      <NowPlayingView />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userProfile={userProfile}
        onLogout={handleLogout}
        likedCount={syncedLikedSongs.length}
        playlistsCount={playlists.length}
        recentCount={recentSongs.length}
        onNavigateHistory={() => handleSelectView('history')}
        onNavigatePlaylists={() => handleSelectView('library')}
        onNavigateLiked={() => handleSelectView('liked')}
      />

      <AddToPlaylistModal
        isOpen={!!songToAddToPlaylist}
        onClose={() => setSongToAddToPlaylist(null)}
        song={songToAddToPlaylist}
        playlists={playlists}
        onPlaylistUpdated={() => loadCatalog()}
      />

      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
      />

      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        onResync={() => loadCatalog()}
      />

      <SponsorModal
        isOpen={isSponsorModalOpen}
        onClose={() => setIsSponsorModalOpen(false)}
      />
    </div>
  );
};
