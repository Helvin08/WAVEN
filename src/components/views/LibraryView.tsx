import React, { useState } from 'react';
import { 
  Heart, 
  ListMusic, 
  History, 
  Play, 
  Plus
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { TrackList } from '../home/TrackList';

interface LibraryViewProps {
  initialTab?: 'favorites' | 'playlists' | 'history';
}

export const LibraryView: React.FC<LibraryViewProps> = ({ initialTab = 'favorites' }) => {
  const {
    favorites,
    playlists,
    history,
    catalogTracks,
    createPlaylist,
    playTrack,
  } = useAudio();

  const [activeTab, setActiveTab] = useState<'favorites' | 'playlists' | 'history'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const favoriteTracks = catalogTracks.filter((t) => favorites.includes(t.id));
  const r2History = history.filter((t) => catalogTracks.some((cat) => cat.id === t.id));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createPlaylist(newTitle.trim(), newDesc.trim());
    setNewTitle('');
    setNewDesc('');
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6 pb-20 pt-1">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] tracking-tight">
          Library
        </h1>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-xs font-medium text-[var(--color-text-primary)] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Playlist</span>
        </button>
      </div>

      {/* Apple Minimal Segmented Control */}
      <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-full border border-black/5 dark:border-white/5 w-fit">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
            activeTab === 'favorites'
              ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          Favorites ({favoriteTracks.length})
        </button>

        <button
          onClick={() => setActiveTab('playlists')}
          className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
            activeTab === 'playlists'
              ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          Playlists ({playlists.length})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
            activeTab === 'history'
              ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          History ({r2History.length})
        </button>
      </div>

      {/* Tab Content: Favorites */}
      {activeTab === 'favorites' && (
        <div>
          {favoriteTracks.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs text-[var(--color-text-secondary)]">
                  {favoriteTracks.length} song{favoriteTracks.length === 1 ? '' : 's'}
                </span>
                <button
                  onClick={() => playTrack(favoriteTracks[0], favoriteTracks)}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
                >
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                  <span>Play</span>
                </button>
              </div>
              <TrackList tracks={favoriteTracks} showHeader={false} />
            </div>
          ) : (
            <div className="py-16 text-center text-[var(--color-text-secondary)]">
              <Heart className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">No favorite songs</p>
              <p className="text-xs text-[var(--color-text-tertiary)] mt-1">Songs you favorite will appear here</p>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Playlists */}
      {activeTab === 'playlists' && (
        <div>
          {playlists.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  onClick={() => {
                    if (playlist.tracks.length > 0) {
                      playTrack(playlist.tracks[0], playlist.tracks);
                    }
                  }}
                  className="group cursor-pointer select-none"
                >
                  <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm mb-2">
                    <img
                      src={playlist.artwork}
                      alt={playlist.title}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                        <Play className="w-4 h-4 fill-current ml-0.5 text-black" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                    {playlist.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] truncate">
                    {playlist.tracks.length} song{playlist.tracks.length === 1 ? '' : 's'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-[var(--color-text-secondary)]">
              <ListMusic className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">No playlists</p>
              <p className="text-xs text-[var(--color-text-tertiary)] mt-1">Create playlists to group your favorite music</p>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: History */}
      {activeTab === 'history' && (
        <div>
          {r2History.length > 0 ? (
            <TrackList tracks={r2History} showHeader={false} />
          ) : (
            <div className="py-16 text-center text-[var(--color-text-secondary)]">
              <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">No listening history</p>
              <p className="text-xs text-[var(--color-text-tertiary)] mt-1">Music you listen to will appear here</p>
            </div>
          )}
        </div>
      )}

      {/* Minimal Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-4">
              New Playlist
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-[var(--color-text-secondary)] block mb-1">
                  Playlist Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="My Playlist"
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                />
              </div>

              <div>
                <label className="text-xs text-[var(--color-text-secondary)] block mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description"
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] text-xs font-semibold hover:opacity-90"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
