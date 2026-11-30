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
  CheckCircle2,
  ArrowDownCircle,
  Crown,
  Key,
  Laptop,
  LogOut,
  Copy,
  Check,
  User,
  ShieldCheck,
  HelpCircle,
  Plus,
  PlusSquare,
  Home,
  Bell,
  Users,
  FolderArchive,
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
  const [showMobileInstallBanner, setShowMobileInstallBanner] = useState(true);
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

    const matchesLang = !selectedLanguage || s.language?.toLowerCase() === selectedLanguage.toLowerCase();
    return matchesSearch && matchesLang;
  });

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
    <div className="relative flex flex-col h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-[#07080d] text-white select-none">
      {/* Ambient Living iOS Liquid Glass Backdrop (Dynamic Blurred Album Aura + Calm Studio Mesh) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute -top-28 -left-24 w-[480px] h-[480px] rounded-full opacity-25 blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(191,90,242,0.55) 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full opacity-20 blur-[140px]"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.45) 0%, transparent 70%)' }}
        />
        {currentSong?.cover_url && (
          <div
            className="absolute inset-0 bg-cover bg-center scale-125 blur-[110px] saturate-[1.45] opacity-[0.26] transition-all duration-1000"
            style={{ backgroundImage: `url(${getFullCoverUrl(currentSong.cover_url)})` }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 80% at 50% 15%, rgba(12,13,20,0.42) 0%, rgba(7,8,13,0.82) 72%, rgba(5,6,10,0.95) 100%)',
          }}
        />
      </div>

      {/* 0. Mobile Top Dismissible Frosted Glass App Banner */}
      {showMobileInstallBanner && (
        <div className="relative z-50 md:hidden flex items-center justify-between mx-2.5 mt-2 px-3 py-2 rounded-2xl ios-glass-dock text-white flex-shrink-0 animate-fade-in">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setShowMobileInstallBanner(false)}
              className="text-white/50 hover:text-white p-1 -ml-1 transition-colors flex-shrink-0"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src="/Melody-AppIcon-1024.png"
              alt="Melody App"
              className="w-7 h-7 rounded-[9px] shadow-md ring-1 ring-white/15 flex-shrink-0 object-cover"
            />
            <div className="flex flex-col truncate">
              <span className="text-[11px] font-semibold text-white truncate flex items-center gap-1.5">
                Melody App
                <span className="px-1.5 py-0.5 text-[8px] rounded-full bg-white/10 text-white/80 font-mono">v1.2.8</span>
              </span>
              <span className="text-[10px] text-white/55 truncate">Lossless audio & offline mode</span>
            </div>
          </div>
          <button
            onClick={() => setIsDownloadModalOpen(true)}
            className="flex-shrink-0 ml-2 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-[#09090d] text-xs font-semibold active:scale-95 transition-all shadow-md flex items-center gap-1 cursor-pointer"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Get</span>
          </button>
        </div>
      )}

      {/* 1. Clean Translucent iOS Top Navigation Header */}
      <header className="relative z-40 h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between flex-shrink-0 select-none">
        {/* Left: Melody Brand Icon & Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div 
            onClick={() => handleSelectView('home')} 
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Melody Home"
          >
            <img 
              src="/Melody-AppIcon-1024.png" 
              alt="Melody Logo" 
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-[11px] shadow-lg shadow-black/40 ring-1 ring-white/15 group-hover:scale-105 transition-transform object-cover" 
            />
            <span className="text-base sm:text-[18px] font-bold tracking-[-0.025em] text-white flex items-center gap-1.5 leading-none">
              Melody
            </span>
          </div>
        </div>

        {/* Center: Frosted Home Pill + iOS Capsule Search Bar (Desktop) */}
        <div className="hidden sm:flex items-center gap-2.5 max-w-xl w-full justify-center px-2">
          <button
            onClick={() => handleSelectView('home')}
            className={`w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all flex-shrink-0 cursor-pointer ios-glass-pill active:scale-95 ${
              currentView === 'home'
                ? 'bg-white/[0.16] text-white border-white/20'
                : 'text-white/60 hover:text-white'
            }`}
            title="Home"
          >
            <Home className="w-[18px] h-[18px]" />
          </button>

          <div className="relative flex-1 max-w-[460px] group">
            <div className="flex items-center h-10 md:h-11 ios-glass-pill focus-within:bg-white/[0.12] focus-within:border-white/25 rounded-full px-3.5 md:px-4 transition-all">
              <Search className="w-4 h-4 text-white/50 group-hover:text-white/80 flex-shrink-0 mr-2.5 transition-colors" />
              <input
                type="text"
                placeholder="Search songs, artists, playlists..."
                value={searchQuery}
                onFocus={() => {
                  if (currentView !== 'search') handleSelectView('search');
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== 'search') handleSelectView('search');
                }}
                className="w-full bg-transparent text-xs sm:text-[13px] text-white placeholder:text-white/45 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-white/45 hover:text-white p-1 mr-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <div className="hidden sm:block h-4 w-[1px] bg-white/15 mx-2.5 flex-shrink-0" />
              <button
                onClick={() => handleSelectView('library')}
                title="Browse Library"
                className="hidden sm:block text-white/50 hover:text-white transition-colors flex-shrink-0 p-1 cursor-pointer"
              >
                <FolderArchive className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Section: Cohesive Frosted Glass Action Pills */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0" ref={profileMenuRef}>
          <button
            onClick={() => setIsDownloadModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white active:scale-95 text-[#09090d] text-xs sm:text-[13px] font-semibold shadow-[0_6px_20px_rgba(255,255,255,0.16)] transition-all whitespace-nowrap cursor-pointer"
            title="Download Melody for Android, TV, Windows, Mac & iOS"
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Get App</span>
            <span className="sm:hidden">App</span>
          </button>

          <button
            onClick={() => setIsSponsorModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full ios-glass-pill active:scale-95 text-white/85 hover:text-white text-xs sm:text-[13px] font-medium whitespace-nowrap cursor-pointer"
            title="Sponsor Melody on GitHub or Binance USDT (BEP20)"
          >
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
            <span className="hidden sm:inline">Sponsor</span>
          </button>

          <button
            onClick={() => setIsSupportModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full ios-glass-pill active:scale-95 text-white/80 hover:text-white text-xs sm:text-[13px] font-medium whitespace-nowrap cursor-pointer"
            title="Customer Support & Help"
          >
            <Headphones className="w-3.5 h-3.5 text-white/70" />
            <span className="hidden md:inline">Support</span>
          </button>

          <button
            onClick={() => setIsHelpOpen(true)}
            className="hidden sm:flex w-9 h-9 rounded-full ios-glass-pill text-white/65 hover:text-white items-center justify-center cursor-pointer active:scale-95"
            title="Updates & Help"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsDevicesOpen(true)}
            className="hidden md:flex w-9 h-9 rounded-full ios-glass-pill text-white/65 hover:text-white items-center justify-center cursor-pointer active:scale-95"
            title="Active Devices & Sessions"
          >
            <Users className="w-4 h-4" />
          </button>

          {/* User Profile Glass Avatar */}
          <div className="relative">
            <button
              onClick={() => userProfile ? setIsProfileMenuOpen(!isProfileMenuOpen) : openLoginModal()}
              className="relative w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center cursor-pointer active:scale-95 text-white font-semibold text-xs"
              title={userProfile ? `${userProfile.firstName} ${userProfile.surname}` : 'Log In / Profile'}
            >
              {userProfile ? (
                <span>{getInitials()}</span>
              ) : (
                <User className="w-4 h-4 text-white/75" />
              )}
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#30d158] ring-2 ring-[#07080d]" />
            </button>

            {/* Profile Frosted Glass Popover */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-[24px] ios-glass-sheet p-4 z-50 text-xs space-y-3 animate-fade-in">
                {userProfile ? (
                  <>
                    <div className="flex items-center gap-3 pb-3 border-b border-white/5">
                      <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 font-black text-sm">
                        {getInitials()}
                      </div>
                      <div className="overflow-hidden">
                        <div className="font-bold text-white text-sm truncate">
                          {userProfile.firstName} {userProfile.surname}
                        </div>
                        <div className="text-[11px] text-neutral-400 font-mono">
                          +91 {userProfile.mobile}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#0e0e16] border border-purple-500/20">
                      <div className="text-[10px] uppercase font-bold text-purple-400 tracking-wider mb-0.5">
                        Licence Key
                      </div>
                      <div className="flex items-center justify-between font-mono font-bold text-white text-xs tracking-wider">
                        <span>{userProfile.formattedKey}</span>
                        <button
                          onClick={handleCopyMenuKey}
                          className="p-1 hover:bg-white/10 rounded text-neutral-400 hover:text-white transition-colors"
                          title="Copy Key"
                        >
                          {copiedMenuKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 space-y-1">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsProfileModalOpen(true);
                        }}
                        className="w-full py-1.5 px-2.5 text-left rounded-lg hover:bg-white/5 text-neutral-300 flex items-center gap-2 transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-purple-400" />
                        <span>Account & Profile Settings</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleSelectView('liked');
                        }}
                        className="w-full py-1.5 px-2.5 text-left rounded-lg hover:bg-white/5 text-neutral-300 flex items-center gap-2 transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5 text-pink-400" />
                        <span>Liked Songs ({syncedLikedSongs.length})</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleSelectView('library');
                        }}
                        className="w-full py-1.5 px-2.5 text-left rounded-lg hover:bg-white/5 text-neutral-300 flex items-center gap-2 transition-colors"
                      >
                        <Disc className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Your Playlists ({playlists.length})</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsDevicesOpen(true);
                        }}
                        className="w-full py-1.5 px-2.5 text-left rounded-lg hover:bg-white/5 text-neutral-300 flex items-center gap-2 transition-colors"
                      >
                        <Laptop className="w-3.5 h-3.5" />
                        <span>Manage Active Devices</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full py-1.5 px-2.5 text-left rounded-lg hover:bg-red-500/10 text-red-400 flex items-center gap-2 transition-colors font-medium"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out on this Device</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <p className="text-neutral-300 text-xs">Log in to sync your custom playlists and liked tracks across all your devices.</p>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        openLoginModal();
                      }}
                      className="w-full py-2 rounded-full bg-white text-black font-extrabold text-xs hover:bg-neutral-200 transition-all cursor-pointer"
                    >
                      Log In to Cloud Sync
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace: Frosted Glass Sidebar + Floating Glass Canvas */}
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

        {/* Main Content Area: Floating iOS Translucent Glass Surface */}
        <main className="flex-1 min-h-0 flex flex-col overflow-y-auto ios-glass-shell rounded-[24px] sm:rounded-[26px] overscroll-contain">
          {/* View Router */}
          <div className="p-4 sm:p-6 md:p-7 flex-1 pb-44 md:pb-24 overflow-x-hidden">
            {/* VIEW: HOME */}
            {currentView === 'home' && (
              <div className="space-y-7 sm:space-y-9">
                {/* Editorial iOS Greeting */}
                <div className="flex items-end justify-between">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">{getGreeting()}</h1>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] ring-1 ring-white/[0.09] text-[11px] font-medium text-white/60 tabular-nums">
                    {songs.length} tracks
                  </span>
                </div>

                {/* 1. Top 6 iOS Frosted Quick-Picks Grid */}
                {songs.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                    {songs.slice(0, 6).map((song) => (
                      <div
                        key={song.id}
                        onClick={() => playSong(song, songs)}
                        className="group flex items-center gap-3 ios-glass-card rounded-[16px] overflow-hidden cursor-pointer pr-3 h-14 sm:h-16 min-w-0"
                      >
                        <img
                          src={getFullCoverUrl(song.cover_url)}
                          alt={song.title}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                          }}
                          className="w-14 h-14 sm:w-16 sm:h-16 object-cover flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="font-semibold text-[13px] sm:text-sm text-white truncate tracking-[-0.01em]">{song.title}</span>
                          <span className="text-[11px] text-white/50 truncate">{song.artist}</span>
                        </div>
                        <div className="hidden lg:flex w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#09090d] items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all flex-shrink-0">
                          <Play className="w-3.5 h-3.5 fill-[#09090d] ml-0.5" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2. Popular Artists Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.025em]">Popular Artists</h2>
                      <p className="text-xs text-white/50 mt-0.5">Explore discographies and top hits</p>
                    </div>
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
                        className="group p-3.5 sm:p-4 ios-glass-card rounded-[22px] cursor-pointer flex flex-col items-center text-center relative min-w-0 overflow-hidden"
                      >
                        <div className="relative aspect-square w-full max-w-[128px] rounded-full overflow-hidden bg-white/[0.05] mb-3 shadow-xl ring-1 ring-white/15">
                          <img
                            src={artist.img}
                            alt={artist.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/Melody-Logo-512.png';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="w-full flex items-center justify-center gap-1 min-w-0 px-1">
                          <span className="font-semibold text-xs sm:text-[13px] text-white truncate" title={artist.name}>
                            {artist.name}
                          </span>
                          <CheckCircle2 className="w-3.5 h-3.5 fill-[#0a84ff] text-white flex-shrink-0" />
                        </div>
                        <span className="text-[11px] text-white/50 mt-0.5 font-medium truncate w-full tabular-nums">
                          {artist.count} tracks
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Featured Playlists & Collections Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-[-0.025em]">Playlists & Collections</h2>
                      <p className="text-xs text-white/50 mt-0.5">Curated mixes and custom playlists</p>
                    </div>
                    <button
                      onClick={handleCreatePlaylist}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ios-glass-pill text-white text-xs font-semibold active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
                    {/* Create New Playlist Glass Card */}
                    <div
                      onClick={handleCreatePlaylist}
                      className="group p-4 ios-glass-card rounded-[20px] cursor-pointer flex flex-col items-center justify-center text-center aspect-square border-dashed border-white/15 hover:border-white/30"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.08] ring-1 ring-white/15 text-[#bf5af2] flex items-center justify-center mb-3 group-hover:scale-105 group-hover:bg-white/15 transition-all">
                        <PlusSquare className="w-6 h-6" />
                      </div>
                      <span className="font-semibold text-[13px] text-white">New Playlist</span>
                      <span className="text-[11px] text-white/45 mt-0.5">Build a collection</span>
                    </div>

                    {/* All User & Public Curated Playlists */}
                    {playlists.map((pl) => {
                      const songCount = pl.total_songs ?? pl.song_count ?? 0;
                      return (
                        <div
                          key={pl.id}
                          onClick={() => handleSelectView('playlist', pl)}
                          className="group relative p-3 ios-glass-card rounded-[20px] cursor-pointer flex flex-col"
                        >
                          <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.05] mb-3 shadow-lg flex items-center justify-center ring-1 ring-white/10">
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
                              <Disc className="w-14 h-14 text-white/30 group-hover:scale-105 transition-all duration-300" />
                            )}
                            <div className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-white/95 hover:bg-white active:scale-95 text-[#09090d] backdrop-blur-md flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.45)] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                              <Play className="w-4 h-4 fill-[#09090d] ml-0.5" />
                            </div>
                          </div>
                          <span className="font-semibold text-[13px] text-white truncate w-full tracking-[-0.01em]" title={pl.name}>{pl.name}</span>
                          <p className="text-[11px] text-white/50 mt-0.5 line-clamp-2 leading-relaxed">
                            {pl.description || `${songCount} tracks`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Sidhu Moose Wala Curated Section */}
                {sidhuSongs.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2
                          onClick={() => handleSelectView('artist', 'Sidhu Moose Wala')}
                          className="text-2xl font-bold text-white tracking-tight hover:underline cursor-pointer"
                        >
                          Sidhu Moose Wala Essentials
                        </h2>
                        <p className="text-xs text-[#b3b3b3]">295, So High, Same Beef, East Side Flow & More</p>
                      </div>
                      <button
                        onClick={() => handleSelectView('artist', 'Sidhu Moose Wala')}
                        className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline transition-colors uppercase tracking-wider"
                      >
                        Show all ({sidhuSongs.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {sidhuSongs.slice(0, 6).map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          queueContext={sidhuSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Yo Yo Honey Singh Curated Section */}
                {honeySongs.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2
                          onClick={() => handleSelectView('artist', 'Yo Yo Honey Singh')}
                          className="text-2xl font-bold text-white tracking-tight hover:underline cursor-pointer"
                        >
                          Yo Yo Honey Singh Blockbusters
                        </h2>
                        <p className="text-xs text-[#b3b3b3]">Brown Rang, Blue Eyes, Desi Kalakaar, Dope Shope & More</p>
                      </div>
                      <button
                        onClick={() => handleSelectView('artist', 'Yo Yo Honey Singh')}
                        className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline transition-colors uppercase tracking-wider"
                      >
                        Show all ({honeySongs.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {honeySongs.slice(0, 6).map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          queueContext={honeySongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Ariana Grande Curated Section */}
                {arianaSongs.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2
                          onClick={() => handleSelectView('artist', 'Ariana Grande')}
                          className="text-2xl font-bold text-white tracking-tight hover:underline cursor-pointer"
                        >
                          Ariana Grande Hits
                        </h2>
                        <p className="text-xs text-[#b3b3b3]">Positions, thank u next, Dangerous Woman, 7 rings & More</p>
                      </div>
                      <button
                        onClick={() => handleSelectView('artist', 'Ariana Grande')}
                        className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline transition-colors uppercase tracking-wider"
                      >
                        Show all ({arianaSongs.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {arianaSongs.slice(0, 6).map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          queueContext={arianaSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. The Weeknd Curated Carousel */}
                {theWeekndSongs.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2
                          onClick={() => handleSelectView('artist', 'The Weeknd')}
                          className="text-2xl font-bold text-white tracking-tight hover:underline cursor-pointer"
                        >
                          The Weeknd Essentials
                        </h2>
                        <p className="text-xs text-[#b3b3b3]">Top studio tracks and remix editions</p>
                      </div>
                      <button
                        onClick={() => handleSelectView('artist', 'The Weeknd')}
                        className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline transition-colors uppercase tracking-wider"
                      >
                        Show all ({theWeekndSongs.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {theWeekndSongs.slice(0, 6).map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          queueContext={theWeekndSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 7. Lana Del Rey Curated Carousel */}
                {lanaSongs.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2
                          onClick={() => handleSelectView('artist', 'Lana Del Rey')}
                          className="text-2xl font-bold text-white tracking-tight hover:underline cursor-pointer"
                        >
                          Lana Del Rey Collection
                        </h2>
                        <p className="text-xs text-[#b3b3b3]">Cinematic melodies and acoustic recordings</p>
                      </div>
                      <button
                        onClick={() => handleSelectView('artist', 'Lana Del Rey')}
                        className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline transition-colors uppercase tracking-wider"
                      >
                        Show all ({lanaSongs.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                      {lanaSongs.slice(0, 6).map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          queueContext={lanaSongs}
                          onSelectArtist={(a) => handleSelectView('artist', a)}
                          onAddToPlaylist={(s) => setSongToAddToPlaylist(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 8. Complete Featured Catalog Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-white tracking-tight">All Tracks</h2>
                    <span className="text-xs text-[#b3b3b3] font-medium">{filteredSongs.length} available</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
                </div>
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
                    <div className="w-10 h-10 rounded-2xl ios-glass-pill flex items-center justify-center text-[#bf5af2]">
                      <Library className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">Library</h1>
                      <p className="text-xs text-white/50">Playlists, favorites, and collections</p>
                    </div>
                  </div>
                  <button
                    onClick={handleCreatePlaylist}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 hover:bg-white text-[#09090d] text-xs font-semibold transition-all active:scale-95 shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New</span>
                  </button>
                </div>

                {/* Quick Pinned Frosted Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div
                    onClick={() => handleSelectView('favourites')}
                    className="group flex items-center gap-4 p-4 rounded-[22px] ios-glass-card cursor-pointer"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#bf5af2] to-[#ff375f] flex items-center justify-center shadow-lg ring-1 ring-white/25 flex-shrink-0">
                      <Heart className="w-6 h-6 sm:w-7 sm:h-7 fill-white text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-white truncate">Liked Songs</h3>
                      <p className="text-xs text-white/50 tabular-nums">{syncedLikedSongs.length} tracks · Auto-synced</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>

                  <div
                    onClick={() => setIsDownloadModalOpen(true)}
                    className="group flex items-center gap-4 p-4 rounded-[22px] ios-glass-card cursor-pointer"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#0a84ff] to-[#30d158] flex items-center justify-center shadow-lg ring-1 ring-white/25 flex-shrink-0">
                      <ArrowDownCircle className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-white truncate">Offline Mode (Android App)</h3>
                      <p className="text-xs text-white/50">Save tracks to device for offline playback</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* All Playlists Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-bold text-white tracking-[-0.02em]">All Playlists ({playlists.length})</h2>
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
                          <div className="relative aspect-square w-full rounded-[14px] overflow-hidden bg-white/[0.05] mb-2.5 shadow-lg flex items-center justify-center ring-1 ring-white/10">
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
                              <Disc className="w-12 h-12 text-white/35" />
                            )}
                            <div className="absolute bottom-2.5 right-2.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white active:scale-95 text-[#09090d] backdrop-blur-md flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                              <Play className="w-4 h-4 fill-[#09090d] ml-0.5" />
                            </div>
                          </div>
                          <span className="font-semibold text-xs sm:text-[13px] text-white truncate w-full" title={pl.name}>{pl.name}</span>
                          <p className="text-[10px] sm:text-[11px] text-white/50 mt-0.5 line-clamp-2 leading-relaxed">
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
                <div className="flex flex-col sm:flex-row items-center sm:items-end text-center sm:text-left gap-5 sm:gap-6 ios-glass-card p-5 sm:p-8 rounded-[28px]">
                  <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-[22px] bg-gradient-to-br from-[#bf5af2] via-[#ff375f] to-[#ff9f0a] flex items-center justify-center shadow-2xl ring-1 ring-white/25 flex-shrink-0">
                    <Heart className="w-12 h-12 sm:w-16 sm:h-16 fill-white text-white" />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/[0.1] ring-1 ring-white/15 text-[10px] uppercase font-semibold tracking-[0.08em] text-white/85">Collection</span>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em]">Liked Songs</h1>
                    <p className="text-xs text-white/55 tabular-nums">{syncedLikedSongs.length} favourite tracks</p>
                    {syncedLikedSongs.length > 0 && (
                      <div className="pt-2">
                        <button
                          onClick={() => playSong(syncedLikedSongs[0], syncedLikedSongs)}
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-white/90 text-[#09090d] font-semibold text-sm shadow-[0_10px_28px_rgba(255,255,255,0.2)] transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-[#09090d]" />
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
                    <div className="py-12 text-center text-[#b3b3b3] text-sm">
                      No liked songs yet. Tap the heart icon on any song!
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW: RECENTLY PLAYED */}
            {currentView === 'history' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Clock className="w-7 h-7 text-[#a855f7]" />
                  <h2 className="text-3xl font-black text-white">Recently Played History</h2>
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
                    <div className="py-12 text-center text-[#b3b3b3]">
                      No listening history yet. Start playing your favorite tracks!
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
                <div className="relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-6 p-5 sm:p-8 rounded-[28px] ios-glass-card">
                  {selectedPlaylist.cover_url && (
                    <div
                      className="absolute inset-0 bg-cover bg-center scale-125 blur-[70px] opacity-30 pointer-events-none"
                      style={{ backgroundImage: `url(${selectedPlaylist.cover_url})` }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090f]/80 via-[#08090f]/30 to-transparent pointer-events-none" />

                  {/* Playlist Cover Art */}
                  <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-[20px] overflow-hidden shadow-2xl shadow-black/60 flex-shrink-0 ring-1 ring-white/20 bg-white/[0.05]">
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
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.06]">
                        <Disc className="w-16 h-16 text-white/40" />
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 space-y-2.5 flex-1 min-w-0 text-center sm:text-left w-full">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/[0.1] backdrop-blur-md text-white/85 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] ring-1 ring-white/15">
                        {isSystemPlaylist ? 'Curated Playlist' : 'Your Playlist'}
                      </span>
                      <span className="text-[11px] text-white/50">Studio Audio</span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-[-0.03em] truncate" title={selectedPlaylist.name}>
                      {selectedPlaylist.name}
                    </h1>

                    {selectedPlaylist.description && (
                      <p className="text-xs sm:text-sm text-white/65 max-w-xl line-clamp-2">
                        {selectedPlaylist.description}
                      </p>
                    )}

                    <p className="text-xs text-white/50 flex items-center justify-center sm:justify-start gap-1.5 flex-wrap tabular-nums">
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
                        className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-white/90 disabled:opacity-40 text-[#09090d] font-semibold text-sm shadow-[0_10px_28px_rgba(255,255,255,0.2)] transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-[#09090d]" />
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
                      <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-neutral-400 font-medium">Loading tracks...</p>
                    </div>
                  ) : playlistSongs.length === 0 ? (
                    <div className="py-16 text-center text-neutral-400 space-y-2">
                      <Disc className="w-12 h-12 mx-auto text-purple-400/40" />
                      <p className="text-sm font-medium">This playlist is currently empty.</p>
                      <p className="text-xs text-neutral-500">Click the '+' button on any track in your library to add it here!</p>
                    </div>
                  ) : null}
                </div>
              </div>
              );
            })()}
          </div>
        </main>
      </div>

      {/* Persistent Bottom Floating iOS Glass Player Dock */}
      <PlayerBar onSelectArtist={(artist) => handleSelectView('artist', artist)} />

      {/* Floating iOS Liquid Glass Mobile Tab Bar (md:hidden) */}
      <div className="md:hidden px-3 pb-[max(10px,env(safe-area-inset-bottom))] z-40 flex-shrink-0 select-none">
        <nav className="flex items-center justify-around ios-glass-dock rounded-[26px] py-1.5 px-2">
          <button
            onClick={() => handleSelectView('home')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full transition-all cursor-pointer ${
              currentView === 'home'
                ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/55'
            }`}
          >
            <Home className={`w-[18px] h-[18px] ${currentView === 'home' ? 'text-[#bf5af2]' : ''}`} />
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          <button
            onClick={() => handleSelectView('search')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full transition-all cursor-pointer ${
              currentView === 'search'
                ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/55'
            }`}
          >
            <Search className={`w-[18px] h-[18px] ${currentView === 'search' ? 'text-[#bf5af2] stroke-[2.5]' : ''}`} />
            <span className="text-[10px] font-semibold">Search</span>
          </button>

          <button
            onClick={() => handleSelectView('library')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full transition-all cursor-pointer ${
              currentView === 'library'
                ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'text-white/55'
            }`}
          >
            <Library className={`w-[18px] h-[18px] ${currentView === 'library' ? 'text-[#bf5af2]' : ''}`} />
            <span className="text-[10px] font-semibold">Library</span>
          </button>

          <button
            onClick={() => setIsDownloadModalOpen(true)}
            className="flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-full text-white/70 hover:text-white transition-all active:scale-95 cursor-pointer"
            title="Get Melody App"
          >
            <div className="relative">
              <ArrowDownCircle className="w-[18px] h-[18px] text-[#bf5af2]" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#30d158]" />
            </div>
            <span className="text-[10px] font-semibold text-white">App</span>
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
