import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Heart, Sparkles } from 'lucide-react';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';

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
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handlePlayAlbum = (e: React.MouseEvent, album: Album) => {
    e.stopPropagation();
    if (album.tracks.length > 0) {
      playTrack(album.tracks[0], album.tracks);
    }
  };

  return (
    <div className="my-10">
      {/* Section Header with Left/Right Glass Controls */}
      <div className="flex items-end justify-between mb-4 sm:mb-5 px-1">
        <div className="min-w-0 pr-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit'] truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#989AA3] mt-0.5 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        {/* Scroll Controls */}
        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => scroll('left')}
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-[#989AA3] hover:text-[#F5F5F7] backdrop-blur-md transition-all active:scale-90"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-[#989AA3] hover:text-[#F5F5F7] backdrop-blur-md transition-all active:scale-90"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scroll Area with Snap Alignment */}
      <div
        ref={scrollContainerRef}
        className="flex items-stretch gap-3 sm:gap-6 overflow-x-auto no-scrollbar pb-3 pt-1 px-1 snap-x snap-mandatory touch-pan-x"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {albums.map((album) => {
          const isCurrent = currentTrack && album.tracks.some((t) => t.id === currentTrack.id);

          return (
            <div
              key={album.id}
              onClick={() => onSelectAlbum(album)}
              className="flex-none w-38 xs:w-44 sm:w-60 snap-start group cursor-pointer transition-all duration-300 select-none"
            >
              {/* Glass Card Container */}
              <div className="relative p-2.5 sm:p-3 rounded-[20px] sm:rounded-[24px] bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 backdrop-blur-xl transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.35)] group-hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)] group-hover:-translate-y-1">
                {/* Artwork with specular reflection */}
                <div className="relative aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden mb-2.5 sm:mb-3">
                  <AlbumArtwork
                    src={album.artwork}
                    alt={album.title}
                    size="md"
                    className="w-full h-full rounded-[inherit]"
                    spatialAudio={album.spatialAudio}
                    accentColor={album.accentColor}
                  />

                  {/* Play Button Overlay on Hover / Touch */}
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => handlePlayAlbum(e, album)}
                      aria-label={`Play ${album.title}`}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/95 text-[#08090C] flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
                    >
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                    </button>
                  </div>

                  {/* Currently Playing Indicator Tag */}
                  {isCurrent && isPlaying && (
                    <div className="absolute bottom-2 left-2 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-medium text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <span>Playing</span>
                    </div>
                  )}
                </div>

                {/* Metadata */}
                <div className="px-0.5 pb-0.5 min-w-0">
                  <h3 className="font-semibold text-xs sm:text-sm text-[#F5F5F7] truncate group-hover:text-white transition-colors">
                    {album.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#989AA3] truncate mt-0.5">
                    {album.artist}
                  </p>
                  <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-[#989AA3]/70 mt-1.5 font-mono">
                    <span className="truncate pr-1">{album.genre.split('/')[0]}</span>
                    <span className="flex-shrink-0">{album.releaseYear}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
