import React, { useState } from 'react';
import { X, Plus, Check, Music, Loader2 } from 'lucide-react';
import { Song, Playlist } from '../types';
import { addSongToPlaylist, createPlaylist } from '../services/api';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  song: Song | null;
  playlists: Playlist[];
  onPlaylistUpdated: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  isOpen,
  onClose,
  song,
  playlists,
  onPlaylistUpdated,
}) => {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [addingToId, setAddingToId] = useState<number | null>(null);
  const [addedSuccessId, setAddedSuccessId] = useState<number | null>(null);

  if (!isOpen || !song) return null;

  const handleAdd = async (playlistId: number) => {
    setAddingToId(playlistId);
    try {
      const ok = await addSongToPlaylist(playlistId, song.id);
      if (ok) {
        setAddedSuccessId(playlistId);
        onPlaylistUpdated();
        setTimeout(() => {
          setAddedSuccessId(null);
          onClose();
        }, 800);
      }
    } catch {}
    setAddingToId(null);
  };

  const handleCreateAndAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    setIsCreating(true);
    try {
      const pl = await createPlaylist(newPlaylistName.trim());
      if (pl) {
        await addSongToPlaylist(pl.id, song.id);
        setNewPlaylistName('');
        onPlaylistUpdated();
        setAddedSuccessId(pl.id);
        setTimeout(() => {
          setAddedSuccessId(null);
          onClose();
        }, 800);
      }
    } catch {}
    setIsCreating(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[28px] ios-glass-sheet flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 pb-4 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white tracking-[-0.02em]">Add to Playlist</h2>
            <p className="text-xs text-[#a1a1aa] truncate max-w-[280px]">
              {song.title} · {song.artist}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-white/55 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Create New Playlist Input */}
        <form onSubmit={handleCreateAndAdd} className="p-4 border-b border-white/[0.07] bg-white/[0.02]">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="New playlist name..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="flex-1 px-3.5 py-2 text-xs rounded-full bg-black/45 border border-white/[0.1] text-white placeholder-white/35 focus:outline-none focus:border-white/35"
            />
            <button
              type="submit"
              disabled={isCreating || !newPlaylistName.trim()}
              className="px-4 py-2 text-xs font-bold rounded-full bg-[#d4f458] hover:bg-[#c6e845] disabled:opacity-40 text-[#0b0b0f] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>Create</span>
            </button>
          </div>
        </form>

        {/* Existing Playlists */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1 custom-scrollbar">
          {playlists.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#71717a]">
              <Music className="w-8 h-8 mx-auto mb-2 text-white/25" />
              No playlists yet. Enter a name above to create one.
            </div>
          ) : (
            playlists.map((pl) => (
              <button
                key={pl.id}
                onClick={() => handleAdd(pl.id)}
                disabled={addingToId === pl.id || addedSuccessId === pl.id}
                className="w-full p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.07] flex items-center justify-between text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.08] border border-white/[0.1] flex items-center justify-center text-white/75 flex-shrink-0">
                    <Music className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-white text-xs truncate">
                      {pl.name}
                    </div>
                    <div className="text-[10px] text-[#71717a] tabular-nums">
                      {pl.total_songs || 0} songs
                    </div>
                  </div>
                </div>

                <div className="p-2 text-white/50 group-hover:text-white flex-shrink-0">
                  {addedSuccessId === pl.id ? (
                    <span className="flex items-center gap-1 text-xs text-[#d4f458] font-semibold">
                      <Check className="w-4 h-4" /> Added
                    </span>
                  ) : addingToId === pl.id ? (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
