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
  spatialAudio = false,
}) => {
  const [loaded, setLoaded] = useState(false);

  let sizeClasses = 'w-44 h-44 rounded-2xl';
  if (size === 'sm') sizeClasses = 'w-12 h-12 rounded-xl';
  if (size === 'md') sizeClasses = 'w-48 h-48 rounded-2xl';
  if (size === 'lg') sizeClasses = 'w-64 h-64 rounded-3xl';
  if (size === 'xl') sizeClasses = 'w-80 h-80 rounded-[28px]';
  if (size === 'hero') sizeClasses = 'w-full aspect-square max-w-[480px] rounded-[32px]';

  return (
    <div
      className={`relative group overflow-hidden select-none transition-transform duration-300 ease-out ${
        showHoverPlay ? 'hover:scale-[1.02]' : ''
      } ${sizeClasses} ${className}`}
      style={{
        boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.7)',
      }}
    >
      {/* Specular glass reflection overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none rounded-[inherit] border border-white/15 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.3)]" />
      
      {/* Image */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-all duration-500 ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
        } ${showHoverPlay ? 'group-hover:scale-105' : ''}`}
      />

      {/* Spatial Audio Badge */}
      {spatialAudio && (
        <div className="absolute top-3 left-3 z-20 flex items-center px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[9px] font-medium tracking-wider uppercase text-white font-mono">
          <span>Spatial</span>
        </div>
      )}

      {/* Hover Play Button Overlay */}
      {showHoverPlay && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (onPlayClick) onPlayClick();
          }}
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
        >
          <div className="w-13 h-13 rounded-full bg-white text-black flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all">
            <Play className="w-5 h-5 fill-current ml-0.5 text-[#08090C]" />
          </div>
        </div>
      )}
    </div>
  );
};
