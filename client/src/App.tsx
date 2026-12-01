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
} from 'lucide-react';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// Curated Public Playlists always available to EVERYONE across mobile, TV, and desktop
export const PUBLIC_PLAYLISTS: Playlist[] = [
  {
    id: 15,
    name: 'A Hindi',
    description: 'Jhume Re Gori, Afghan Jalebi, Chikni Chameli, Dholida, Pinga, Ghoomar, Nagada Sang Dhol & Bollywood hits.',
    total_songs: 10,
    cover_url: 'https://mosaic.scdn.co/640/ab67616d00001e0209da21afe2776c8de40a80c5ab67616d00001e027037561f1e7a2c5ff3cd0a38ab67616d00001e028cc367c22cb50f8e2d0f9777ab67616d00001e02d54393280e88a142bf31265f'
  },
  {
    id: 14,
    name: 'A Telugu',
    description: 'Vennelave Vennelave, Maate Vinadhuga, Inthandham, Othaiyadi Pathayila, Vazhithunaiye, Katchi Sera, Aasa Kooda & South melodies.',
    total_songs: 34,
    cover_url: 'https://mosaic.scdn.co/640/ab67616d00001e02455b426149833ff977f81656ab67616d00001e027e23cd1ca5abcf039d176f08ab67616d00001e027fe12eefb56610912fa8f9b4ab67616d00001e0284351604b643064b97982db5'
  },
  {
    id: 13,
    name: 'Top The Weeknd Songs',
    description: 'Blinding Lights, Starboy, Save Your Tears, Die For You, Timeless, São Paulo & global hits.',
    total_songs: 28,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg'
  },
  {
    id: 10,
    name: 'Motivation Vol. 1',
    description: 'Drake, Lil Wayne, 50 Cent, Eminem & high-energy workout bangers.',
    total_songs: 92,
    cover_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 11,
    name: 'Motivation Vol. 2',
    description: 'Trophies, Steady Mobbin, We Dem Boyz, Black and Yellow workout power.',
    total_songs: 91,
    cover_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 12,
    name: 'Brazil Phonk Essentials',
    description: 'Montagem, Automotivo, Brazilian drift phonk, funk pesado & bass boosts.',
    total_songs: 327,
    cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23'
  },
  {
    id: 9,
    name: 'TikTok Phonk',
    description: 'Kordhell, DVRST, Hensonn, phonk drift and bass heavy tracks.',
    total_songs: 323,
    cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23'
  },
  {
    id: 3,
    name: 'Slowed + Reverb Essentials',
    description: 'Late night slowed and reverbed vibes, lofi & atmospheric chill.',
    total_songs: 137,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/weeknd-song-7.jpg'
  },
  {
    id: 4,
    name: 'Sidhu Moose Wala Legends',
    description: '295, The Last Ride, Legend, Levels, So High & all iconic anthems.',
    total_songs: 9,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg'
  },
  {
    id: 5,
    name: 'Yo Yo Honey Singh Blockbusters',
    description: 'Dope Shope, Blue Eyes, Desi Kalakaar, Love Dose & legendary Punjabi hits.',
    total_songs: 10,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/desi-dope-shope-mvs2dv2r.jpg'
  },
  {
    id: 6,
    name: 'The Weeknd Master Collection',
    description: 'Blinding Lights, Starboy, After Hours, Die For You & Abel classics.',
    total_songs: 54,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg'
  },
  {
    id: 7,
    name: 'Lana Del Rey Aesthetics',
    description: 'Summertime Sadness, Video Games, Young and Beautiful, Born to Die.',
    total_songs: 31,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/lana-collection.jpg'
  },
  {
    id: 8,
    name: 'Ariana Grande Top Hits',
    description: '7 rings, thank u next, Dangerous Woman, positions & pop royalty.',
    total_songs: 60,
    cover_url: 'https://melody-chi-nine.vercel.app/covers/ariana-7-rings-mvrzjch5.jpg'
  },
];

