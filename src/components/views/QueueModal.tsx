import React from 'react';
import { X, Trash2, ListMusic, Volume2 } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 xs:p-4 bg-black/75 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[85vh] flex flex-col rounded-[24px] sm:rounded-[28px] bg-[#12141c]/95 border border-white/20 shadow-2xl backdrop-blur-3xl p-4 sm:p-6 text-[#F5F5F7] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <ListMusic className="w-5 h-5 text-white" />
            <h3 className="text-base sm:text-lg font-bold font-['Outfit']">Queue</h3>
            <span className="text-xs font-mono text-[#989AA3] px-2 py-0.5 rounded-full bg-white/10">
              {queue.length} Tracks
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearQueue}
              className="p-1.5 rounded-lg text-xs font-medium text-[#989AA3] hover:text-[#ff5c8a] hover:bg-white/5 active:scale-95 transition-all flex items-center gap-1"
              title="Clear upcoming queue"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
            <button
              onClick={() => setShowQueueModal(false)}
              aria-label="Close queue"
              className="p-1.5 rounded-full bg-white/10 text-[#989AA3] hover:text-[#F5F5F7] active:scale-90"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto space-y-4 py-3 sm:py-4 pr-1">
          {/* Currently Playing Card */}
          {currentTrack && (
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#989AA3] block mb-1.5 font-semibold">
                Now Playing
              </span>
              <div className="flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl bg-white/[0.08] border border-white/20 shadow-glass-sm">
                <img
                  src={currentTrack.artwork}
                  alt={currentTrack.title}
                  className="w-11 h-11 rounded-xl object-cover ring-1 ring-white/20 flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                    {currentTrack.title}
                  </h4>
                  <p className="text-[11px] text-[#989AA3] truncate mt-0.5">{currentTrack.artist}</p>
                </div>
                <Volume2 className="w-4 h-4 text-white animate-pulse flex-shrink-0" />
              </div>
            </div>
          )}

          {/* Next In Queue */}
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#989AA3] block mb-1.5 font-semibold">
              Next Up ({upcomingTracks.length})
            </span>

            {upcomingTracks.length > 0 ? (
              <div className="space-y-1">
                {upcomingTracks.map((track, idx) => {
                  const absoluteIndex = queueIndex + 1 + idx;
                  return (
                    <div
                      key={`${track.id}-${idx}`}
                      onClick={() => playTrack(track, queue)}
                      className="group flex items-center justify-between p-2 sm:p-2.5 rounded-xl hover:bg-white/[0.05] active:bg-white/[0.08] border border-transparent hover:border-white/10 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2 flex-1">
                        <img
                          src={track.artwork}
                          alt={track.title}
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-medium text-[#F5F5F7] group-hover:text-white truncate">
                            {track.title}
                          </h5>
                          <p className="text-[10px] sm:text-[11px] text-[#989AA3] truncate">{track.artist}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => removeFromQueue(absoluteIndex)}
                          aria-label={`Remove ${track.title} from queue`}
                          className="p-1.5 rounded-lg text-[#989AA3] hover:text-[#ff5c8a] opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity active:scale-90"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-[#989AA3]">
                Queue is empty.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
