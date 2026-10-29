import React, { useState } from 'react';
import { 
  Heart, 
  ListMusic, 
  History, 
  Play, 
  FolderPlus, 
  RefreshCw, 
  ExternalLink,
  Crown,
  Disc3,
  Users
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { TRACKS } from '../../data/mockMusic';
import { TrackList } from '../home/TrackList';
import { SpotifyConnectModal } from './SpotifyConnectModal';

export const LibraryView: React.FC = () => {
  const {
    favorites,
    playlists,
    history,
    createPlaylist,
    playTrack,
    isSpotifyConnected,
    spotifyUser,
    spotifySyncData,
    isSpotifySyncing,
    syncSpotifyData,
    spotifyPremium,
    spotifyPlaylists,
    spotifyTracks,
    openInSpotify,
  } = useAudio();

  const [activeTab, setActiveTab] = useState<'favorites' | 'playlists' | 'history' | 'spotify'>('favorites');
  const [spotifyFilter, setSpotifyFilter] = useState<'all' | 'playlists' | 'tracks' | 'recent' | 'artists'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSpotifyModal, setShowSpotifyModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const favoriteTracks = TRACKS.filter((t) => favorites.includes(t.id));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createPlaylist(newTitle.trim(), newDesc.trim());
    setNewTitle('');
    setNewDesc('');
    setShowCreateModal(false);
  };

  const formatLastSync = (timestamp: number | null) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
            Your saved tracks, custom playlists, and synchronized Spotify collection
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowSpotifyModal(true)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold backdrop-blur-md active:scale-95 transition-all ${
              isSpotifyConnected
                ? 'bg-[#1DB954]/15 border-[#1DB954]/30 text-[#1DB954] hover:bg-[#1DB954]/25'
                : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-[#F5F5F7]'
            }`}
          >
            {/* Spotify Logo */}
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
            </svg>
            <span>{isSpotifyConnected ? 'Spotify Connected' : 'Connect Spotify'}</span>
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

        <button
          onClick={() => setActiveTab('spotify')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'spotify'
              ? 'bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/30'
              : 'text-[#989AA3] hover:text-[#1DB954]'
          }`}
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
          </svg>
          <span>Spotify Synced</span>
          {isSpotifyConnected && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-pulse" />
          )}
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
          {playlists.map((playlist) => {
            const isSpotify = playlist.source === 'spotify';
            return (
              <div
                key={playlist.id}
                onClick={() => {
                  if (playlist.tracks.length > 0) {
                    playTrack(playlist.tracks[0], playlist.tracks);
                  } else if (isSpotify && playlist.spotifyUrl) {
                    openInSpotify(playlist.spotifyUrl);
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
                    {isSpotify && (
                      <span className="px-2 py-0.5 rounded-full bg-[#1DB954]/80 text-[10px] font-semibold text-black uppercase tracking-wider flex items-center gap-1">
                        Spotify
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#F5F5F7] group-hover:text-white transition-colors truncate">
                    {playlist.title}
                  </h3>
                  {isSpotify && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openInSpotify(playlist.spotifyUrl);
                      }}
                      className="p-1 rounded-full text-[#989AA3] hover:text-[#1DB954]"
                      title="Play on Spotify"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-[#989AA3] mt-1 line-clamp-2">
                  {playlist.description || `Created by ${playlist.createdBy}`}
                </p>
              </div>
            );
          })}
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

      {/* Tab Content: Spotify Synced Collection */}
      {activeTab === 'spotify' && (
        <div className="space-y-6">
          {!isSpotifyConnected ? (
            /* Disconnected Liquid Glass Card */
            <div className="p-10 sm:p-14 text-center rounded-[32px] bg-white/[0.035] border border-white/10 backdrop-blur-2xl shadow-xl max-w-2xl mx-auto space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-[#1DB954]/20 border border-[#1DB954]/40 flex items-center justify-center mx-auto shadow-lg shadow-[#1DB954]/20">
                <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1DB954]">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
                </svg>
              </div>

              <h2 className="text-2xl font-bold text-white font-['Outfit']">
                Connect Spotify to WAVEN
              </h2>
              <p className="text-sm text-[#989AA3] max-w-md mx-auto leading-relaxed">
                Seamlessly import your playlists, saved tracks, and recently played songs into WAVEN's Apple Liquid Glass interface with full Web Playback SDK streaming.
              </p>

              <div className="pt-2">
                <button
                  onClick={() => setShowSpotifyModal(true)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-sm shadow-xl shadow-[#1DB954]/25 active:scale-95 transition-all"
                >
                  <span>Connect with Spotify</span>
                </button>
              </div>
            </div>
          ) : (
            /* Connected Spotify View */
            <div className="space-y-6">
              {/* Profile & Sync Control Ribbon */}
              <div className="p-5 rounded-[28px] bg-white/[0.04] border border-white/10 backdrop-blur-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      spotifyUser?.images?.[0]?.url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={spotifyUser?.display_name || 'Spotify User'}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#1DB954]/40"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white truncate">
                        {spotifyUser?.display_name}
                      </h3>
                      {spotifyPremium ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-semibold border border-amber-400/30">
                          <Crown className="w-3 h-3" /> Premium
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#989AA3] px-2 py-0.5 rounded-full bg-white/10">
                          Free Account
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#989AA3] mt-0.5">
                      Last synchronized at {formatLastSync(spotifySyncData?.lastSyncedAt || null)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => syncSpotifyData()}
                    disabled={isSpotifySyncing}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-white transition-all active:scale-95 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSpotifySyncing ? 'animate-spin text-[#1DB954]' : ''}`} />
                    <span>{isSpotifySyncing ? 'Syncing...' : 'Sync Now'}</span>
                  </button>

                  <button
                    onClick={() => setShowSpotifyModal(true)}
                    className="p-2 rounded-full text-[#989AA3] hover:text-white hover:bg-white/10 transition-colors"
                    title="Spotify Settings"
                  >
                    <ListMusic className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-Filters */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(['all', 'playlists', 'tracks', 'recent', 'artists'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSpotifyFilter(filter)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                      spotifyFilter === filter
                        ? 'bg-[#1DB954] text-black font-bold'
                        : 'bg-white/[0.04] text-[#989AA3] hover:text-white hover:bg-white/[0.08] border border-white/5'
                    }`}
                  >
                    {filter === 'all' && `All Items`}
                    {filter === 'playlists' && `Playlists (${spotifySyncData?.playlists.length || 0})`}
                    {filter === 'tracks' && `Saved Songs (${spotifySyncData?.savedTracks.length || 0})`}
                    {filter === 'recent' && `Recently Played (${spotifySyncData?.recentlyPlayed.length || 0})`}
                    {filter === 'artists' && `Followed Artists (${spotifySyncData?.followedArtists.length || 0})`}
                  </button>
                ))}
              </div>

              {/* Sub-Filter Content */}
              {(spotifyFilter === 'all' || spotifyFilter === 'playlists') && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-lg font-bold text-white font-['Outfit']">
                      Spotify Playlists
                    </h3>
                  </div>

                  {spotifyPlaylists.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                      {spotifyPlaylists.map((playlist) => (
                        <div
                          key={playlist.id}
                          onClick={() => {
                            if (playlist.spotifyUrl) {
                              openInSpotify(playlist.spotifyUrl);
                            }
                          }}
                          className="group p-4 rounded-2xl bg-white/[0.035] hover:bg-white/[0.07] border border-white/10 hover:border-white/20 backdrop-blur-xl transition-all cursor-pointer"
                        >
                          <div className="aspect-square w-full rounded-xl overflow-hidden mb-3 relative ring-1 ring-white/10">
                            <img
                              src={playlist.artwork}
                              alt={playlist.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[9px] font-mono text-[#1DB954]">
                              Spotify
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-white truncate">
                              {playlist.title}
                            </h4>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openInSpotify(playlist.spotifyUrl);
                              }}
                              className="p-1 rounded-full text-[#989AA3] hover:text-[#1DB954]"
                              title="Play on Spotify"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-[#989AA3] mt-0.5 line-clamp-1">
                            {playlist.description || `By ${playlist.createdBy}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-white/5">
                      <p className="text-xs text-[#989AA3]">No accessible Spotify playlists found.</p>
                    </div>
                  )}
                </div>
              )}

              {(spotifyFilter === 'all' || spotifyFilter === 'tracks') && (
                <div className="space-y-4 pt-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-lg font-bold text-white font-['Outfit']">
                      Saved Songs
                    </h3>
                  </div>

                  {spotifyTracks.length > 0 ? (
                    <TrackList tracks={spotifyTracks} showHeader={false} />
                  ) : (
                    <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-white/5">
                      <p className="text-xs text-[#989AA3]">No saved songs found in Spotify library.</p>
                    </div>
                  )}
                </div>
              )}

              {(spotifyFilter === 'recent') && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white font-['Outfit'] px-1">
                    Recently Played on Spotify
                  </h3>
                  {spotifySyncData?.recentlyPlayed && spotifySyncData.recentlyPlayed.length > 0 ? (
                    <TrackList
                      tracks={spotifySyncData.recentlyPlayed.map((t) => ({
                        id: `spotify-recent-${t.id}`,
                        title: t.name,
                        artist: t.artists?.map((a) => a.name).join(', ') || 'Spotify Artist',
                        album: t.album?.name || 'Spotify Single',
                        artwork: t.album?.images?.[0]?.url || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
                        audioUrl: '',
                        duration: Math.round(t.duration_ms / 1000),
                        genre: 'Spotify',
                        accentColor: '#1DB954',
                        source: 'spotify',
                        spotifyUri: t.uri,
                        spotifyUrl: t.external_urls?.spotify,
                        spotifyId: t.id,
                        isPlayableOnWeb: true,
                      }))}
                      showHeader={false}
                    />
                  ) : (
                    <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-white/5">
                      <p className="text-xs text-[#989AA3]">No recently played Spotify tracks available.</p>
                    </div>
                  )}
                </div>
              )}

              {(spotifyFilter === 'artists') && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white font-['Outfit'] px-1">
                    Followed Artists
                  </h3>
                  {spotifySyncData?.followedArtists && spotifySyncData.followedArtists.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {spotifySyncData.followedArtists.map((artist) => (
                        <div
                          key={artist.id}
                          onClick={() => openInSpotify(artist.external_urls?.spotify)}
                          className="group p-4 rounded-2xl bg-white/[0.035] hover:bg-white/[0.07] border border-white/10 hover:border-white/20 backdrop-blur-xl text-center cursor-pointer transition-all"
                        >
                          <img
                            src={
                              artist.images?.[0]?.url ||
                              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80'
                            }
                            alt={artist.name}
                            className="w-20 h-20 rounded-full object-cover mx-auto mb-3 ring-2 ring-white/10 group-hover:scale-105 transition-transform"
                          />
                          <h4 className="text-xs font-bold text-white truncate">
                            {artist.name}
                          </h4>
                          <p className="text-[10px] text-[#989AA3] mt-0.5">
                            {artist.followers?.total ? `${artist.followers.total.toLocaleString()} followers` : 'Spotify Artist'}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-white/5">
                      <p className="text-xs text-[#989AA3]">No followed Spotify artists found.</p>
                    </div>
                  )}
                </div>
              )}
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

      {/* Spotify Connection & Sync Management Modal */}
      <SpotifyConnectModal
        isOpen={showSpotifyModal}
        onClose={() => setShowSpotifyModal(false)}
      />
    </div>
  );
};
