import React, { useState } from 'react';
import { Play } from 'lucide-react';

interface AlbumArtworkProps {
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  className?: string;
  showHoverPlay?: boolean;
  isPlaying?: boolean;
  onPlayClick?: () => void;
  spatialAudio?: boolean;
  accentColor?: string;
}

export const AlbumArtwork: React.FC<AlbumArtworkProps> = ({
  src,
  alt,
  size = 'md',
  className = '',
  showHoverPlay = false,
  isPlaying = false,
  onPlayClick,
}) => {
  const [loaded, setLoaded] = useState(false);

  let sizeClasses = 'w-40 h-40 rounded-xl';
  if (size === 'sm') sizeClasses = 'w-10 h-10 rounded-lg';
  if (size === 'md') sizeClasses = 'w-40 h-40 rounded-xl';
  if (size === 'lg') sizeClasses = 'w-56 h-56 rounded-2xl';
  if (size === 'xl') sizeClasses = 'w-72 h-72 rounded-2xl';
  if (size === 'hero') sizeClasses = 'w-full aspect-square max-w-[340px] rounded-2xl';

  return (
    <div
      className={`relative group overflow-hidden select-none bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm ${sizeClasses} ${className}`}
    >
      {/* Artwork Image */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Minimal Apple Hover Play Button */}
      {showHoverPlay && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (onPlayClick) onPlayClick();
          }}
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-transform">
            <Play className="w-4 h-4 fill-current ml-0.5 text-black" />
          </div>
        </div>
      )}
    </div>
  );
};
