import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface AlbumGalleryProps {
  title: string;
  subtitle?: string;
  albums: Album[];
  onSelectAlbum: (album: Album) => void;
}

export const AlbumGallery: React.FC<AlbumGalleryProps> = ({
  title,
  subtitle,
  albums,
  onSelectAlbum,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { playTrack, currentTrack, isPlaying } = useAudio();

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handlePlayAlbum = (e: React.MouseEvent, album: Album) => {
    e.stopPropagation();
    if (album.tracks.length > 0) {
      playTrack(album.tracks[0], album.tracks);
    }
  };

  if (albums.length === 0) return null;

  return (
    <div className="my-6 sm:my-8">
      {/* Section Header */}
      <div className="flex items-baseline justify-between mb-3 px-1">
        <div className="min-w-0 pr-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        {/* Scroll Arrows */}
        <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => scroll('left')}
            className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors active:scale-95"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors active:scale-95"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pure Apple Minimal Horizontal Row (No glass wrappers) */}
      <div
        ref={scrollContainerRef}
        className="flex items-start gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-2 px-1 snap-x snap-mandatory"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {albums.map((album) => {
          const isCurrent = currentTrack && album.tracks.some((t) => t.id === currentTrack.id);

          return (
            <div
              key={album.id}
              onClick={() => onSelectAlbum(album)}
              className="flex-none w-36 sm:w-44 snap-start group cursor-pointer select-none"
            >
              {/* Square Artwork with subtle shadow and border */}
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm mb-2">
                <img
                  src={album.artwork}
                  alt={album.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />

                {/* Subtle Apple Hover Play Button */}
                <div
                  onClick={(e) => handlePlayAlbum(e, album)}
                  className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                >
                  <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                    <Play className="w-4 h-4 fill-current ml-0.5 text-black" />
                  </div>
                </div>
              </div>

              {/* Title & Artist Underneath (Apple style) */}
              <div className="px-0.5">
                <h3 className={`text-[13px] sm:text-sm font-medium truncate ${
                  isCurrent ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'
                }`}>
                  {album.title}
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] truncate mt-0.5">
                  {album.artist}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
