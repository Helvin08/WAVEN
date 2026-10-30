import React from 'react';
import { Play, Disc3, Cloud, Upload } from 'lucide-react';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';

interface HeroSectionProps {
  featuredAlbum?: Album | null;
  onExploreAlbum: (album: Album) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ featuredAlbum, onExploreAlbum }) => {
  const { playTrack, currentTrack, isPlaying, setShowAdminModal } = useAudio();

  // If an R2 album is available, render the featured album hero
  if (featuredAlbum && featuredAlbum.tracks && featuredAlbum.tracks.length > 0) {
    const isCurrentHeroTrack = currentTrack?.album === featuredAlbum.title;

    const handlePlayFeatured = () => {
      if (featuredAlbum.tracks.length > 0) {
        playTrack(featuredAlbum.tracks[0], featuredAlbum.tracks);
      }
    };

    return (
      <section className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden p-5 xs:p-6 sm:p-10 lg:p-14 my-2 sm:my-4 border border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-colors">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Editorial Info */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4 sm:space-y-6 min-w-0">
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-cyan-500/10 backdrop-blur-md border border-cyan-500/20 w-fit">
              <Cloud className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
              <span className="text-[10px] sm:text-xs font-medium tracking-wide uppercase text-cyan-600 dark:text-cyan-300 font-mono">
                Cloudflare R2 Master Collection
              </span>
            </div>

            {/* Large Editorial Heading */}
            <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text-primary)] font-['Outfit'] leading-[1.12]">
              Sound, in its own world.
            </h1>

            {/* Subtitle */}
            <p className="text-xs xs:text-sm sm:text-base lg:text-lg text-[var(--color-text-secondary)] max-w-xl font-normal leading-relaxed">
              Experience <span className="text-[var(--color-text-primary)] font-medium">{featuredAlbum.title}</span> by {featuredAlbum.artist}. Mastered in spatial acoustic depth from bucket "waven".
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
              <button
                onClick={handlePlayFeatured}
                className="flex items-center gap-2.5 px-5 py-3 sm:px-7 sm:py-3.5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] font-semibold text-xs sm:text-sm shadow-md hover:opacity-95 active:scale-95 transition-all duration-200"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[var(--color-bg)] flex items-center justify-center text-[var(--color-text-primary)] flex-shrink-0">
                  <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current ml-0.5" />
                </div>
                <span>{isCurrentHeroTrack && isPlaying ? 'Continue Listening' : 'Play Album'}</span>
              </button>

              <button
                onClick={() => onExploreAlbum(featuredAlbum)}
                className="flex items-center gap-2 px-4 py-3 sm:px-6 sm:py-3.5 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-border)] text-[var(--color-text-primary)] border border-[var(--color-border)] text-xs sm:text-sm font-medium backdrop-blur-md active:scale-95 transition-all duration-200"
              >
                <Disc3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--color-text-secondary)]" />
                <span>Explore Album</span>
              </button>
            </div>
          </div>

          {/* Right Column: Cinematic Album Artwork */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end mt-2 lg:mt-0">
            <div className="relative group max-w-[240px] xs:max-w-[280px] sm:max-w-md w-full">
              <AlbumArtwork
                src={featuredAlbum.artwork}
                alt={featuredAlbum.title}
                size="hero"
                spatialAudio={featuredAlbum.spatialAudio}
                showHoverPlay
                onPlayClick={handlePlayFeatured}
                className="w-full aspect-square rounded-[24px] sm:rounded-[32px] shadow-[0_24px_60px_rgba(0,0,0,0.4)] ring-1 ring-[var(--color-border)]"
              />

              <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[var(--color-surface)]/95 backdrop-blur-xl border border-[var(--color-border)] shadow-xl flex items-center gap-2 whitespace-nowrap text-[11px] sm:text-xs text-[var(--color-text-primary)] max-w-[92%] truncate">
                <span className="font-semibold truncate">{featuredAlbum.title}</span>
                <span className="opacity-30">•</span>
                <span className="text-[var(--color-text-secondary)] truncate">{featuredAlbum.artist}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Clean Apple Liquid Glass Empty State when 0 R2 tracks exist
  return (
    <section className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden p-6 xs:p-8 sm:p-12 lg:p-16 my-2 sm:my-4 border border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-colors">
      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto space-y-4 sm:space-y-6">
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 backdrop-blur-md border border-cyan-500/25">
          <Cloud className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <span className="text-xs font-mono font-medium tracking-wide uppercase text-cyan-600 dark:text-cyan-300">
            Cloudflare R2 Bucket: waven
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--color-text-primary)] font-['Outfit'] leading-[1.15]">
          Your music library is waiting for its first song.
        </h1>

        {/* Description */}
        <p className="text-xs sm:text-base text-[var(--color-text-secondary)] font-normal leading-relaxed max-w-lg">
          WAVEN plays music stored exclusively in your Cloudflare R2 bucket. Upload high-fidelity lossless MP3, WAV, or M4A master files to launch your streaming library.
        </p>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={() => setShowAdminModal(true)}
            className="flex items-center gap-2.5 px-6 py-3.5 sm:px-8 sm:py-4 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] font-semibold text-xs sm:text-sm shadow-md hover:opacity-95 active:scale-95 transition-all duration-200"
          >
            <Upload className="w-4 h-4" />
            <span>Upload to R2</span>
          </button>
        </div>
      </div>
    </section>
  );
};
