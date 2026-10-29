import React, { useState } from 'react';
import { Play, Pause, Heart, Plus, MoreVertical, ListPlus, Disc3, Cloud, Check } from 'lucide-react';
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
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="my-6 sm:my-8 w-full min-w-0">
      {showHeader && title && (
        <div className="mb-4 px-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#989AA3] mt-0.5">{subtitle}</p>
          )}
        </div>
      )}

      {/* Spaced Responsive List */}
      <div className="space-y-1 w-full min-w-0">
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
              className={`group relative flex items-center justify-between px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl transition-all duration-150 cursor-pointer min-w-0 select-none ${
                isCurrent
                  ? 'bg-white/[0.09] border border-white/20 shadow-sm'
                  : 'hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              {/* Left Column: Number/Equalizer + Artwork + Title/Artist */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1 pr-2">
                {/* Index / Animated Waveform */}
                <div className="w-5 sm:w-6 flex items-center justify-center flex-shrink-0 text-xs font-mono text-[#989AA3]">
                  {isCurrent && isPlaying ? (
                    <div className="flex items-end gap-[2px] h-3.5 sm:h-4">
                      <span className="w-[2.5px] sm:w-[3px] bg-white rounded-full eq-bar-1" />
                      <span className="w-[2.5px] sm:w-[3px] bg-white rounded-full eq-bar-2" />
                      <span className="w-[2.5px] sm:w-[3px] bg-white rounded-full eq-bar-3" />
                      <span className="w-[2.5px] sm:w-[3px] bg-white rounded-full eq-bar-4" />
                    </div>
                  ) : (
                    <>
                      <span className="group-hover:hidden">{idx + 1}</span>
                      <Play className="w-3.5 h-3.5 fill-current text-white hidden group-hover:block" />
                    </>
                  )}
                </div>

                {/* Small, Consistent Artwork Thumbnail (Apple HIG compliant) */}
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/10 shadow-sm">
                  <img
                    src={track.artwork}
                    alt={track.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 border border-white/10 rounded-xl pointer-events-none" />
                </div>

                {/* Song Title & Artist with strict overflow prevention */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h4
                      className={`text-xs sm:text-sm font-medium truncate ${
                        isCurrent ? 'text-white font-semibold' : 'text-[#F5F5F7]'
                      }`}
                    >
                      {track.title}
                    </h4>
                    {track.source === 'r2' && (
                      <span className="inline-flex items-center px-1.5 py-0.2 rounded-full bg-cyan-500/15 text-cyan-300 text-[8px] sm:text-[9px] font-semibold border border-cyan-500/30 font-mono flex-shrink-0">
                        R2
                      </span>
                    )}
                    {track.spatialAudio && (
                      <span className="hidden xs:inline-flex items-center px-1 py-0.2 rounded bg-white/[0.06] text-[8px] sm:text-[9px] uppercase tracking-wider text-white/70 border border-white/10 font-mono flex-shrink-0">
                        Spatial
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#989AA3] truncate mt-0.5">
                    {track.artist}
                  </p>
                </div>
              </div>

              {/* Middle Column: Album Name (Desktop / Tablet only) */}
              <div className="hidden md:block flex-1 max-w-[200px] lg:max-w-xs text-xs text-[#989AA3] truncate px-3">
                {track.album}
              </div>

              {/* Right Column: Actions */}
              <div 
                className="flex items-center gap-1 sm:gap-2.5 text-xs text-[#989AA3] flex-shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Desktop & Tablet Direct Actions */}
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    onClick={() => toggleFavorite(track.id)}
                    aria-label={favorite ? 'Remove Favorite' : 'Favorite'}
                    className={`p-2 rounded-full hover:bg-white/10 transition-colors ${
                      favorite ? 'text-[#ff5c8a]' : 'text-[#989AA3] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={() => addToQueue(track)}
                    aria-label="Add to queue"
                    className="p-2 rounded-full text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/10 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  <span className="font-mono text-xs w-10 text-right">
                    {formatDuration(track.duration)}
                  </span>
                </div>

                {/* Mobile Secondary Action Menu (Three-Dot Menu) */}
                <div className="sm:hidden relative">
                  <button
                    onClick={() => setActiveMenuTrackId(isMenuOpen ? null : track.id)}
                    aria-label="Track actions"
                    className="p-2 rounded-full text-[#989AA3] active:text-white active:bg-white/10 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {/* Dropdown Action Popover */}
                  {isMenuOpen && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-10 z-30 w-48 p-1.5 rounded-2xl bg-[#14161f]/95 border border-white/20 shadow-2xl backdrop-blur-2xl text-xs space-y-0.5 animate-in fade-in zoom-in-95 duration-150"
                    >
                      {/* Favorite Action */}
                      <button
                        onClick={() => {
                          toggleFavorite(track.id);
                          setActiveMenuTrackId(null);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors text-white"
                      >
                        <Heart className={`w-4 h-4 ${favorite ? 'text-[#ff5c8a] fill-current' : 'text-[#989AA3]'}`} />
                        <span>{favorite ? 'Remove Favorite' : 'Add to Favorites'}</span>
                      </button>

                      {/* Add to Queue Action */}
                      <button
                        onClick={() => {
                          addToQueue(track);
                          setActiveMenuTrackId(null);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors text-white"
                      >
                        <ListPlus className="w-4 h-4 text-[#989AA3]" />
                        <span>Add to Queue</span>
                      </button>

                      {/* Album Info */}
                      {track.album && (
                        <div className="px-3 py-1.5 text-[10px] text-[#989AA3] border-t border-white/10 mt-1 pt-1.5 truncate flex items-center gap-1.5">
                          <Disc3 className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{track.album}</span>
                        </div>
                      )}

                      {/* Duration & Source */}
                      <div className="px-3 py-1 text-[10px] text-[#989AA3] font-mono flex items-center justify-between">
                        <span>Duration</span>
                        <span>{formatDuration(track.duration)}</span>
                      </div>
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
