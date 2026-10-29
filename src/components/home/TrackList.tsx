import React from 'react';
import { Play, Pause, Heart, Plus } from 'lucide-react';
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
    openInSpotify,
  } = useAudio();

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="my-8">
      {showHeader && title && (
        <div className="mb-4 px-1">
          <h2 className="text-2xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-[#989AA3] mt-0.5">{subtitle}</p>
          )}
        </div>
      )}

      {/* Minimalist Spaced List */}
      <div className="space-y-1">
        {tracks.map((track, idx) => {
          const isCurrent = currentTrack?.id === track.id;
          const favorite = isFavorite(track.id);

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
              className={`group flex items-center justify-between px-4 py-3 rounded-2xl transition-all duration-150 cursor-pointer ${
                isCurrent
                  ? 'bg-white/[0.08] border border-white/15'
                  : 'hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              {/* Left: Thumbnail & Details */}
              <div className="flex items-center gap-4 min-w-0 pr-4">
                <div className="w-6 flex items-center justify-center flex-shrink-0 text-xs font-mono text-[#989AA3]">
                  {isCurrent && isPlaying ? (
                    /* Clean Solid White Waveform */
                    <div className="flex items-end gap-[2px] h-4">
                      <span className="w-[3px] bg-white rounded-full eq-bar-1" />
                      <span className="w-[3px] bg-white rounded-full eq-bar-2" />
                      <span className="w-[3px] bg-white rounded-full eq-bar-3" />
                      <span className="w-[3px] bg-white rounded-full eq-bar-4" />
                    </div>
                  ) : (
                    <>
                      <span className="group-hover:hidden">{idx + 1}</span>
                      <Play className="w-3.5 h-3.5 fill-current text-white hidden group-hover:block" />
                    </>
                  )}
                </div>

                {/* Thumbnail */}
                <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                  <img
                    src={track.artwork}
                    alt={track.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 border border-white/10 rounded-xl pointer-events-none" />
                </div>

                {/* Title & Artist */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-sm font-medium truncate ${
                        isCurrent ? 'text-white font-semibold' : 'text-[#F5F5F7]'
                      }`}
                    >
                      {track.title}
                    </h4>
                    {track.source === 'spotify' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-[#1DB954]/15 text-[#1DB954] text-[9px] font-semibold border border-[#1DB954]/30 font-mono">
                        Spotify
                      </span>
                    )}
                    {track.spatialAudio && (
                      <span className="hidden sm:inline-flex items-center px-1.5 py-0.2 rounded bg-white/[0.06] text-[9px] uppercase tracking-wider text-white/70 border border-white/10 font-mono">
                        Spatial
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#989AA3] truncate mt-0.5">
                    {track.artist}
                  </p>
                </div>
              </div>

              {/* Middle: Album Name */}
              <div className="hidden md:block flex-1 max-w-xs text-xs text-[#989AA3] truncate px-4">
                {track.album}
              </div>

              {/* Right: Actions & Duration */}
              <div 
                className="flex items-center gap-2.5 text-xs text-[#989AA3]"
                onClick={(e) => e.stopPropagation()}
              >
                {track.source === 'spotify' && (
                  <button
                    onClick={() => openInSpotify(track.spotifyUrl || track.spotifyUri)}
                    className="p-1.5 rounded-full text-[#989AA3] hover:text-[#1DB954] hover:bg-[#1DB954]/10 transition-colors"
                    title="Play on Spotify App"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
                    </svg>
                  </button>
                )}

                <button
                  onClick={() => toggleFavorite(track.id)}
                  className={`p-1.5 rounded-full hover:bg-white/10 transition-colors ${
                    favorite ? 'text-[#ff5c8a]' : 'text-[#989AA3] hover:text-[#F5F5F7]'
                  }`}
                  title={favorite ? 'Remove Favorite' : 'Favorite'}
                >
                  <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => addToQueue(track)}
                  className="p-1.5 rounded-full text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/10 transition-colors hidden sm:block"
                  title="Add to queue"
                >
                  <Plus className="w-4 h-4" />
                </button>

                <span className="font-mono text-xs w-10 text-right">
                  {formatDuration(track.duration)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
