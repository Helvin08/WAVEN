import React, { useState, useRef } from 'react';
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
  ListMusic,
  Cloud,
  Music2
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
  } = useAudio();

  const [expanded, setExpanded] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  if (!currentTrack) return null;

  const favorite = isFavorite(currentTrack.id);
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const remainingTime = duration > 0 ? duration - currentTime : 0;

  const handleSeekTouch = (e: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || duration <= 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seek(pos * duration);
  };

  return (
    <>
      {/* =========================================================================
          1. Mobile Persistent Mini-Player (screens < md)
          Pinned smoothly above the mobile floating bottom navigation bar
          ========================================================================= */}
      <aside 
        aria-label="Now Playing Mini Player"
        className="fixed left-2.5 right-2.5 z-40 md:hidden transition-all duration-300"
        style={{
          bottom: 'calc(58px + max(env(safe-area-inset-bottom, 0px), 8px) + 8px)',
        }}
      >
        <div
          onClick={() => setExpanded(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setExpanded(true);
            }
          }}
          aria-label={`Now playing ${currentTrack.title} by ${currentTrack.artist}. Tap to open player.`}
          className="relative flex items-center justify-between p-2 pl-2.5 rounded-2xl bg-[#14161f]/92 backdrop-blur-2xl border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.65),inset_0_1px_1.5px_rgba(255,255,255,0.22)] cursor-pointer select-none active:scale-[0.99] transition-transform overflow-hidden"
          style={{ WebkitBackdropFilter: 'blur(24px)' }}
        >
          {/* Hairline Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/[0.08] overflow-hidden">
            <div 
              className="h-full bg-white transition-[width] duration-200 ease-linear shadow-[0_0_8px_rgba(255,255,255,0.8)]" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>

          {/* Left: Artwork + Track Info */}
          <div className="flex items-center gap-2.5 min-w-0 pr-2 flex-1">
            <div className="relative flex-shrink-0">
              <img
                src={currentTrack.artwork}
                alt={currentTrack.title}
                className="w-10 h-10 rounded-xl object-cover ring-1 ring-white/20 shadow-md"
              />
              {isPlaying && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-pulse ring-1 ring-black" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-semibold text-[#F5F5F7] truncate leading-tight">
                  {currentTrack.title}
                </h4>
                {currentTrack.source === 'r2' && (
                  <span className="px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[8px] font-mono font-bold border border-cyan-500/30 flex-shrink-0">
                    R2
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#989AA3] truncate leading-tight mt-0.5">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          {/* Right: Quick Controls */}
          <div 
            className="flex items-center gap-1 flex-shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Favorite button */}
            <button
              onClick={() => toggleFavorite(currentTrack.id)}
              aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
              className={`p-2 rounded-full transition-transform active:scale-85 ${
                favorite ? 'text-[#ff5c8a]' : 'text-[#989AA3] hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            </button>

            {/* Play/Pause Button - Apple White Pill */}
            <button
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 rounded-full bg-white text-[#08090C] flex items-center justify-center font-bold shadow-md active:scale-90 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {/* Next Track Button */}
            <button
              onClick={playNext}
              aria-label="Next track"
              className="p-2 text-[#989AA3] hover:text-[#F5F5F7] active:scale-90 transition-transform hidden xs:block"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>
      </aside>


      {/* =========================================================================
          2. Full-Screen Now Playing View for Mobile (screens < md)
          Cinematic Apple Liquid Glass interface with fluid typography and gestures
          ========================================================================= */}
      {expanded && (
        <div 
          role="dialog"
          aria-modal="true"
          aria-label="Now Playing"
          className="fixed inset-0 z-50 md:hidden flex flex-col bg-[#08090C] text-[#F5F5F7] overflow-y-auto overflow-x-hidden animate-in fade-in slide-in-from-bottom-6 duration-300"
          style={{
            paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 20px)',
          }}
        >
          {/* Dynamic Ambient Blur Glow using current artwork */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-25 filter blur-[90px] scale-125 transition-all duration-700 -z-10"
            style={{
              backgroundImage: `url(${currentTrack.artwork})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />

          <div className="flex flex-col min-h-full px-5 xs:px-6 max-w-lg mx-auto w-full justify-between">
            {/* Top Bar */}
            <header className="flex items-center justify-between pt-1 pb-3 flex-shrink-0">
              <button
                onClick={() => setExpanded(false)}
                aria-label="Close now playing"
                className="w-10 h-10 rounded-full bg-white/10 active:bg-white/20 flex items-center justify-center text-[#F5F5F7] active:scale-90 transition-all border border-white/10"
              >
                <ChevronDown className="w-5 h-5" />
              </button>

              <div className="text-center px-2 min-w-0 flex-1">
                <span className="text-[10px] uppercase tracking-widest text-[#989AA3] font-semibold block">
                  Playing From Album
                </span>
                <h4 className="text-xs font-semibold text-[#F5F5F7] truncate max-w-[200px] mx-auto mt-0.5">
                  {currentTrack.album || 'Single Release'}
                </h4>
              </div>

              <button
                onClick={() => {
                  setExpanded(false);
                  setShowQueueModal(true);
                }}
                aria-label="Open queue"
                className="w-10 h-10 rounded-full bg-white/10 active:bg-white/20 flex items-center justify-center text-[#F5F5F7] active:scale-90 transition-all border border-white/10"
              >
                <ListMusic className="w-5 h-5" />
              </button>
            </header>

            {/* Large Center Cinematic Artwork */}
            <div className="flex-1 min-h-0 flex items-center justify-center my-3 sm:my-5">
              <div className="relative w-full max-w-[260px] xs:max-w-[300px] sm:max-w-[340px] aspect-square rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.85)] ring-1 ring-white/15">
                <AlbumArtwork
                  src={currentTrack.artwork}
                  alt={currentTrack.title}
                  size="hero"
                  className="w-full h-full rounded-[inherit]"
                  spatialAudio={currentTrack.spatialAudio}
                />
              </div>
            </div>

            {/* Track Info & Like Button */}
            <div className="flex items-center justify-between my-2 flex-shrink-0">
              <div className="min-w-0 pr-3 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl xs:text-2xl font-bold text-[#F5F5F7] tracking-tight truncate leading-tight font-['Outfit']">
                    {currentTrack.title}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-semibold border border-cyan-500/30 font-mono">
                    <Cloud className="w-3 h-3" />
                    R2 Master
                  </span>
                </div>
                <p className="text-sm text-[#989AA3] mt-1 truncate">
                  {currentTrack.artist}
                </p>
              </div>

              <button
                onClick={() => toggleFavorite(currentTrack.id)}
                aria-label={favorite ? 'Remove favorite' : 'Add favorite'}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-90 border ${
                  favorite 
                    ? 'text-[#ff5c8a] bg-[#ff5c8a]/15 border-[#ff5c8a]/30' 
                    : 'text-[#989AA3] bg-white/[0.06] border-white/10 hover:text-white'
                }`}
              >
                <Heart className={`w-5 h-5 ${favorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Seekable Scrubber */}
            <div className="my-2 xs:my-3 flex-shrink-0">
              <div
                ref={progressBarRef}
                onClick={handleSeekTouch}
                onTouchStart={handleSeekTouch}
                onTouchMove={handleSeekTouch}
                role="slider"
                aria-label="Audio scrubber"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={currentTime}
                className="py-3 cursor-pointer group"
              >
                <div className="relative h-2 w-full bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full relative transition-[width] duration-75"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Time Indicators */}
              <div className="flex justify-between items-center text-xs text-[#989AA3] font-mono mt-0.5 select-none">
                <span>{formatTime(currentTime)}</span>
                <span>-{formatTime(remainingTime)}</span>
              </div>
            </div>

            {/* Main Playback Controls */}
            <div className="flex items-center justify-between my-3 xs:my-4 px-2 flex-shrink-0">
              {/* Shuffle */}
              <button
                onClick={toggleShuffle}
                aria-label={isShuffle ? 'Turn off shuffle' : 'Turn on shuffle'}
                className={`p-2.5 rounded-full transition-all active:scale-85 ${
                  isShuffle ? 'text-white bg-white/20' : 'text-[#989AA3]'
                }`}
              >
                <Shuffle className="w-5 h-5" />
              </button>

              {/* Previous Track */}
              <button
                onClick={playPrevious}
                aria-label="Previous track"
                className="p-3 text-[#F5F5F7] active:scale-90 transition-transform"
              >
                <SkipBack className="w-7 h-7 fill-current" />
              </button>

              {/* Solid Apple White Play/Pause Button */}
              <button
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-16 h-16 rounded-full bg-white text-[#08090C] flex items-center justify-center shadow-[0_12px_36px_rgba(255,255,255,0.25)] active:scale-95 transition-transform"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-1" />
                )}
              </button>

              {/* Next Track */}
              <button
                onClick={playNext}
                aria-label="Next track"
                className="p-3 text-[#F5F5F7] active:scale-90 transition-transform"
              >
                <SkipForward className="w-7 h-7 fill-current" />
              </button>

              {/* Repeat */}
              <button
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                className={`relative p-2.5 rounded-full transition-all active:scale-85 ${
                  repeatMode !== 'off' ? 'text-white bg-white/20' : 'text-[#989AA3]'
                }`}
              >
                <Repeat className="w-5 h-5" />
                {repeatMode === 'one' && (
                  <span className="absolute top-1 right-1 text-[8px] font-bold text-white bg-black/60 rounded-full w-3.5 h-3.5 flex items-center justify-center">
                    1
                  </span>
                )}
              </button>
            </div>

            {/* Volume Control Bar */}
            <div className="flex items-center gap-3 px-2 py-2 mb-1 flex-shrink-0 bg-white/[0.04] rounded-2xl border border-white/[0.08]">
              <button 
                onClick={toggleMute} 
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="text-[#989AA3] hover:text-white p-1"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-[#ff5c8a]" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                aria-label="Volume slider"
                className="w-full h-1.5 bg-white/15 rounded-full appearance-none accent-white cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
