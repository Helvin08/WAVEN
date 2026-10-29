import React, { useState } from 'react';
import { 
  X, 
  RefreshCw, 
  LogOut, 
  CheckCircle2, 
  Crown, 
  Sliders, 
  ExternalLink,
  Music,
  Disc3,
  Users,
  Clock,
  Sparkles,
  Info
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

interface SpotifyConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SpotifyConnectModal: React.FC<SpotifyConnectModalProps> = ({ isOpen, onClose }) => {
  const {
    spotifyUser,
    isSpotifyConnected,
    isSpotifySyncing,
    spotifySyncData,
    spotifyPremium,
    spotifySdkReady,
    spotifyClientId,
    connectSpotify,
    disconnectSpotify,
    syncSpotifyData,
    setSpotifyClientIdCustom,
  } = useAudio();

  const [customClientId, setCustomClientId] = useState(spotifyClientId);
  const [showConfig, setShowConfig] = useState(!spotifyClientId);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const currentRedirectUri = `${window.location.origin}${window.location.pathname}`;

  const handleSaveClientId = (e: React.FormEvent) => {
    e.preventDefault();
    setSpotifyClientIdCustom(customClientId.trim());
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const formatLastSync = (timestamp: number | null) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[32px] bg-[#10121a]/95 border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)] backdrop-blur-3xl p-6 sm:p-7 text-[#F5F5F7]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#989AA3] hover:text-[#F5F5F7] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#1DB954]/20 border border-[#1DB954]/40 flex items-center justify-center shadow-lg shadow-[#1DB954]/10">
            {/* Spotify Official Vector Logo */}
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#1DB954]">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
            </svg>
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
              Spotify Integration
            </h2>
            <p className="text-xs text-[#989AA3]">
              Synchronize playlists, saved tracks, and stream via Web Playback
            </p>
          </div>
        </div>

        {/* Connected State View */}
        {isSpotifyConnected && spotifyUser ? (
          <div className="space-y-6">
            {/* User Profile Card */}
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={
                    spotifyUser.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                  }
                  alt={spotifyUser.display_name}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#1DB954]/50"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white truncate">
                      {spotifyUser.display_name}
                    </h4>
                    <span className="flex items-center gap-1 text-[10px] text-[#1DB954] font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Connected
                    </span>
                  </div>
                  <p className="text-xs text-[#989AA3] truncate mt-0.5">
                    {spotifyUser.email || `@${spotifyUser.id}`}
                  </p>
                </div>
              </div>

              {/* Premium / Free Tier Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 text-xs font-medium">
                {spotifyPremium ? (
                  <>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-amber-300 font-semibold text-[11px]">Premium</span>
                  </>
                ) : (
                  <>
                    <Info className="w-3.5 h-3.5 text-[#989AA3]" />
                    <span className="text-[#989AA3] text-[11px]">Free Tier</span>
                  </>
                )}
              </div>
            </div>

            {/* Sync Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
                <Music className="w-4 h-4 text-[#1DB954] mx-auto mb-1" />
                <span className="text-base font-bold text-white font-mono">
                  {spotifySyncData?.playlists.length || 0}
                </span>
                <p className="text-[10px] text-[#989AA3]">Playlists</p>
              </div>

              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
                <Sparkles className="w-4 h-4 text-[#A9C7FF] mx-auto mb-1" />
                <span className="text-base font-bold text-white font-mono">
                  {spotifySyncData?.savedTracks.length || 0}
                </span>
                <p className="text-[10px] text-[#989AA3]">Saved Songs</p>
              </div>

              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
                <Disc3 className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                <span className="text-base font-bold text-white font-mono">
                  {spotifySyncData?.savedAlbums.length || 0}
                </span>
                <p className="text-[10px] text-[#989AA3]">Albums</p>
              </div>

              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
                <Users className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <span className="text-base font-bold text-white font-mono">
                  {spotifySyncData?.followedArtists.length || 0}
                </span>
                <p className="text-[10px] text-[#989AA3]">Artists</p>
              </div>
            </div>

            {/* Web Playback SDK Status Information */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#989AA3]">Web Playback SDK Status:</span>
                <span className={`font-mono text-[11px] ${spotifySdkReady ? 'text-[#1DB954]' : 'text-amber-400'}`}>
                  {spotifySdkReady ? 'Ready (WAVEN Glass Player)' : 'Standby / External'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#989AA3]">Last Library Sync:</span>
                <span className="font-mono text-[11px] text-white/80">
                  {formatLastSync(spotifySyncData?.lastSyncedAt || null)}
                </span>
              </div>
            </div>

            {/* Sync and Disconnect Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => syncSpotifyData()}
                disabled={isSpotifySyncing}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#1DB954] text-black font-semibold text-xs hover:bg-[#1ed760] active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-[#1DB954]/20"
              >
                <RefreshCw className={`w-4 h-4 ${isSpotifySyncing ? 'animate-spin' : ''}`} />
                <span>{isSpotifySyncing ? 'Syncing...' : 'Sync Spotify Library'}</span>
              </button>

              <button
                onClick={() => {
                  disconnectSpotify();
                }}
                className="flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs text-[#ff5c8a] transition-colors"
                title="Disconnect account"
              >
                <LogOut className="w-4 h-4" />
                <span>Disconnect</span>
              </button>
            </div>
          </div>
        ) : (
          /* Disconnected State View */
          <div className="space-y-6">
            {/* Feature Highlights */}
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[#1DB954]/15 text-[#1DB954] mt-0.5">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Seamless Library Sync</h4>
                  <p className="text-[11px] text-[#989AA3] mt-0.5">
                    Import your playlists, liked tracks, saved albums, and recent history into WAVEN's Liquid Glass UI.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[#A9C7FF]/15 text-[#A9C7FF] mt-0.5">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Official Spotify Web Playback</h4>
                  <p className="text-[11px] text-[#989AA3] mt-0.5">
                    Stream full tracks directly inside WAVEN using Spotify Web Playback SDK (Premium required by Spotify policy).
                  </p>
                </div>
              </div>
            </div>

            {/* Client ID Configuration Section */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/90">Spotify OAuth Configuration</span>
                <button
                  type="button"
                  onClick={() => setShowConfig(!showConfig)}
                  className="text-[11px] text-[#A9C7FF] hover:underline"
                >
                  {showConfig ? 'Hide Config' : 'View / Edit Config'}
                </button>
              </div>

              {showConfig && (
                <form onSubmit={handleSaveClientId} className="space-y-3 pt-2">
                  <div>
                    <label className="block text-[11px] text-[#989AA3] mb-1 font-medium">
                      Spotify Client ID:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 7a3b4c5d6e7f8g9h0i..."
                      value={customClientId}
                      onChange={(e) => setCustomClientId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#989AA3] mb-1 font-medium">
                      Required Redirect URI:
                    </label>
                    <div className="px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-[11px] font-mono text-[#1DB954] break-all select-all">
                      {currentRedirectUri}
                    </div>
                    <p className="text-[10px] text-[#989AA3] mt-1">
                      Add this exact URI in your Spotify Developer Dashboard under <strong>Settings → Redirect URIs</strong>.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    {saveSuccess && (
                      <span className="text-xs text-[#1DB954] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                      </span>
                    )}
                    <button
                      type="submit"
                      className="ml-auto px-4 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
                    >
                      Save Client ID
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* February 2026 Developer Policy Notice */}
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                <Info className="w-4 h-4" />
                <span>Spotify Developer Mode (Feb 2026 Policy)</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-200/80">
                Apps in Spotify Development Mode are restricted to <strong>5 allowlisted users</strong>, and the app creator must have an active Spotify Premium subscription. Ensure your Spotify account is added to the User Management allowlist in the Spotify Developer Dashboard.
              </p>
            </div>

            {/* Connect Button */}
            <button
              onClick={() => connectSpotify()}
              disabled={!spotifyClientId && !customClientId}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl bg-[#1DB954] hover:bg-[#1ed760] active:scale-[0.98] text-black font-bold text-sm shadow-xl shadow-[#1DB954]/25 transition-all disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-black">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
              </svg>
              <span>Connect with Spotify</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
