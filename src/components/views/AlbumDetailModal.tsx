import React, { useState, useEffect } from 'react';
import { X, Play, Shuffle, Heart } from 'lucide-react';
import { Album, Track } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface AlbumDetailModalProps {
  album: Album | null;
  onClose: () => void;
}

export const AlbumDetailModal: React.FC<AlbumDetailModalProps> = ({ album, onClose }) => {
  const { playTrack, currentTrack, toggleFavorite, isFavorite } = useAudio();
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    if (!album) {
      setTracks([]);
      return;
    }
    setTracks(album.tracks || []);
  }, [album]);

  if (!album) return null;

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  const handleShuffleAll = () => {
    if (tracks.length > 0) {
      const shuffled = [...tracks].sort(() => Math.random() - 0.5);
      playTrack(shuffled[0], shuffled);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xl p-5 sm:p-7 text-[var(--color-text-primary)]"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close album details"
          className="absolute top-4 right-4 p-1.5 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] bg-black/5 dark:bg-white/10 transition-colors z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Album Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-black/5 dark:border-white/5">
          <div className="w-36 sm:w-44 aspect-square rounded-xl overflow-hidden bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm flex-shrink-0">
            <img
              src={album.artwork}
              alt={album.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
            <div className="text-xs text-[var(--color-text-secondary)]">
              {album.genre} {album.releaseYear ? `• ${album.releaseYear}` : ''}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)] truncate">
              {album.title}
            </h2>

            <p className="text-sm font-medium text-[var(--color-accent)]">
              {album.artist}
            </p>

            {album.description && (
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed line-clamp-2">
                {album.description}
              </p>
            )}

            {/* Play & Shuffle Buttons */}
            <div className="flex items-center justify-center sm:justify-start gap-2.5 pt-2">
              <button
                onClick={handlePlayAll}
                disabled={tracks.length === 0}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                <span>Play</span>
              </button>

              <button
                onClick={handleShuffleAll}
                disabled={tracks.length === 0}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-[var(--color-text-primary)] text-xs font-semibold active:scale-95 transition-all disabled:opacity-50"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>
        </div>

        {/* Track List */}
        <div className="pt-4 divide-y divide-black/5 dark:divide-white/5">
          {tracks.map((track, idx) => {
            const isCurrent = currentTrack?.id === track.id;
            const favorite = isFavorite(track.id);

            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, tracks)}
                className={`flex items-center justify-between py-2.5 px-2 rounded-lg transition-colors cursor-pointer select-none ${
                  isCurrent ? 'bg-black/5 dark:bg-white/5' : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-3 flex-1">
                  <span className="w-5 text-center text-xs text-[var(--color-text-secondary)]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className={`text-xs sm:text-sm font-medium truncate ${
                      isCurrent ? 'text-[var(--color-accent)] font-semibold' : 'text-[var(--color-text-primary)]'
                    }`}>
                      {track.title}
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                      {track.artist}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => toggleFavorite(track.id)}
                    aria-label={favorite ? 'Remove Favorite' : 'Favorite'}
                    className={`p-1 rounded-full transition-colors ${
                      favorite ? 'text-[#ff3b30]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${favorite ? 'fill-current' : ''}`} />
                  </button>
                  <span className="text-xs font-mono text-[var(--color-text-secondary)] w-10 text-right">
                    {formatDuration(track.duration)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
