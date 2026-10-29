import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Heart, 
  ChevronDown, 
  Volume2, 
  VolumeX, 
  Shuffle, 
  Repeat, 
  ListMusic 
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from './AlbumArtwork';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    togglePlayPause,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    playNext,
    playPrevious,
    toggleFavorite,
    isFavorite,
    setShowQueueModal,
    openInSpotify,
  } = useAudio();

  const [expanded, setExpanded] = useState(false);

  if (!currentTrack) return null;

  const favorite = isFavorite(currentTrack.id);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <>
      {/* Mobile Persistent Mini-Player */}
      <div 
        className="fixed bottom-[65px] left-3 right-3 z-40 md:hidden transition-all duration-300"
      >
        <div
          onClick={() => setExpanded(true)}
          className="flex items-center justify-between p-2 rounded-2xl bg-[#14161f]/90 backdrop-blur-2xl border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] cursor-pointer"
        >
          {/* Progress hairline indicator */}
          <div className="absolute top-0 left-2 right-2 h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>

          <div className="flex items-center gap-3 min-w-0 pr-2">
            <img
              src={currentTrack.artwork}
              alt={currentTrack.title}
              className="w-10 h-10 rounded-xl object-cover ring-1 ring-white/15 flex-shrink-0"
            />
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-[#F5F5F7] truncate">
                {currentTrack.title}
              </h4>
              <p className="text-[10px] text-[#989AA3] truncate">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          <div 
            className="flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => toggleFavorite(currentTrack.id)}
              className={`p-2 rounded-full ${favorite ? 'text-[#ff5c8a]' : 'text-[#989AA3]'}`}
            >
              <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={togglePlayPause}
              className="w-9 h-9 rounded-full bg-white text-[#08090C] flex items-center justify-center font-bold shadow-md active:scale-90 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={playNext}
              className="p-2 text-[#989AA3] hover:text-[#F5F5F7]"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Now Playing Modal for Mobile */}
      {expanded && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col bg-[#08090C]/95 backdrop-blur-3xl px-6 py-8 overflow-y-auto animate-in fade-in slide-in-from-bottom duration-300">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setExpanded(false)}
              className="p-2 rounded-full bg-white/10 text-[#F5F5F7]"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-widest text-[#989AA3] font-medium">
                Playing From
              </span>
              <h4 className="text-xs font-semibold text-[#F5F5F7] truncate max-w-[180px]">
                {currentTrack.album}
              </h4>
            </div>
            <button
              onClick={() => {
                setExpanded(false);
                setShowQueueModal(true);
              }}
              className="p-2 rounded-full bg-white/10 text-[#F5F5F7]"
            >
              <ListMusic className="w-5 h-5" />
            </button>
          </div>

          {/* Large Center Artwork */}
          <div className="flex-1 flex flex-col items-center justify-center my-4">
            <AlbumArtwork
              src={currentTrack.artwork}
              alt={currentTrack.title}
              size="hero"
              className="max-w-[320px] rounded-3xl shadow-2xl"
              spatialAudio={currentTrack.spatialAudio}
            />
          </div>

          {/* Track Info & Like */}
          <div className="flex items-center justify-between my-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[#F5F5F7] tracking-tight">
                  {currentTrack.title}
                </h2>
                {currentTrack.source === 'spotify' && (
                  <span className="px-2 py-0.5 rounded-full bg-[#1DB954]/20 text-[#1DB954] text-[10px] font-semibold border border-[#1DB954]/30 font-mono">
                    Spotify
                  </span>
                )}
              </div>
              <p className="text-sm text-[#989AA3] mt-0.5">
                {currentTrack.artist}
              </p>
              {currentTrack.source === 'spotify' && (
                <button
                  onClick={() => openInSpotify()}
                  className="inline-flex items-center gap-1.5 text-xs text-[#1DB954] hover:underline font-medium mt-1.5"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
                  </svg>
                  <span>Play on Spotify App</span>
                </button>
              )}
            </div>
            <button
              onClick={() => toggleFavorite(currentTrack.id)}
              className={`p-3 rounded-full ${
                favorite ? 'text-[#ff5c8a] bg-[#ff5c8a]/10' : 'text-[#989AA3] bg-white/5'
              }`}
            >
              <Heart className={`w-5 h-5 ${favorite ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Scrubber - Pure Solid White */}
          <div className="my-2">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pos = (e.clientX - rect.left) / rect.width;
                seek(pos * duration);
              }}
              className="h-2 w-full bg-white/10 rounded-full cursor-pointer relative"
            >
              <div
                className="h-full bg-white rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-xs text-[#989AA3] font-mono mt-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main Controls - Solid Apple White Button */}
          <div className="flex items-center justify-between my-6 px-4">
            <button
              onClick={toggleShuffle}
              className={`p-2 rounded-full ${
                isShuffle ? 'text-white' : 'text-[#989AA3]'
              }`}
            >
              <Shuffle className="w-5 h-5" />
            </button>
            <button
              onClick={playPrevious}
              className="p-3 text-[#F5F5F7] active:scale-90 transition-transform"
            >
              <SkipBack className="w-7 h-7 fill-current" />
            </button>
            <button
              onClick={togglePlayPause}
              className="w-16 h-16 rounded-full bg-white text-[#08090C] flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current ml-1" />
              )}
            </button>
            <button
              onClick={playNext}
              className="p-3 text-[#F5F5F7] active:scale-90 transition-transform"
            >
              <SkipForward className="w-7 h-7 fill-current" />
            </button>
            <button
              onClick={cycleRepeat}
              className={`p-2 rounded-full ${
                repeatMode !== 'off' ? 'text-white' : 'text-[#989AA3]'
              }`}
            >
              <Repeat className="w-5 h-5" />
            </button>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-3 px-2 mt-auto">
            <button onClick={toggleMute} className="text-[#989AA3]">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-full appearance-none accent-white"
            />
          </div>
        </div>
      )}
    </>
  );
};