export function isArtistMatch(songArtist: string, targetArtist: string): boolean {
  if (!songArtist || !targetArtist) return false;
  const s = songArtist.toLowerCase().trim();
  const t = targetArtist.toLowerCase().trim();
  if (s === t) return true;

  // Well-known artist aliases & shortened names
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
  };

  for (const [canonical, aliasList] of Object.entries(aliases)) {
    const isTarget = t === canonical || aliasList.some((a) => t === a || (a.length >= 5 && t.includes(a)));
    if (isTarget) {
      return s.includes(canonical) || aliasList.some((a) => s.includes(a));
    }
  }

  // Exact or safe full-name match (never match tiny tokens like "w" or "aria" inside longer names!)
  if (t.length >= 4 && s.includes(t)) return true;

  const sClean = s.replace(/[^a-z0-9]/g, '');
  const tClean = t.replace(/[^a-z0-9]/g, '');
  if (tClean.length >= 5 && sClean.includes(tClean)) return true;

  // Tokenize multi-artist strings (comma, slash, &, feat, ft) and require exact token match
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

  // Navigation History for Spotify-style Back/Forward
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

  // User Profile & Authentication State
  const [userProfile, setUserProfileState] = useState<UserProfile | null>(() => getUserProfile());
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [copiedMenuKey, setCopiedMenuKey] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Modals & Playlists
  const [isActivationOpen, setIsActivationOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [activationInitialTab, setActivationInitialTab] = useState<'vip' | 'login'>('vip');
  const [isDevicesOpen, setIsDevicesOpen] = useState(false);
  const [deviceLimitDevices, setDeviceLimitDevices] = useState<ActiveDevice[]>([]);
  const [songToAddToPlaylist, setSongToAddToPlaylist] = useState<Song | null>(null);
  const [isSponsorModalOpen, setIsSponsorModalOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  const { currentSong, playSong, favourites, refreshFavourites } = usePlayer();

  // Keep Liked Songs list 100% synchronized in real time with PlayerContext favourites Set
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

  // Auto-resolve playlist tracks if songs were still fetching when playlist was selected
  useEffect(() => {
    if (currentView === 'playlist' && selectedPlaylist && songs.length > 0) {
      if (playlistSongs.length === 0) {
        const resolved = getPlaylistTracks(selectedPlaylist, songs);
        if (resolved.length > 0) {
          setPlaylistSongs(resolved);
        }
      }
    }
  }, [songs, currentView, selectedPlaylist, playlistSongs.length]);

  // Silently pre-warm top 10 tracks of the currently viewed playlist so tapping any song plays instantly!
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
        alert(`🎉 VIP Membership Activated Successfully! Welcome to Melody VIP, ${res.data.user?.firstName || 'VIP Member'}!`);
      }
    } catch (e) {
      console.warn('[Auto Activation Notice]:', e);
    }
  };

  // Close profile dropdown on outside click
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

    // Merge public playlists with fetched ones
    const playlistMap = new Map<number, Playlist>();
    PUBLIC_PLAYLISTS.forEach(p => playlistMap.set(p.id, p));
    fetchedPlaylists.forEach(p => {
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
  };

  const handleCopyMenuKey = () => {
    if (!userProfile?.formattedKey) return;
    navigator.clipboard.writeText(userProfile.formattedKey);
    setCopiedMenuKey(true);
    setTimeout(() => setCopiedMenuKey(false), 2000);
  };

  const handleSelectView = async (view: string, data?: any, fromNav = false) => {
    let targetView = view;
    if (view === 'liked') targetView = 'favourites';
    setCurrentView(targetView);

    if (targetView === 'artist' && data) {
      setSelectedArtist(data);
    } else if (targetView === 'playlist' && data) {
      const fullPlaylist = playlists.find(p => p.id === data.id) || PUBLIC_PLAYLISTS.find(p => p.id === data.id) || data;
      setSelectedPlaylist(fullPlaylist);

      // Instant local resolution so tracks NEVER show empty!
      const instant = getPlaylistTracks(fullPlaylist, songs);
      setPlaylistSongs(instant);

      // In background, fetch from backend and merge cleanly (preserving order for curated/custom playlists)
      fetchPlaylistSongs(fullPlaylist.id).then((s) => {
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
      }).catch(() => {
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
    }
  };

  const handleForward = () => {
    if (historyIndex < viewHistory.length - 1) {
      const next = viewHistory[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      handleSelectView(next.view, next.data, true);
    }
  };

  const handleCreatePlaylist = async () => {
    const name = prompt('Enter new playlist name:');
    if (!name?.trim()) return;
    const pl = await createPlaylist(name.trim());
    if (pl) {
      setPlaylists((prev) => [pl, ...prev]);
      handleSelectView('playlist', pl);
    }
  };

  const handleDeletePlaylist = async (playlistId: number) => {
    if (!confirm('Are you sure you want to delete this playlist?')) return;
    const ok = await deletePlaylist(playlistId);
    if (ok) {
      setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      handleSelectView('home');
    }
  };

  const handleRemoveSongFromCurrentPlaylist = async (songId: number) => {
    if (!selectedPlaylist) return;
    const ok = await removeSongFromPlaylist(selectedPlaylist.id, songId);
    if (ok) {
      setPlaylistSongs((prev) => prev.filter((s) => s.id !== songId));
      loadCatalog();
    }
  };

  const filteredSongs = songs.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.album && s.album.toLowerCase().includes(searchQuery.toLowerCase()));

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
    { label: 'Telugu', value: 'Telugu' },
    { label: 'Hindi', value: 'Hindi' },
    { label: 'English', value: 'English' },
    { label: 'Punjabi', value: 'Punjabi' },
    { label: 'Phonk', value: 'Phonk' },
    { label: 'Slowed', value: 'Slowed' },
  ];

  // Artist specific song collections (using exact same isArtistMatch as ArtistView!)
  const theWeekndSongs = songs.filter((s) => isArtistMatch(s.artist, 'The Weeknd'));
  const lanaSongs = songs.filter((s) => isArtistMatch(s.artist, 'Lana Del Rey'));
  const arianaSongs = songs.filter((s) => isArtistMatch(s.artist, 'Ariana Grande'));
  const sidhuSongs = songs.filter((s) => isArtistMatch(s.artist, 'Sidhu Moose Wala'));
  const honeySongs = songs.filter((s) => isArtistMatch(s.artist, 'Yo Yo Honey Singh'));

  const matchedSearchArtists = searchQuery
    ? ['Sidhu Moose Wala', 'Yo Yo Honey Singh', 'Ariana Grande', 'The Weeknd', 'Lana Del Rey', '2Pac', '50 Cent', 'Kulwinder Billa']
        .filter((a) => a.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  // Get user initials for avatar
  const getInitials = () => {
    if (!userProfile) return 'M';
    const first = userProfile.firstName?.charAt(0) || '';
    const last = userProfile.surname?.charAt(0) || '';
    return (first + last).toUpperCase() || 'VIP';
  };

  return (
    <div className="relative flex flex-col h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-[#09090b] text-white select-none">
      {/* Pure Architectural Obsidian Backdrop (Album art provides the only subtle ambient warmth) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#09090b]">
        {currentSong?.cover_url && (
          <div
            className="absolute inset-0 bg-cover bg-center scale-125 blur-[130px] saturate-[1.05] opacity-[0.14] transition-all duration-1000"
            style={{ backgroundImage: `url(${getFullCoverUrl(currentSong.cover_url)})` }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 80% at 50% 0%, rgba(255,255,255,0.035) 0%, rgba(9,9,11,0.78) 55%, rgba(9,9,11,0.97) 100%)',
          }}
        />
      </div>

      {/* 1. Minimalist iOS Top Navigation Bar */}
      <header className="relative z-40 h-14 sm:h-16 px-3.5 sm:px-5 flex items-center justify-between gap-3 flex-shrink-0 select-none">
        {/* Left: Brand + Subtle Back/Forward Navigation */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div
            onClick={() => handleSelectView('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Melody Home"
          >
            <img
              src="/Melody-AppIcon-1024.png"
              alt="Melody"
              className="w-8 h-8 rounded-[10px] shadow-md shadow-black/50 ring-1 ring-white/[0.12] group-hover:scale-105 transition-transform object-cover"
            />
            <span className="text-[17px] font-semibold tracking-[-0.03em] text-white leading-none">
              Melody
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1 ml-1">
            <button
              onClick={handleBack}
              disabled={historyIndex <= 0}
              className="w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center text-white/70 hover:text-white disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
              title="Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleForward}
              disabled={historyIndex >= viewHistory.length - 1}
              className="w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center text-white/70 hover:text-white disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
              title="Forward"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Clean Smoked-Glass Search Capsule */}
        <div className="hidden sm:flex items-center max-w-md w-full justify-center">
          <div className="relative w-full group">
            <div className="flex items-center h-10 ios-glass-pill focus-within:bg-white/[0.1] focus-within:border-white/25 rounded-full px-4 transition-all">
              <Search className="w-3.5 h-3.5 text-white/40 group-focus-within:text-white/80 flex-shrink-0 mr-2.5 transition-colors" />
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
                className="w-full bg-transparent text-[13px] text-white placeholder:text-white/40 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-white/40 hover:text-white p-1 -mr-1 cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Quiet Dual Controls (Get App + Account Popover) */}
        <div className="flex items-center gap-2 flex-shrink-0" ref={profileMenuRef}>
          <button
            onClick={() => setIsDownloadModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#e4e4e7] active:scale-95 text-[#09090b] text-xs font-semibold transition-all whitespace-nowrap cursor-pointer shadow-[0_4px_16px_rgba(255,255,255,0.1)]"
            title="Download Melody for Android, TV, Windows, Mac & iOS"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Get App</span>
            <span className="sm:hidden">App</span>
          </button>

          {/* Account & Utilities Glass Button */}
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center cursor-pointer active:scale-95 text-white font-semibold text-xs"
              title={userProfile ? `${userProfile.firstName} ${userProfile.surname}` : 'Account & Menu'}
            >
              {userProfile ? (
                <span>{getInitials()}</span>
              ) : (
                <User className="w-4 h-4 text-white/75" />
              )}
            </button>

            {/* Monochrome Smoked-Glass Account Sheet */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-[22px] ios-glass-sheet p-3.5 z-50 text-xs space-y-2.5 animate-fade-in">
                {userProfile ? (
                  <>
                    <div className="flex items-center gap-3 pb-3 border-b border-white/[0.08]">
                      <div className="w-10 h-10 rounded-full bg-white/[0.1] ring-1 ring-white/15 flex items-center justify-center text-white font-semibold text-sm">
                        {getInitials()}
                      </div>
                      <div className="overflow-hidden">
                        <div className="font-semibold text-white text-sm truncate">
                          {userProfile.firstName} {userProfile.surname}
                        </div>
                        <div className="text-[11px] text-[#71717a] font-mono">
                          +91 {userProfile.mobile}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                      <div className="text-[10px] uppercase font-semibold text-[#71717a] tracking-[0.08em] mb-0.5">
                        Licence Key
                      </div>
                      <div className="flex items-center justify-between font-mono font-semibold text-white text-xs tracking-wider">
                        <span>{userProfile.formattedKey}</span>
                        <button
                          onClick={handleCopyMenuKey}
                          className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-white transition-colors cursor-pointer"
                          title="Copy Key"
                        >
                          {copiedMenuKey ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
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
                        <User className="w-3.5 h-3.5 text-white/60" />
                        <span>Account &amp; Profile</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleSelectView('liked');
                        }}
                        className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/85 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-white/60" />
                        <span>Liked Songs ({syncedLikedSongs.length})</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsDevicesOpen(true);
                        }}
                        className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/85 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Laptop className="w-3.5 h-3.5 text-white/60" />
                        <span>Active Devices</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5 pb-2 border-b border-white/[0.08]">
                    <p className="text-[#a1a1aa] text-xs leading-relaxed">
                      Sign in to sync your playlists and liked tracks across devices.
                    </p>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        openLoginModal();
                      }}
                      className="w-full py-2 rounded-full bg-white text-[#09090b] font-semibold text-xs hover:bg-[#e4e4e7] transition-all cursor-pointer"
                    >
                      Sign In with Key
                    </button>
                  </div>
                )}

                <div className="space-y-0.5 pt-0.5">
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsSponsorModalOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/75 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5 text-white/55" />
                    <span>Sponsor Melody</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsSupportModalOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/75 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Headphones className="w-3.5 h-3.5 text-white/55" />
                    <span>Support &amp; Resync</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setIsHelpOpen(true);
                    }}
                    className="w-full py-2 px-2.5 text-left rounded-xl hover:bg-white/[0.07] text-white/75 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-white/55" />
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

      {/* Main Workspace: Smoked Glass Sidebar + Floating Glass Canvas */}
      <div className="relative z-10 flex flex-1 overflow-hidden px-2 sm:px-3 pb-1.5 gap-2.5">
        <Sidebar
          currentView={currentView}
          selectedArtist={selectedArtist}
          onSelectView={(v, d) => handleSelectView(v, d)}
          playlists={playlists}
          onCreatePlaylist={handleCreatePlaylist}
          onOpenActivation={openVipModal}
          onOpenDevices={() => setIsDevicesOpen(true)}
          onOpenHelp={() => setIsHelpOpen(true)}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          onOpenDownload={() => setIsDownloadModalOpen(true)}
          onOpenSupport={() => setIsSupportModalOpen(true)}
          onOpenSponsor={() => setIsSponsorModalOpen(true)}
          userProfile={userProfile}
        />

        {/* Main Content Area: Floating Monochrome Smoked-Glass Surface */}
        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto ios-glass-shell rounded-[22px] sm:rounded-[26px] overscroll-contain">
          {/* View Router */}
          <div className="p-4 sm:p-7 md:p-8 flex-1 pb-44 md:pb-24 overflow-x-hidden">
            {/* VIEW: HOME — Editorial Monochrome iOS "Listen Now" */}
            {currentView === 'home' && (
              <div className="space-y-9 sm:space-y-11">
                {/* Editorial Greeting + Monochrome Filter Capsules */}
                <div className="space-y-4">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a] mb-1">
                        Listen Now
                      </p>
                      <h1 className="text-2xl sm:text-[32px] font-bold text-white tracking-[-0.035em] leading-tight">
                        {getGreeting()}
                      </h1>
                    </div>
                    <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-white/[0.05] ring-1 ring-white/[0.08] text-[11px] font-medium text-[#a1a1aa] tabular-nums">
                      {songs.length} tracks
                    </span>
                  </div>

                  {/* Monochrome Category Filter Rail */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                    {LANGUAGE_FILTERS.map((cat) => {
                      const active = selectedLanguage === cat.value;
                      return (
                        <button
                          key={cat.label}
                          onClick={() => setSelectedLanguage(cat.value)}
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-white text-[#09090b] shadow-[0_4px_16px_rgba(255,255,255,0.14)]'
                              : 'ios-glass-pill text-white/65 hover:text-white'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filtered Language View when a Category Pill is selected */}
                {selectedLanguage ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-[-0.025em]">
                          {selectedLanguage} Collection
                        </h2>
                        <p className="text-xs text-[#71717a] mt-0.5 tabular-nums">
                          {filteredSongs.length} tracks available
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {filteredSongs.length > 0 && (
                          <button
                            onClick={() => playSong(filteredSongs[0], filteredSongs)}
                            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-[#e4e4e7] text-[#09090b] text-xs font-semibold transition-all active:scale-95 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-[#09090b]" />
                            <span>Play All</span>
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedLanguage('')}
                          className="px-3.5 py-1.5 rounded-full ios-glass-pill text-xs font-medium text-white/70 hover:text-white cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {filteredSongs.map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          queueContext={filteredSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>

                    {filteredSongs.length === 0 && (
                      <div className="py-16 text-center text-[#71717a] text-sm">
                        No {selectedLanguage} tracks found right now.
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* 1. Featured Mixes — Horizontal Apple Music Editorial Carousel */}
                    <section className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-lg sm:text-[21px] font-semibold text-white tracking-[-0.025em]">
                            Featured Mixes
                          </h2>
                          <p className="text-xs text-[#71717a] mt-0.5">
                            Hand-picked collections &amp; your playlists
                          </p>
                        </div>
                        <button
                          onClick={handleCreatePlaylist}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ios-glass-pill text-white/85 hover:text-white text-xs font-medium active:scale-95 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>New Playlist</span>
                        </button>
                      </div>

                      <div className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-1 px-1">
                        {playlists.map((pl) => {
                          const songCount = pl.total_songs ?? pl.song_count ?? 0;
                          return (
                            <div
                              key={pl.id}
                              onClick={() => handleSelectView('playlist', pl)}
                              className="group snap-start flex-shrink-0 w-[186px] sm:w-[216px] p-2.5 ios-glass-card rounded-[20px] cursor-pointer flex flex-col"
                            >
                              <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.04] mb-3 ring-1 ring-white/[0.09] flex items-center justify-center">
                                {pl.cover_url ? (
                                  <img
                                    src={pl.cover_url}
                                    alt={pl.name}
                                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <Disc className="w-12 h-12 text-white/25" />
                                )}
                                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                                <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-medium text-white/90 tabular-nums">
                                  {songCount} tracks
                                </span>
                                <div className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white hover:bg-[#e4e4e7] text-[#09090b] flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.45)] opacity-0 group-hover:opacity-100 translate-y-1.5 group-hover:translate-y-0 transition-all duration-300">
                                  <Play className="w-4 h-4 fill-[#09090b] ml-0.5" />
                                </div>
                              </div>
                              <span className="font-semibold text-[13px] text-white truncate px-0.5 tracking-[-0.01em]" title={pl.name}>
                                {pl.name}
                              </span>
                              <p className="text-[11px] text-[#71717a] mt-0.5 line-clamp-1 px-0.5">
                                {pl.description || 'Curated collection'}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* 2. Jump Back In — Clean 2x3 Frosted Compact Grid */}
                    {songs.length > 0 && (
                      <section className="space-y-3.5">
                        <h2 className="text-lg sm:text-[21px] font-semibold text-white tracking-[-0.025em]">
                          Jump Back In
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                          {songs.slice(0, 6).map((song) => (
                            <div
                              key={song.id}
                              onClick={() => playSong(song, songs)}
                              className="group flex items-center gap-3 ios-glass-card rounded-[16px] overflow-hidden cursor-pointer pr-3 h-15 sm:h-16 min-w-0"
                            >
                              <img
                                src={getFullCoverUrl(song.cover_url)}
                                alt={song.title}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                                }}
                                className="w-15 h-15 sm:w-16 sm:h-16 object-cover flex-shrink-0"
                              />
                              <div className="flex flex-col min-w-0 flex-1">
                                <span className="font-semibold text-[13px] text-white truncate tracking-[-0.01em]">
                                  {song.title}
                                </span>
                                <span className="text-[11px] text-[#a1a1aa] truncate">
                                  {song.artist}
                                </span>
                              </div>
                              <div className="hidden lg:flex w-8 h-8 rounded-full bg-white text-[#09090b] items-center justify-center shadow-md opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all flex-shrink-0">
                                <Play className="w-3.5 h-3.5 fill-[#09090b] ml-0.5" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* 3. Artists — Minimal Circular Portraits */}
                    <section className="space-y-4">
                      <div>
                        <h2 className="text-lg sm:text-[21px] font-semibold text-white tracking-[-0.025em]">
                          Artists
                        </h2>
                        <p className="text-xs text-[#71717a] mt-0.5">
                          Explore complete discographies
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                        {[
                          { name: 'Sidhu Moose Wala', img: '/covers/desi-295-mvs26s80.jpg', count: sidhuSongs.length },
                          { name: 'Yo Yo Honey Singh', img: '/covers/desi-desi-kalakaar-mvs2csms.jpg', count: honeySongs.length },
                          { name: 'Ariana Grande', img: '/covers/ariana-positions-mvrzwtf6.jpg', count: arianaSongs.length },
                          { name: 'The Weeknd', img: '/covers/the-weeknd-avatar.jpg', count: theWeekndSongs.length },
                          { name: 'Lana Del Rey', img: '/covers/lana-collection.jpg', count: lanaSongs.length },
                        ].map((artist) => (
                          <div
                            key={artist.name}
                            onClick={() => handleSelectView('artist', artist.name)}
                            className="group p-4 ios-glass-card rounded-[22px] cursor-pointer flex flex-col items-center text-center relative min-w-0 overflow-hidden"
                          >
                            <div className="relative aspect-square w-full max-w-[120px] rounded-full overflow-hidden bg-white/[0.04] mb-3 shadow-xl ring-1 ring-white/[0.12]">
                              <img
                                src={artist.img}
                                alt={artist.name}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <span className="font-semibold text-[13px] text-white truncate w-full px-1 tracking-[-0.01em]" title={artist.name}>
                              {artist.name}
                            </span>
                            <span className="text-[11px] text-[#71717a] mt-0.5 tabular-nums">
                              {artist.count} tracks
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* 4. Curated Artist Shelves */}
                    {[
                      {
                        artist: 'Sidhu Moose Wala',
                        title: 'Sidhu Moose Wala',
                        subtitle: '295, So High, Same Beef, East Side Flow & more',
                        list: sidhuSongs,
                      },
                      {
                        artist: 'Yo Yo Honey Singh',
                        title: 'Yo Yo Honey Singh',
                        subtitle: 'Brown Rang, Blue Eyes, Desi Kalakaar, Dope Shope & more',
                        list: honeySongs,
                      },
                      {
                        artist: 'Ariana Grande',
                        title: 'Ariana Grande',
                        subtitle: 'Positions, thank u next, Dangerous Woman & 7 rings',
                        list: arianaSongs,
                      },
                      {
                        artist: 'The Weeknd',
                        title: 'The Weeknd',
                        subtitle: 'Studio essentials, After Hours & Starboy',
                        list: theWeekndSongs,
                      },
                      {
                        artist: 'Lana Del Rey',
                        title: 'Lana Del Rey',
                        subtitle: 'Cinematic recordings & timeless essentials',
                        list: lanaSongs,
                      },
                    ].map((shelf) =>
                      shelf.list.length > 0 ? (
                        <section key={shelf.artist} className="space-y-4">
                          <div className="flex items-end justify-between gap-2">
                            <div>
                              <h2
                                onClick={() => handleSelectView('artist', shelf.artist)}
                                className="text-lg sm:text-[21px] font-semibold text-white tracking-[-0.025em] hover:text-white/80 transition-colors cursor-pointer"
                              >
                                {shelf.title}
                              </h2>
                              <p className="text-xs text-[#71717a] mt-0.5">{shelf.subtitle}</p>
                            </div>
                            <button
                              onClick={() => handleSelectView('artist', shelf.artist)}
                              className="text-xs font-medium text-[#a1a1aa] hover:text-white transition-colors cursor-pointer flex-shrink-0"
                            >
                              See all ({shelf.list.length})
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
                            {shelf.list.slice(0, 6).map((song) => (
                              <SongCard
                                key={song.id}
                                song={song}
                                queueContext={shelf.list}
                                onSelectArtist={(a) => handleSelectView('artist', a)}
                                onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                              />
                            ))}
                          </div>
                        </section>
                      ) : null
                    )}

                    {/* 5. Complete Catalog */}
                    <section className="space-y-4">
                      <div className="flex items-end justify-between">
                        <h2 className="text-lg sm:text-[21px] font-semibold text-white tracking-[-0.025em]">
                          Explore Catalog
                        </h2>
                        <span className="text-xs text-[#71717a] tabular-nums">
                          {filteredSongs.length} tracks
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
                        {filteredSongs.slice(0, 18).map((song) => (
                          <SongCard
                            key={song.id}
                            song={song}
                            queueContext={filteredSongs}
                            onSelectArtist={(a) => handleSelectView('artist', a)}
                            onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                          />
                        ))}
                      </div>
                    </section>
                  </>
                )}
              </div>
            )}

            {/* VIEW: ARTIST (Dedicated Spotify Artist Profile Page) */}
            {currentView === 'artist' && (
              <ArtistView
                artistName={selectedArtist}
                songs={songs}
                onBack={() => handleSelectView('home')}
                onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
              />
            )}

            {/* VIEW: SEARCH */}
            {currentView === 'search' && (
              <div className="space-y-4 sm:space-y-6">
                {/* Mobile Frosted Glass Search Bar */}
                <div className="sm:hidden relative">
                  <div className="flex items-center h-11 ios-glass-pill focus-within:bg-white/[0.12] focus-within:border-white/25 rounded-full px-3.5">
                    <Search className="w-4 h-4 text-white/50 mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Search songs, artists, playlists..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      className="w-full bg-transparent text-xs text-white placeholder:text-white/45 outline-none"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery('')} className="p-1 text-white/50 hover:text-white">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.025em]">Search Results</h2>
                  <span className="text-xs text-white/50 tabular-nums">{filteredSongs.length} matches</span>
                </div>

                {/* Artist Matches */}
                {matchedSearchArtists.length > 0 && (
                  <div className="space-y-2 sm:space-y-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/45">Artists</h3>
                    <div className="flex flex-wrap gap-2.5 sm:gap-3">
                      {matchedSearchArtists.map((artistName) => (
                          <div
                            key={artistName}
                            onClick={() => handleSelectView('artist', artistName)}
                            className="flex items-center gap-2.5 p-2.5 sm:p-3 ios-glass-card rounded-2xl cursor-pointer"
                          >
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/[0.12] ring-1 ring-white/15 flex items-center justify-center font-semibold text-xs sm:text-sm text-white">
                              {artistName[0]}
                            </div>
                            <div>
                              <div className="text-xs sm:text-sm font-semibold text-white">{artistName}</div>
                              <div className="text-[10px] sm:text-xs text-white/50">Artist</div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Songs Table Header */}
                <div className="grid grid-cols-[28px_1fr_auto] md:grid-cols-[36px_1fr_1fr_80px] px-3 sm:px-3.5 py-2 border-b border-white/[0.08] text-[11px] font-semibold text-white/45 uppercase tracking-[0.08em]">
                  <span className="text-center">#</span>
                  <span>Title</span>
                  <span className="hidden md:block">Album</span>
                  <span className="text-right">Duration</span>
                </div>

                <div className="space-y-1">
                  {filteredSongs.map((song, i) => (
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
                  <div className="py-16 text-center text-white/50 text-sm">
                    No songs found matching "{searchQuery}".
                  </div>
                )}
              </div>
            )}

            {/* VIEW: YOUR LIBRARY */}
            {currentView === 'library' && (
              <div className="space-y-6">
                {/* Library Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl ios-glass-pill flex items-center justify-center text-white">
                      <Library className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">Library</h1>
                      <p className="text-xs text-[#71717a]">Playlists, favorites &amp; collections</p>
                    </div>
                  </div>
                  <button
                    onClick={handleCreatePlaylist}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#e4e4e7] text-[#09090b] text-xs font-semibold transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New</span>
                  </button>
                </div>

                {/* Quick Pinned Monochrome Glass Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div
                    onClick={() => handleSelectView('favourites')}
                    className="group flex items-center gap-4 p-4 rounded-[20px] ios-glass-card cursor-pointer"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/[0.09] ring-1 ring-white/15 flex items-center justify-center flex-shrink-0">
                      <Heart className="w-6 h-6 fill-white text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-white truncate">Liked Songs</h3>
                      <p className="text-xs text-[#a1a1aa] tabular-nums">{syncedLikedSongs.length} tracks · Auto-synced</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/35 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>

                  <div
                    onClick={() => setIsDownloadModalOpen(true)}
                    className="group flex items-center gap-4 p-4 rounded-[20px] ios-glass-card cursor-pointer"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/[0.09] ring-1 ring-white/15 flex items-center justify-center flex-shrink-0">
                      <ArrowDownCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-white truncate">Offline Mode (Android App)</h3>
                      <p className="text-xs text-[#a1a1aa]">Save tracks to device for offline playback</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/35 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* All Playlists Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold text-white tracking-[-0.02em]">All Playlists ({playlists.length})</h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                    {playlists.map((pl) => {
                      const songCount = pl.total_songs ?? pl.song_count ?? 0;
                      return (
                        <div
                          key={pl.id}
                          onClick={() => handleSelectView('playlist', pl)}
                          className="group relative p-3 ios-glass-card rounded-[20px] cursor-pointer flex flex-col"
                        >
                          <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.04] mb-2.5 shadow-lg flex items-center justify-center ring-1 ring-white/10">
                            {pl.cover_url ? (
                              <img
                                src={pl.cover_url}
                                alt={pl.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => {
                                  (e.currentTarget as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <Disc className="w-12 h-12 text-white/30" />
                            )}
                            <div className="absolute bottom-2.5 right-2.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#e4e4e7] active:scale-95 text-[#09090b] flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                              <Play className="w-4 h-4 fill-[#09090b] ml-0.5" />
                            </div>
                          </div>
                          <span className="font-semibold text-xs sm:text-[13px] text-white truncate w-full" title={pl.name}>{pl.name}</span>
                          <p className="text-[10px] sm:text-[11px] text-[#71717a] mt-0.5 line-clamp-2 leading-relaxed">
                            {pl.description || `${songCount} tracks`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: LIKED SONGS */}
            {currentView === 'favourites' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-end text-center sm:text-left gap-5 sm:gap-6 ios-glass-card p-5 sm:p-8 rounded-[26px]">
                  <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[22px] bg-gradient-to-b from-white/[0.14] to-white/[0.04] flex items-center justify-center shadow-2xl ring-1 ring-white/15 flex-shrink-0">
                    <Heart className="w-12 h-12 sm:w-16 sm:h-16 fill-white text-white" />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/[0.08] ring-1 ring-white/12 text-[10px] uppercase font-semibold tracking-[0.08em] text-white/75">Collection</span>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em]">Liked Songs</h1>
                    <p className="text-xs text-[#a1a1aa] tabular-nums">{syncedLikedSongs.length} favourite tracks</p>
                    {syncedLikedSongs.length > 0 && (
                      <div className="pt-2">
                        <button
                          onClick={() => playSong(syncedLikedSongs[0], syncedLikedSongs)}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-[#e4e4e7] text-[#09090b] font-semibold text-sm transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-[#09090b]" />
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
                    <div className="py-12 text-center text-[#71717a] text-sm">
                      No liked songs yet. Tap the heart icon on any song.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW: RECENTLY PLAYED */}
            {currentView === 'history' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl ios-glass-pill flex items-center justify-center text-white">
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
                    <div className="py-12 text-center text-[#71717a] text-sm">
                      No listening history yet. Start playing your favorite tracks.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW: CUSTOM / CURATED PLAYLIST */}
            {currentView === 'playlist' && selectedPlaylist && (() => {
              const isSystemPlaylist = PUBLIC_PLAYLISTS.some((p) => p.id === selectedPlaylist.id);
              return (
              <div className="space-y-6">
                <div className="relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-6 p-5 sm:p-8 rounded-[26px] ios-glass-card">
                  {selectedPlaylist.cover_url && (
                    <div
                      className="absolute inset-0 bg-cover bg-center scale-125 blur-[80px] opacity-20 pointer-events-none"
                      style={{ backgroundImage: `url(${selectedPlaylist.cover_url})` }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/85 via-[#09090b]/35 to-transparent pointer-events-none" />

                  {/* Playlist Cover Art */}
                  <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-[20px] overflow-hidden shadow-2xl shadow-black/60 flex-shrink-0 ring-1 ring-white/15 bg-white/[0.04]">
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
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.05]">
                        <Disc className="w-16 h-16 text-white/30" />
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 space-y-2.5 flex-1 min-w-0 text-center sm:text-left w-full">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] backdrop-blur-md text-white/80 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] ring-1 ring-white/12">
                        {isSystemPlaylist ? 'Curated Mix' : 'Your Playlist'}
                      </span>
                      <span className="text-[11px] text-[#a1a1aa]">Lossless Studio</span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em] truncate" title={selectedPlaylist.name}>
                      {selectedPlaylist.name}
                    </h1>

                    {selectedPlaylist.description && (
                      <p className="text-xs sm:text-sm text-[#a1a1aa] max-w-xl line-clamp-2">
                        {selectedPlaylist.description}
                      </p>
                    )}

                    <p className="text-xs text-[#71717a] flex items-center justify-center sm:justify-start gap-1.5 flex-wrap tabular-nums">
                      <span>Melody</span>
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
                        className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-[#e4e4e7] disabled:opacity-40 text-[#09090b] font-semibold text-sm transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-[#09090b]" />
                        <span>Play All</span>
                      </button>

                      {!isSystemPlaylist && (
                        <button
                          onClick={() => handleDeletePlaylist(selectedPlaylist.id)}
                          className="px-4 py-2 rounded-full ios-glass-pill hover:bg-red-500/15 hover:border-red-500/30 text-white/70 hover:text-red-300 text-xs font-medium transition-colors cursor-pointer"
                        >
                          Delete Playlist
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
                      onRemoveFromPlaylist={!isSystemPlaylist ? () => handleRemoveSongFromCurrentPlaylist(song.id) : undefined}
                    />
                  ))}
                  {loading && playlistSongs.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center space-y-3">
                      <div className="w-8 h-8 border-2 border-white/70 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-[#a1a1aa] font-medium">Loading tracks...</p>
                    </div>
                  ) : playlistSongs.length === 0 ? (
                    <div className="py-16 text-center text-[#a1a1aa] space-y-2">
                      <Disc className="w-12 h-12 mx-auto text-white/20" />
                      <p className="text-sm font-medium">This playlist is currently empty.</p>
                      <p className="text-xs text-[#71717a]">Click the '+' button on any track in your library to add it here.</p>
                    </div>
                  ) : null}
                </div>
              </div>
              );
            })()}
          </div>
        </main>
      </div>

      {/* Persistent Bottom Floating Monochrome Smoked-Glass Player Dock */}
      <PlayerBar onSelectArtist={(artist) => handleSelectView('artist', artist)} />

      {/* Floating Monochrome Smoked-Glass Mobile Tab Bar (md:hidden) */}
      <div className="md:hidden px-3 pb-[max(10px,env(safe-area-inset-bottom))] z-40 flex-shrink-0 select-none">
        <nav className="flex items-center justify-around ios-glass-dock rounded-[26px] py-1.5 px-2">
          <button
            onClick={() => handleSelectView('home')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full transition-all cursor-pointer ${
              currentView === 'home'
                ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/45'
            }`}
          >
            <Home className="w-[18px] h-[18px]" />
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          <button
            onClick={() => handleSelectView('search')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full transition-all cursor-pointer ${
              currentView === 'search'
                ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/45'
            }`}
          >
            <Search className={`w-[18px] h-[18px] ${currentView === 'search' ? 'stroke-[2.4]' : ''}`} />
            <span className="text-[10px] font-semibold">Search</span>
          </button>

          <button
            onClick={() => handleSelectView('library')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full transition-all cursor-pointer ${
              currentView === 'library'
                ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/45'
            }`}
          >
            <Library className="w-[18px] h-[18px]" />
            <span className="text-[10px] font-semibold">Library</span>
          </button>

          <button
            onClick={() => setIsDownloadModalOpen(true)}
            className="flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full text-white/60 hover:text-white transition-all active:scale-95 cursor-pointer"
            title="Get Melody App"
          >
            <ArrowDownCircle className="w-[18px] h-[18px]" />
            <span className="text-[10px] font-semibold">App</span>
          </button>
        </nav>
      </div>

      {/* Interactive Modals */}
      <ActivationModal
        isOpen={isActivationOpen}
        initialTab={activationInitialTab}
        onClose={() => setIsActivationOpen(false)}
        onActivated={() => {
          loadCatalog();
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

      {/* Help & FAQ Support Modal */}
      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onOpenActivation={openVipModal}
      />

      {/* Spotify Equalizer Modal */}
      <EqualizerModal />

      {/* Immersive Now Playing Animated Theme View */}
      <NowPlayingView />

      {/* Spotify User Profile Modal */}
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

      {/* Add To Custom Playlist Modal */}
      <AddToPlaylistModal
        isOpen={!!songToAddToPlaylist}
        onClose={() => setSongToAddToPlaylist(null)}
        song={songToAddToPlaylist}
        playlists={playlists}
        onPlaylistUpdated={() => loadCatalog()}
      />

      {/* Multi-Platform Download Selector Modal (Android, TV, Windows, Mac, iOS) */}
      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
      />

      {/* 24/7 Customer Support & Help Desk Modal */}
      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        onResync={() => loadCatalog()}
      />

      {/* Sponsor Melody Modal (GitHub Sponsors & Binance USDT BEP20) */}
      <SponsorModal
        isOpen={isSponsorModalOpen}
        onClose={() => setIsSponsorModalOpen(false)}
      />
    </div>
  );
};
