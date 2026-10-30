import React, { useState } from 'react';
import { Play, Pause, Heart, Plus, MoreVertical, ListPlus, Volume2 } from 'lucide-react';
import { Track } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface TrackListProps {
  tracks: Track[];
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
}

export const TrackList: React.FC<TrackListProps> = ({
  tracks,
  title,
  subtitle,
  showHeader = true,
}) => {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    toggleFavorite,
    isFavorite,
    addToQueue,
  } = useAudio();

  const [activeMenuTrackId, setActiveMenuTrackId] = useState<string | null>(null);

  const formatDuration = (seconds: number) => {
    if (isNaN(seconds) || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full min-w-0 my-4 sm:my-6">
      {showHeader && title && (
        <div className="mb-3 px-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-0.5">{subtitle}</p>
          )}
        </div>
      )}

      {/* Apple Music Clean Table / Row List */}
      <div className="divide-y divide-black/5 dark:divide-white/5 border-t border-b border-black/5 dark:border-white/5">
        {tracks.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          const favorite = isFavorite(track.id);
          const isMenuOpen = activeMenuTrackId === track.id;

          return (
            <div
              key={`${track.id}-${idx}`}
              onClick={() => {
                if (isCurrent) {
                  togglePlayPause();
                } else {
                  playTrack(track, tracks);
                }
              }}
              className={`group flex items-center justify-between py-2 sm:py-2.5 px-2 rounded-lg transition-colors duration-100 cursor-pointer min-w-0 select-none ${
                isCurrent
                  ? 'bg-black/5 dark:bg-white/5'
                  : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {/* Left Column: Track number/Speaker + Artwork + Title/Artist */}
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                {/* Index / Speaker Icon */}
                <div className="w-5 sm:w-6 flex items-center justify-center flex-shrink-0 text-xs text-[var(--color-text-secondary)]">
                  {isCurrent ? (
                    isPlaying ? (
                      <Volume2 className="w-4 h-4 text-[var(--color-accent)] animate-pulse" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current text-[var(--color-accent)]" />
                    )
                  ) : (
                    <>
                      <span className="group-hover:hidden text-[13px]">{idx + 1}</span>
                      <Play className="w-3.5 h-3.5 fill-current text-[var(--color-text-primary)] hidden group-hover:block" />
                    </>
                  )}
                </div>

                {/* Artwork Thumbnail */}
                <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0 bg-neutral-900 border border-black/5 dark:border-white/10">
                  <img
                    src={track.artwork}
                    alt={track.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Song Title & Artist */}
                <div className="min-w-0 flex-1">
                  <h4
                    className={`text-[13px] sm:text-sm font-medium truncate ${
                      isCurrent
                        ? 'text-[var(--color-accent)] font-semibold'
                        : 'text-[var(--color-text-primary)]'
                    }`}
                  >
                    {track.title}
                  </h4>
                  <p className="text-xs text-[var(--color-text-secondary)] truncate">
                    {track.artist}
                  </p>
                </div>
              </div>

              {/* Middle Column: Album Name (Desktop) */}
              <div className="hidden md:block flex-1 max-w-[200px] lg:max-w-xs text-xs text-[var(--color-text-secondary)] truncate px-3">
                {track.album}
              </div>

              {/* Right Column: Actions */}
              <div 
                className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] flex-shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Desktop & Tablet Direct Actions */}
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    onClick={() => toggleFavorite(track.id)}
                    aria-label={favorite ? 'Remove Favorite' : 'Favorite'}
                    className={`p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${
                      favorite ? 'text-[#ff3b30]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                    title={favorite ? 'Favorite' : 'Add to Favorites'}
                  >
                    <Heart className={`w-3.5 h-3.5 ${favorite ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={() => addToQueue(track)}
                    aria-label="Add to queue"
                    className="p-1.5 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                    title="Add to Queue"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>

                  <span className="text-xs font-mono w-10 text-right text-[var(--color-text-secondary)]">
                    {formatDuration(track.duration)}
                  </span>
                </div>

                {/* Mobile Secondary Action Menu */}
                <div className="sm:hidden relative">
                  <button
                    onClick={() => setActiveMenuTrackId(isMenuOpen ? null : track.id)}
                    aria-label="Track actions"
                    className="p-2 text-[var(--color-text-secondary)] active:text-[var(--color-text-primary)] flex items-center justify-center"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {/* Dropdown Action Popover */}
                  {isMenuOpen && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-10 z-30 w-44 p-1 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xl text-xs space-y-0.5 animate-in fade-in zoom-in-95 duration-100"
                    >
                      <button
                        onClick={() => {
                          toggleFavorite(track.id);
                          setActiveMenuTrackId(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-left text-[var(--color-text-primary)]"
                      >
                        <Heart className={`w-3.5 h-3.5 ${favorite ? 'text-[#ff3b30] fill-current' : 'text-[var(--color-text-secondary)]'}`} />
                        <span>{favorite ? 'Remove Favorite' : 'Favorite'}</span>
                      </button>

                      <button
                        onClick={() => {
                          addToQueue(track);
                          setActiveMenuTrackId(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-left text-[var(--color-text-primary)]"
                      >
                        <ListPlus className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
                        <span>Add to Queue</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
