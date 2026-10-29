import React, { useState } from 'react';
import { 
  Heart, 
  ListMusic, 
  History, 
  Play, 
  FolderPlus, 
  Upload,
  Cloud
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
    setShowAdminModal,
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

  // Favorites are strictly from the Cloudflare R2 catalog
  const favoriteTracks = catalogTracks.filter((t) => favorites.includes(t.id));

  // History is strictly from Cloudflare R2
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
    <div className="space-y-8 pb-28 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
              Library
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] sm:text-[11px] font-mono">
              <Cloud className="w-3 h-3" />
              <span>R2 Library</span>
            </span>
          </div>
          <p className="text-sm text-[#989AA3] mt-1">
            Your saved favorites, custom playlists, and listening history from Cloudflare R2 bucket "waven"
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAdminModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-[#F5F5F7] backdrop-blur-md active:scale-95 transition-all"
            title="Upload audio directly to Cloudflare R2 bucket 'waven'"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Upload to R2</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#08090C] hover:bg-[#F5F5F7] text-xs font-semibold backdrop-blur-md active:scale-95 transition-all shadow-md"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New Playlist</span>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10 w-full max-w-full overflow-x-auto no-scrollbar touch-pan-x backdrop-blur-xl">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
            activeTab === 'favorites'
              ? 'bg-white/[0.14] text-[#F5F5F7] shadow-sm'
              : 'text-[#989AA3] hover:text-[#F5F5F7]'
          }`}
        >
          <Heart className="w-3.5 h-3.5 text-[#ff5c8a]" />
          <span>Favorites ({favoriteTracks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('playlists')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
            activeTab === 'playlists'
              ? 'bg-white/[0.14] text-[#F5F5F7] shadow-sm'
              : 'text-[#989AA3] hover:text-[#F5F5F7]'
          }`}
        >
          <ListMusic className="w-3.5 h-3.5 text-white/80" />
          <span>Playlists ({playlists.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
            activeTab === 'history'
              ? 'bg-white/[0.14] text-[#F5F5F7] shadow-sm'
              : 'text-[#989AA3] hover:text-[#F5F5F7]'
          }`}
        >
          <History className="w-3.5 h-3.5 text-white/80" />
          <span>History ({r2History.length})</span>
        </button>
      </div>

      {/* Tab Content: Favorites */}
      {activeTab === 'favorites' && (
        <div>
          {favoriteTracks.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-xs font-mono text-[#989AA3]">
                  {favoriteTracks.length} Saved R2 Tracks
                </span>
                <button
                  onClick={() => playTrack(favoriteTracks[0], favoriteTracks)}
                  className="flex items-center gap-2 px-5 py-2 rounded-full bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Favorites</span>
                </button>
              </div>
              <TrackList tracks={favoriteTracks} showHeader={false} />
            </div>
          ) : (
            <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              <Heart className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#F5F5F7]">No favorite tracks yet</h3>
              <p className="text-xs text-[#989AA3] mt-1 max-w-sm mx-auto">
                Tap the heart icon on any R2 track to save it to your favorites.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Playlists */}
      {activeTab === 'playlists' && (
        <div>
          {playlists.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  onClick={() => {
                    if (playlist.tracks.length > 0) {
                      playTrack(playlist.tracks[0], playlist.tracks);
                    }
                  }}
                  className="group p-5 rounded-[24px] bg-white/[0.035] hover:bg-white/[0.07] border border-white/10 hover:border-white/20 backdrop-blur-xl transition-all cursor-pointer shadow-glass-sm hover:-translate-y-1 relative"
                >
                  <div className="aspect-video w-full rounded-2xl overflow-hidden mb-4 relative ring-1 ring-white/10">
                    <img
                      src={playlist.artwork}
                      alt={playlist.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-between p-3">
                      <span className="text-xs font-mono text-white/90">
                        {playlist.tracks.length} Tracks
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#F5F5F7] group-hover:text-white transition-colors truncate">
                      {playlist.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#989AA3] mt-1 line-clamp-2">
                    {playlist.description || `Created by ${playlist.createdBy}`}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              <ListMusic className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#F5F5F7]">No custom playlists yet</h3>
              <p className="text-xs text-[#989AA3] mt-1 max-w-sm mx-auto">
                Create a playlist to group your favorite songs from Cloudflare R2.
              </p>
              <div className="pt-3">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>Create Playlist</span>
                </button>
              </div>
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
            <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              <History className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#F5F5F7]">No playback history yet</h3>
              <p className="text-xs text-[#989AA3] mt-1 max-w-sm mx-auto">
                Play any track from your R2 library to view your listening history here.
              </p>
            </div>
          )}
        </div>
      )}

      {/* New Custom Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xl animate-in fade-in">
          <div className="w-full max-w-md p-5 sm:p-6 rounded-[28px] bg-[#12141c]/95 border border-white/20 shadow-2xl backdrop-blur-3xl max-h-[88vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-[#F5F5F7] mb-1 font-['Outfit']">
              Create New Playlist
            </h3>
            <p className="text-xs text-[#989AA3] mb-5">
              Build your custom collection with songs from Cloudflare R2
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#989AA3] mb-1.5">
                  Playlist Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Late Night Spatial"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-[#F5F5F7] placeholder-[#989AA3]/50 focus:outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#989AA3] mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes or description"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-[#F5F5F7] placeholder-[#989AA3]/50 focus:outline-none focus:border-white/40"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-[#989AA3] hover:text-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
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
