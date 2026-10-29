import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Shuffle, 
  Repeat, 
  Volume2, 
  VolumeX, 
  Heart, 
  ListMusic, 
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from './AlbumArtwork';

export const FloatingPlayer: React.FC = () => {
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

  const [isMinimized, setIsMinimized] = useState(false);

  if (!currentTrack) return null;

  const favorite = isFavorite(currentTrack.id);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <aside
      className={`fixed top-24 right-6 z-40 hidden xl:flex flex-col transition-all duration-300 ${
        isMinimized ? 'w-80' : 'w-88'
      }`}
    >
      <div 
        className="relative p-5 rounded-[28px] bg-[#12141c]/80 backdrop-blur-3xl border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] overflow-hidden"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${currentTrack.source === 'spotify' ? 'bg-[#1DB954]' : 'bg-white'}`} />
            <span className="text-[11px] font-medium tracking-wider uppercase text-[#989AA3]">
              {currentTrack.source === 'spotify' ? 'Spotify Playback' : 'Now Playing'}
            </span>
            {currentTrack.source === 'spotify' && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#1DB954]/20 text-[#1DB954] text-[9px] font-mono font-bold">
                SDK
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {currentTrack.source === 'spotify' && (
              <button
                onClick={() => openInSpotify()}
                className="p-1 rounded-full text-[#989AA3] hover:text-[#1DB954] hover:bg-[#1DB954]/10 transition-colors"
                title="Play on Spotify App"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
                </svg>
              </button>
            )}
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 rounded-full text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/10 transition-colors"
              title={isMinimized ? 'Expand' : 'Collapse'}
            >
              {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Large Album Artwork */}
        {!isMinimized && (
          <div className="flex justify-center my-2">
            <AlbumArtwork
              src={currentTrack.artwork}
              alt={currentTrack.title}
              size="lg"
              className="w-full aspect-square max-w-[280px] rounded-2xl shadow-xl"
            />
          </div>
        )}

        {/* Track Details & Favorite */}
        <div className="mt-4 flex items-center justify-between">
          <div className="min-w-0 pr-3">
            <h3 className="text-base font-semibold text-[#F5F5F7] truncate leading-snug">
              {currentTrack.title}
            </h3>
            <p className="text-xs text-[#989AA3] truncate mt-0.5">
              {currentTrack.artist} • <span className="opacity-80">{currentTrack.album}</span>
            </p>
          </div>

          <button
            onClick={() => toggleFavorite(currentTrack.id)}
            className={`p-2 rounded-full transition-transform active:scale-90 ${
              favorite
                ? 'text-[#ff5c8a] bg-[#ff5c8a]/10'
                : 'text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/10'
            }`}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Playback Progress Scrubber - Pure Solid White Fill */}
        <div className="mt-4">
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pos = (e.clientX - rect.left) / rect.width;
              seek(pos * duration);
            }}
            className="group relative h-1.5 w-full bg-white/15 hover:h-2 rounded-full cursor-pointer transition-all duration-150"
          >
            <div
              className="h-full rounded-full bg-white relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Time Labels */}
          <div className="flex justify-between items-center text-[10px] text-[#989AA3] font-mono mt-1.5">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-between mt-3 px-1">
          {/* Shuffle */}
          <button
            onClick={toggleShuffle}
            className={`p-2 rounded-full transition-colors ${
              isShuffle ? 'text-white bg-white/20' : 'text-[#989AA3] hover:text-[#F5F5F7]'
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          {/* Previous Track */}
          <button
            onClick={playPrevious}
            className="p-2 rounded-full text-[#989AA3] hover:text-[#F5F5F7] active:scale-95 transition-all"
            title="Previous"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          {/* Play / Pause - Solid Apple White Button */}
          <button
            onClick={togglePlayPause}
            className="w-12 h-12 rounded-full bg-white text-[#08090C] flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          {/* Next Track */}
          <button
            onClick={playNext}
            className="p-2 rounded-full text-[#989AA3] hover:text-[#F5F5F7] active:scale-95 transition-all"
            title="Next"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          {/* Repeat */}
          <button
            onClick={cycleRepeat}
            className={`relative p-2 rounded-full transition-colors ${
              repeatMode !== 'off' ? 'text-white bg-white/20' : 'text-[#989AA3] hover:text-[#F5F5F7]'
            }`}
            title={`Repeat: ${repeatMode}`}
          >
            <Repeat className="w-3.5 h-3.5" />
            {repeatMode === 'one' && (
              <span className="absolute top-1 right-1 text-[8px] font-bold text-white">1</span>
            )}
          </button>
        </div>

        {/* Volume & Queue Footer */}
        <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <button
              onClick={toggleMute}
              className="text-[#989AA3] hover:text-[#F5F5F7] transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/15 rounded-full appearance-none cursor-pointer accent-white"
            />
          </div>

          <button
            onClick={() => setShowQueueModal(true)}
            className="p-1.5 rounded-full text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/10 transition-colors"
            title="Open Queue"
          >
            <ListMusic className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
