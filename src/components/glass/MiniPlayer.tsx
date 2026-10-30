import React, { useState, useRef, useEffect } from 'react';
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
  Loader2,
  Maximize2
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const MiniPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    isBuffering,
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
    setIsScrubbing,
  } = useAudio();

  const [expanded, setExpanded] = useState(false);
  const [localSeekTime, setLocalSeekTime] = useState<number | null>(null);
  
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const desktopBarRef = useRef<HTMLDivElement>(null);
  const fullScreenBarRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  if (!currentTrack) return null;

  const favorite = isFavorite(currentTrack.id);
  const effectiveTime = localSeekTime !== null ? localSeekTime : currentTime;
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (effectiveTime / duration) * 100)) : 0;

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const remainingTime = duration > 0 ? Math.max(0, duration - effectiveTime) : 0;

  // Generic scrubber position calculation
  const calculateSeekFromElement = (element: HTMLElement | null, clientX: number): number => {
    if (!element || duration <= 0) return 0;
    const rect = element.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  };

  // Mouse / Touch scrubber handlers for Fullscreen & Desktop
  const handleScrubberMouseDown = (element: HTMLElement | null, e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    isDraggingRef.current = true;
    setIsScrubbing(true);

    const updateSeek = (clientX: number) => {
      const time = calculateSeekFromElement(element, clientX);
      setLocalSeekTime(time);
      return time;
    };

    updateSeek(e.clientX);

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (isDraggingRef.current) {
        updateSeek(moveEvent.clientX);
      }
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        setIsScrubbing(false);
        const finalTime = updateSeek(upEvent.clientX);
        seek(finalTime);
        setLocalSeekTime(null);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleScrubberTouchStart = (element: HTMLElement | null, e: React.TouchEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    isDraggingRef.current = true;
    setIsScrubbing(true);
    const time = calculateSeekFromElement(element, e.touches[0].clientX);
    setLocalSeekTime(time);
  };

  const handleScrubberTouchMove = (element: HTMLElement | null, e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || duration <= 0) return;
    const time = calculateSeekFromElement(element, e.touches[0].clientX);
    setLocalSeekTime(time);
  };

  const handleScrubberTouchEnd = () => {
    if (isDraggingRef.current) {
      if (localSeekTime !== null) {
        seek(localSeekTime);
      }
      isDraggingRef.current = false;
      setIsScrubbing(false);
      setLocalSeekTime(null);
    }
  };

  return (
    <>
      {/* =========================================================================
          1. Mobile Floating Mini-Player (< md)
          Apple Music floating pill above bottom tab bar with subtle glass
          ========================================================================= */}
      <aside 
        aria-label="Now Playing Mini Player"
        className="fixed left-3 right-3 z-40 md:hidden transition-all duration-200"
        style={{
          bottom: 'calc(54px + max(env(safe-area-inset-bottom, 0px), 6px) + 6px)',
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
          className="relative flex items-center justify-between p-2 pl-2.5 rounded-2xl apple-glass shadow-lg cursor-pointer select-none active:scale-[0.99] transition-all overflow-hidden"
        >
          {/* Subtle Hairline Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-black/10 dark:bg-white/10 overflow-hidden">
            <div 
              className="h-full bg-[var(--color-accent)] transition-[width] duration-150 ease-linear" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>

          {/* Left: Artwork + Track Info */}
          <div className="flex items-center gap-2.5 min-w-0 pr-2 flex-1">
            <img
              src={currentTrack.artwork}
              alt={currentTrack.title}
              loading="lazy"
              className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-neutral-900 border border-black/5 dark:border-white/10"
            />

            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-[var(--color-text-primary)] truncate leading-tight">
                {currentTrack.title}
              </h4>
              <p className="text-[11px] text-[var(--color-text-secondary)] truncate leading-tight mt-0.5">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          {/* Right: Quick Controls */}
          <div 
            className="flex items-center gap-1 flex-shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Play/Pause Button */}
            <button
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-text-primary)] active:scale-90 transition-transform"
            >
              {isBuffering ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {/* Next Track Button */}
            <button
              onClick={playNext}
              aria-label="Next track"
              className="p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] active:scale-90 transition-transform"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          2. Desktop & Tablet Persistent Bottom Playback Bar (>= md)
          Apple Music macOS-style clean horizontal player bar
          ========================================================================= */}
      <footer 
        aria-label="Desktop Music Player"
        className="fixed bottom-0 left-0 right-0 z-40 hidden md:flex items-center justify-between px-6 lg:px-10 h-[72px] bg-black/90 dark:bg-black/95 light:bg-white/95 backdrop-blur-2xl border-t border-black/5 dark:border-white/5 select-none transition-colors"
        style={{ WebkitBackdropFilter: 'blur(20px)' }}
      >
        {/* Left Column: Artwork & Track Metadata */}
        <div className="flex items-center gap-3.5 min-w-0 w-1/4 max-w-[280px]">
          <div 
            onClick={() => setExpanded(true)}
            className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer group bg-neutral-900 border border-black/5 dark:border-white/10"
            title="Expand Now Playing"
          >
            <img
              src={currentTrack.artwork}
              alt={currentTrack.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Maximize2 className="w-3.5 h-3.5 text-white" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h4 
              onClick={() => setExpanded(true)}
              className="text-xs font-semibold text-[var(--color-text-primary)] truncate hover:underline cursor-pointer"
            >
              {currentTrack.title}
            </h4>
            <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
              {currentTrack.artist}
            </p>
          </div>

          <button
            onClick={() => toggleFavorite(currentTrack.id)}
            aria-label={favorite ? 'Remove Favorite' : 'Favorite'}
            className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${
              favorite ? 'text-[#ff3b30]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Center Column: Scrubber & Playback Controls */}
        <div className="flex flex-col items-center justify-center flex-1 max-w-xl px-4">
          {/* Controls Row */}
          <div className="flex items-center gap-5 mb-1.5">
            <button
              onClick={toggleShuffle}
              aria-label="Shuffle"
              className={`p-1 rounded-full transition-colors ${
                isShuffle ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={playPrevious}
              aria-label="Previous track"
              className="p-1 text-[var(--color-text-primary)] hover:opacity-80 active:scale-95 transition-all"
              title="Previous"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            {/* Apple Play/Pause Button */}
            <button
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] flex items-center justify-center hover:opacity-90 active:scale-95 transition-all"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isBuffering ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-current" />
              ) : isPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={playNext}
              aria-label="Next track"
              className="p-1 text-[var(--color-text-primary)] hover:opacity-80 active:scale-95 transition-all"
              title="Next"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>

            <button
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeatMode}`}
              className={`relative p-1 rounded-full transition-colors ${
                repeatMode !== 'off' ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
              title={`Repeat: ${repeatMode}`}
            >
              <Repeat className="w-3.5 h-3.5" />
              {repeatMode === 'one' && (
                <span className="absolute -top-1 -right-1 text-[8px] font-bold">1</span>
              )}
            </button>
          </div>

          {/* Scrubber Timeline Row */}
          <div className="flex items-center gap-2.5 w-full">
            <span className="text-[10px] text-[var(--color-text-secondary)] font-mono w-8 text-right select-none">
              {formatTime(effectiveTime)}
            </span>

            <div
              ref={desktopBarRef}
              onMouseDown={(e) => handleScrubberMouseDown(desktopBarRef.current, e)}
              className="group relative h-1.5 w-full bg-black/10 dark:bg-white/15 rounded-full cursor-pointer py-1.5 flex items-center"
            >
              <div className="h-1 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[var(--color-text-primary)] rounded-full transition-[width] duration-75"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <span className="text-[10px] text-[var(--color-text-secondary)] font-mono w-8 text-left select-none">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Right Column: Volume & Queue */}
        <div className="flex items-center justify-end gap-3 min-w-0 w-1/4 max-w-[280px]">
          <button
            onClick={() => setShowQueueModal(true)}
            aria-label="Open Queue"
            className="p-1.5 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            title="Playing Next"
          >
            <ListMusic className="w-4 h-4" />
          </button>

          {/* Volume Slider with Mute Toggle */}
          <div className="flex items-center gap-2 w-28">
            <button
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-[#ff3b30]" />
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
              aria-label="Adjust volume"
              className="w-full"
            />
          </div>
        </div>
      </footer>

      {/* =========================================================================
          3. Full-Screen Now Playing Page (Mobile & Desktop Modal)
          Strict minimal Apple Music aesthetic
          ========================================================================= */}
      {expanded && (
        <div 
          role="dialog"
          aria-modal="true"
          aria-label="Now Playing"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)] overflow-y-auto animate-in fade-in duration-200 select-none"
          style={{
            paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 24px)',
          }}
        >
          <div className="flex flex-col min-h-full px-6 max-w-sm sm:max-w-md mx-auto w-full justify-between">
            {/* Top Bar: Close Chevron & Title */}
            <header className="flex items-center justify-between pt-1 pb-4 flex-shrink-0">
              <button
                onClick={() => setExpanded(false)}
                aria-label="Close now playing"
                className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--color-text-primary)] active:scale-95 transition-all"
              >
                <ChevronDown className="w-5 h-5" />
              </button>

              <div className="text-center px-2 min-w-0 flex-1">
                <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-secondary)] font-medium block">
                  Playing From
                </span>
                <h4 className="text-xs font-semibold text-[var(--color-text-primary)] truncate mt-0.5">
                  {currentTrack.album || 'Single'}
                </h4>
              </div>

              <button
                onClick={() => {
                  setExpanded(false);
                  setShowQueueModal(true);
                }}
                aria-label="Open queue"
                className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--color-text-primary)] active:scale-95 transition-all"
              >
                <ListMusic className="w-4 h-4" />
              </button>
            </header>

            {/* Large Center Square Artwork (Apple rounded-2xl with subtle shadow) */}
            <div className="flex-1 min-h-0 flex items-center justify-center my-4">
              <div className="w-full max-w-[280px] xs:max-w-[320px] aspect-square rounded-2xl overflow-hidden shadow-2xl bg-neutral-900 border border-black/5 dark:border-white/10">
                <img
                  src={currentTrack.artwork}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Track Info & Like Button */}
            <div className="flex items-center justify-between my-3 flex-shrink-0">
              <div className="min-w-0 pr-3 flex-1">
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-text-primary)] tracking-tight truncate">
                  {currentTrack.title}
                </h2>
                <p className="text-sm text-[var(--color-text-secondary)] mt-0.5 truncate">
                  {currentTrack.artist}
                </p>
              </div>

              <button
                onClick={() => toggleFavorite(currentTrack.id)}
                aria-label={favorite ? 'Remove favorite' : 'Add favorite'}
                className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition-transform ${
                  favorite 
                    ? 'text-[#ff3b30]' 
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <Heart className={`w-5 h-5 ${favorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Simple Timeline Scrubber */}
            <div className="my-2 flex-shrink-0">
              <div
                ref={fullScreenBarRef}
                onMouseDown={(e) => handleScrubberMouseDown(fullScreenBarRef.current, e)}
                onTouchStart={(e) => handleScrubberTouchStart(fullScreenBarRef.current, e)}
                onTouchMove={(e) => handleScrubberTouchMove(fullScreenBarRef.current, e)}
                onTouchEnd={handleScrubberTouchEnd}
                role="slider"
                aria-label="Seek position"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={effectiveTime}
                className="py-3 cursor-pointer select-none touch-none"
              >
                <div className="relative h-1.5 w-full bg-black/10 dark:bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-text-primary)] rounded-full transition-[width] duration-75"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Time Indicators */}
              <div className="flex justify-between items-center text-xs text-[var(--color-text-secondary)] font-mono mt-0.5 select-none">
                <span>{formatTime(effectiveTime)}</span>
                <span>-{formatTime(remainingTime)}</span>
              </div>
            </div>

            {/* Play/Pause, Next and Previous */}
            <div className="flex items-center justify-between my-4 px-3 flex-shrink-0">
              <button
                onClick={toggleShuffle}
                aria-label={isShuffle ? 'Turn off shuffle' : 'Turn on shuffle'}
                className={`p-2 rounded-full transition-colors ${
                  isShuffle ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]'
                }`}
              >
                <Shuffle className="w-5 h-5" />
              </button>

              <button
                onClick={playPrevious}
                aria-label="Previous track"
                className="p-2 text-[var(--color-text-primary)] active:scale-90 transition-transform"
              >
                <SkipBack className="w-7 h-7 fill-current" />
              </button>

              {/* Apple Play/Pause Circle */}
              <button
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-16 h-16 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] flex items-center justify-center shadow-md active:scale-95 transition-transform"
              >
                {isBuffering ? (
                  <Loader2 className="w-7 h-7 animate-spin text-current" />
                ) : isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-1" />
                )}
              </button>

              <button
                onClick={playNext}
                aria-label="Next track"
                className="p-2 text-[var(--color-text-primary)] active:scale-90 transition-transform"
              >
                <SkipForward className="w-7 h-7 fill-current" />
              </button>

              <button
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                className={`relative p-2 rounded-full transition-colors ${
                  repeatMode !== 'off' ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]'
                }`}
              >
                <Repeat className="w-5 h-5" />
                {repeatMode === 'one' && (
                  <span className="absolute top-0 right-0 text-[8px] font-bold">1</span>
                )}
              </button>
            </div>

            {/* Volume, Mute Bar */}
            <div className="flex items-center gap-3 px-2 py-2 mb-2 flex-shrink-0">
              <button 
                onClick={toggleMute} 
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] p-1 active:scale-90 transition-transform"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-[#ff3b30]" />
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
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
