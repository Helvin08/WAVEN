import React, { useState, useRef } from 'react';
import { 
  Heart, 
  ListMusic, 
  History, 
  Play, 
  FolderPlus, 
  Upload,
  Link as LinkIcon,
  Music,
  Plus
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { TRACKS } from '../../data/mockMusic';
import { TrackList } from '../home/TrackList';

export const LibraryView: React.FC = () => {
  const {
    favorites,
    playlists,
    history,
    localTracks,
    createPlaylist,
    playTrack,
    addLocalAudioFiles,
    addDirectAudioUrl,
  } = useAudio();

  const [activeTab, setActiveTab] = useState<'favorites' | 'playlists' | 'history' | 'local'>('favorites');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDirectUrlModal, setShowDirectUrlModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Direct Audio URL state
  const [directUrl, setDirectUrl] = useState('');
  const [directTitle, setDirectTitle] = useState('');
  const [directArtist, setDirectArtist] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const favoriteTracks = TRACKS.filter((t) => favorites.includes(t.id));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createPlaylist(newTitle.trim(), newDesc.trim());
    setNewTitle('');
    setNewDesc('');
    setShowCreateModal(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await addLocalAudioFiles(e.target.files);
      setActiveTab('local');
    }
  };

  const handleAddDirectUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directUrl.trim()) return;
    addDirectAudioUrl(
      directUrl.trim(),
      directTitle.trim() || 'Direct Audio Stream',
      directArtist.trim() || 'Independent Stream'
    );
    setDirectUrl('');
    setDirectTitle('');
    setDirectArtist('');
    setShowDirectUrlModal(false);
    setActiveTab('local');
  };

  return (
    <div className="space-y-8 pb-28 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
            Library
          </h1>
          <p className="text-sm text-[#989AA3] mt-1">
            Your saved tracks, custom playlists, and local authorized audio files
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* File input for local file playback */}
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-[#F5F5F7] backdrop-blur-md active:scale-95 transition-all"
            title="Upload and play authorized local MP3 / WAV audio files"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Audio</span>
          </button>

          <button
            onClick={() => setShowDirectUrlModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-[#F5F5F7] backdrop-blur-md active:scale-95 transition-all"
            title="Add authorized direct audio URL / Firebase Storage URL"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Audio URL</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#08090C] hover:bg-[#F5F5F7] text-xs font-semibold backdrop-blur-md active:scale-95 transition-all shadow-md"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New Playlist</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/[0.04] border border-white/10 w-fit backdrop-blur-xl flex-wrap">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'favorites'
              ? 'bg-white/[0.14] text-[#F5F5F7]'
              : 'text-[#989AA3] hover:text-[#F5F5F7]'
          }`}
        >
          <Heart className="w-3.5 h-3.5 text-[#ff5c8a]" />
          <span>Favorites ({favoriteTracks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('playlists')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'playlists'
              ? 'bg-white/[0.14] text-[#F5F5F7]'
              : 'text-[#989AA3] hover:text-[#F5F5F7]'
          }`}
        >
          <ListMusic className="w-3.5 h-3.5 text-white/80" />
          <span>Playlists ({playlists.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('local')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'local'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'text-[#989AA3] hover:text-emerald-300'
          }`}
        >
          <Music className="w-3.5 h-3.5 text-emerald-400" />
          <span>Local & Uploads ({localTracks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'history'
              ? 'bg-white/[0.14] text-[#F5F5F7]'
              : 'text-[#989AA3] hover:text-[#F5F5F7]'
          }`}
        >
          <History className="w-3.5 h-3.5 text-white/80" />
          <span>History ({history.length})</span>
        </button>
      </div>

      {/* Tab Content: Favorites */}
      {activeTab === 'favorites' && (
        <div>
          {favoriteTracks.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-xs font-mono text-[#989AA3]">
                  {favoriteTracks.length} Saved Tracks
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
                Tap the heart icon on any track or player to save it here.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: Playlists */}
      {activeTab === 'playlists' && (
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
      )}

      {/* Tab Content: Local & Uploads */}
      {activeTab === 'local' && (
        <div className="space-y-6">
          <div className="p-6 rounded-[28px] bg-white/[0.035] border border-white/10 backdrop-blur-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit']">
                Direct & Local Audio Files
              </h3>
              <p className="text-xs text-[#989AA3] mt-1">
                Play user-uploaded authorized MP3/WAV/FLAC files or direct audio URLs securely inside WAVEN.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Upload Local Files</span>
              </button>
              <button
                onClick={() => setShowDirectUrlModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/15 text-xs font-semibold transition-all active:scale-95"
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Add Stream URL</span>
              </button>
            </div>
          </div>

          {localTracks.length > 0 ? (
            <TrackList tracks={localTracks} showHeader={false} />
          ) : (
            <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              <Upload className="w-10 h-10 text-emerald-400/40 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#F5F5F7]">No local audio loaded yet</h3>
              <p className="text-xs text-[#989AA3] mt-1 max-w-sm mx-auto">
                Upload your local authorized music files or stream directly from Firebase Storage and custom audio URLs.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: History */}
      {activeTab === 'history' && (
        <div>
          {history.length > 0 ? (
            <TrackList tracks={history} showHeader={false} />
          ) : (
            <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              <History className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#F5F5F7]">No playback history yet</h3>
              <p className="text-xs text-[#989AA3] mt-1 max-w-sm mx-auto">
                Play any track to view your listening history here.
              </p>
            </div>
          )}
        </div>
      )}

      {/* New Custom Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-[28px] bg-[#12141c]/95 border border-white/20 shadow-2xl backdrop-blur-3xl">
            <h3 className="text-xl font-bold text-[#F5F5F7] mb-1 font-['Outfit']">
              Create New Playlist
            </h3>
            <p className="text-xs text-[#989AA3] mb-5">
              Build your custom collection
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#989AA3] mb-1.5">
                  Playlist Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Late Night Focus"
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

      {/* Add Direct Audio URL Modal */}
      {showDirectUrlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-[28px] bg-[#12141c]/95 border border-white/20 shadow-2xl backdrop-blur-3xl">
            <h3 className="text-xl font-bold text-[#F5F5F7] mb-1 font-['Outfit']">
              Add Direct Audio Stream
            </h3>
            <p className="text-xs text-[#989AA3] mb-5">
              Enter an authorized direct audio URL, Firebase Storage URL, or podcast feed
            </p>

            <form onSubmit={handleAddDirectUrl} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#989AA3] mb-1">
                  Audio Stream URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://example.com/audio.mp3"
                  value={directUrl}
                  onChange={(e) => setDirectUrl(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#989AA3] mb-1">
                  Track Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ambient Soundscape"
                  value={directTitle}
                  onChange={(e) => setDirectTitle(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#989AA3] mb-1">
                  Artist / Creator
                </label>
                <input
                  type="text"
                  placeholder="e.g. WAVEN Sound Studio"
                  value={directArtist}
                  onChange={(e) => setDirectArtist(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/40"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowDirectUrlModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-[#989AA3] hover:text-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
                >
                  Add Track
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
