import React from 'react';
import { X, Trash2, Volume2 } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const QueueModal: React.FC = () => {
  const {
    queue,
    queueIndex,
    currentTrack,
    playTrack,
    removeFromQueue,
    clearQueue,
    showQueueModal,
    setShowQueueModal,
  } = useAudio();

  if (!showQueueModal) return null;

  const upcomingTracks = queue.slice(queueIndex + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-md max-h-[85vh] flex flex-col rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xl p-5 text-[var(--color-text-primary)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold">Playing Next</h3>
            <span className="text-xs text-[var(--color-text-secondary)]">
              ({queue.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            {upcomingTracks.length > 0 && (
              <button
                onClick={clearQueue}
                className="text-xs text-[var(--color-text-secondary)] hover:text-[#ff3b30] transition-colors"
                title="Clear upcoming queue"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setShowQueueModal(false)}
              aria-label="Close queue"
              className="p-1 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto space-y-4 py-3 pr-1">
          {/* Currently Playing */}
          {currentTrack && (
            <div>
              <span className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1.5">
                Now Playing
              </span>
              <div className="flex items-center gap-3 p-2 rounded-xl bg-black/5 dark:bg-white/5">
                <img
                  src={currentTrack.artwork}
                  alt={currentTrack.title}
                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-neutral-900 border border-black/5 dark:border-white/10"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-semibold text-[var(--color-accent)] truncate">
                    {currentTrack.title}
                  </h4>
                  <p className="text-xs text-[var(--color-text-secondary)] truncate">
                    {currentTrack.artist}
                  </p>
                </div>
                <Volume2 className="w-4 h-4 text-[var(--color-accent)] animate-pulse flex-shrink-0" />
              </div>
            </div>
          )}

          {/* Next Up */}
          <div>
            <span className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1.5">
              Next Up ({upcomingTracks.length})
            </span>

            {upcomingTracks.length > 0 ? (
              <div className="divide-y divide-black/5 dark:divide-white/5">
                {upcomingTracks.map((track, idx) => {
                  const absoluteIndex = queueIndex + 1 + idx;
                  return (
                    <div
                      key={`${track.id}-${idx}`}
                      onClick={() => playTrack(track, queue)}
                      className="group flex items-center justify-between py-2 px-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2 flex-1">
                        <img
                          src={track.artwork}
                          alt={track.title}
                          className="w-9 h-9 rounded-md object-cover flex-shrink-0 bg-neutral-900 border border-black/5 dark:border-white/10"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-medium text-[var(--color-text-primary)] truncate">
                            {track.title}
                          </h4>
                          <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                            {track.artist}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromQueue(absoluteIndex);
                        }}
                        aria-label="Remove from queue"
                        className="p-1 rounded text-[var(--color-text-secondary)] hover:text-[#ff3b30] opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[var(--color-text-secondary)]">
                No upcoming tracks
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
