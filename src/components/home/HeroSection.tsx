import React from 'react';
import { Play, Disc3, Cloud, Upload, Sparkles } from 'lucide-react';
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
      <section className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden p-5 xs:p-6 sm:p-10 lg:p-14 my-2 sm:my-4 border border-white/[0.12] bg-[#12141c]/70 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.2)]">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Editorial Info */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4 sm:space-y-6 min-w-0">
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-cyan-500/10 backdrop-blur-md border border-cyan-500/20 w-fit">
              <Cloud className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] sm:text-xs font-medium tracking-wide uppercase text-cyan-300">
                Cloudflare R2 Master Collection
              </span>
            </div>

            {/* Large Editorial Heading */}
            <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit'] leading-[1.12]">
              Sound, in its own world.
            </h1>

            {/* Subtitle */}
            <p className="text-xs xs:text-sm sm:text-base lg:text-lg text-[#989AA3] max-w-xl font-normal leading-relaxed">
              Experience <span className="text-[#F5F5F7] font-medium">{featuredAlbum.title}</span> by {featuredAlbum.artist}. Mastered in spatial acoustic depth from bucket "waven".
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
              <button
                onClick={handlePlayFeatured}
                className="flex items-center gap-2.5 px-5 py-3 sm:px-7 sm:py-3.5 rounded-full bg-white text-[#08090C] font-semibold text-xs sm:text-sm shadow-[0_8px_20px_rgba(255,255,255,0.18)] hover:bg-[#F5F5F7] active:scale-95 transition-all duration-200"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#08090C] flex items-center justify-center text-white flex-shrink-0">
                  <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current ml-0.5" />
                </div>
                <span>{isCurrentHeroTrack && isPlaying ? 'Continue Listening' : 'Play Album'}</span>
              </button>

              <button
                onClick={() => onExploreAlbum(featuredAlbum)}
                className="flex items-center gap-2 px-4 py-3 sm:px-6 sm:py-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] border border-white/15 text-xs sm:text-sm font-medium backdrop-blur-md hover:border-white/25 active:scale-95 transition-all duration-200"
              >
                <Disc3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#989AA3]" />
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
                className="w-full aspect-square rounded-[24px] sm:rounded-[32px] shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-white/15"
              />

              <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#12141c]/95 backdrop-blur-xl border border-white/15 shadow-xl flex items-center gap-2 whitespace-nowrap text-[11px] sm:text-xs text-[#F5F5F7] max-w-[92%] truncate">
                <span className="font-semibold truncate">{featuredAlbum.title}</span>
                <span className="text-white/30">•</span>
                <span className="text-[#989AA3] truncate">{featuredAlbum.artist}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Clean Apple Liquid Glass Empty State when 0 R2 tracks exist
  return (
    <section className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden p-6 xs:p-8 sm:p-12 lg:p-16 my-2 sm:my-4 border border-white/[0.12] bg-[#12141c]/70 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.2)]">
      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto space-y-4 sm:space-y-6">
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 backdrop-blur-md border border-cyan-500/25">
          <Cloud className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono font-medium tracking-wide uppercase text-cyan-300">
            Cloudflare R2 Bucket: waven
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit'] leading-[1.15]">
          Your music library is waiting for its first song.
        </h1>

        {/* Description */}
        <p className="text-xs sm:text-base text-[#989AA3] font-normal leading-relaxed max-w-lg">
          WAVEN plays music stored exclusively in your Cloudflare R2 bucket. Upload high-fidelity lossless MP3, WAV, or M4A master files to launch your streaming library.
        </p>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={() => setShowAdminModal(true)}
            className="flex items-center gap-2.5 px-6 py-3.5 sm:px-8 sm:py-4 rounded-full bg-white text-[#08090C] font-semibold text-xs sm:text-sm shadow-[0_12px_28px_rgba(255,255,255,0.2)] hover:bg-[#F5F5F7] active:scale-95 transition-all duration-200"
          >
            <Upload className="w-4 h-4" />
            <span>Upload to R2</span>
          </button>
        </div>
      </div>
    </section>
  );
};
