import React from 'react';
import { AlertCircle, ExternalLink, X, Crown, RefreshCw } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const SpotifyBanner: React.FC = () => {
  const { 
    spotifyError, 
    clearSpotifyError, 
    openInSpotify, 
    currentTrack,
    isSpotifySyncing,
    syncSpotifyData 
  } = useAudio();

  if (!spotifyError && !isSpotifySyncing) return null;

  if (isSpotifySyncing) {
    return (
      <aside 
        aria-label="Spotify Synchronization Status"
        className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] animate-in fade-in slide-in-from-top-4 duration-300"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-full bg-[#12141c]/90 border border-[#1DB954]/30 backdrop-blur-2xl shadow-[0_12px_36px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(29,185,84,0.3)] text-xs text-[#F5F5F7]">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-3.5 h-3.5 text-[#1DB954] animate-spin" />
            <span>Syncing your Spotify library...</span>
          </div>
          <span className="text-[10px] text-[#989AA3] font-mono">Feb 2026 API</span>
        </div>
      </aside>
    );
  }

  const isPremiumNotice = spotifyError?.toLowerCase().includes('premium');

  return (
    <aside 
      aria-label="Spotify Integration Notice"
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] animate-in fade-in slide-in-from-top-4 duration-300"
    >
      <div className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#14161f]/95 border border-white/15 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] text-xs text-[#F5F5F7]">
        <div className="flex items-start gap-2.5">
          {isPremiumNotice ? (
            <div className="p-1 rounded-lg bg-[#1DB954]/20 text-[#1DB954] flex-shrink-0 mt-0.5">
              <Crown className="w-4 h-4" />
            </div>
          ) : (
            <div className="p-1 rounded-lg bg-amber-500/20 text-amber-400 flex-shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4" />
            </div>
          )}

          <div className="space-y-1">
            <p className="font-medium text-white/95 leading-relaxed">
              {spotifyError}
            </p>
            {currentTrack?.source === 'spotify' && (
              <button
                onClick={() => openInSpotify()}
                className="inline-flex items-center gap-1.5 text-[11px] text-[#1DB954] hover:underline font-medium pt-0.5"
              >
                <span>Open & Play in Spotify App</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <button
          onClick={clearSpotifyError}
          className="p-1 rounded-lg text-[#989AA3] hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          title="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
