import React from 'react';
import { Play, Disc3, Sparkles } from 'lucide-react';
import { FEATURED_HERO_ALBUM } from '../../data/mockMusic';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';

interface HeroSectionProps {
  onExploreAlbum: (album: typeof FEATURED_HERO_ALBUM) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreAlbum }) => {
  const { playTrack, currentTrack, isPlaying } = useAudio();

  const isCurrentHeroTrack = currentTrack?.album === FEATURED_HERO_ALBUM.title;

  const handlePlayFeatured = () => {
    if (FEATURED_HERO_ALBUM.tracks.length > 0) {
      playTrack(FEATURED_HERO_ALBUM.tracks[0], FEATURED_HERO_ALBUM.tracks);
    }
  };

  return (
    <section className="relative w-full rounded-[36px] overflow-hidden p-8 sm:p-12 lg:p-14 my-4 border border-white/[0.12] bg-[#12141c]/70 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.2)]">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Editorial Info */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/10 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span className="text-xs font-medium tracking-wide uppercase text-[#989AA3]">
              Featured Album
            </span>
          </div>

          {/* Large Editorial Heading - Pure Single Color (No Gradient) */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit'] leading-[1.08]">
            Sound, in its own world.
          </h1>

          {/* Clean Subtitle */}
          <p className="text-base sm:text-lg text-[#989AA3] max-w-xl font-normal leading-relaxed">
            Experience <span className="text-[#F5F5F7] font-medium">{FEATURED_HERO_ALBUM.title}</span> by {FEATURED_HERO_ALBUM.artist}. Mastered in spatial acoustic depth.
          </p>

          {/* Action Buttons - Solid Single Colors */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* Solid Pure White Play Button */}
            <button
              onClick={handlePlayFeatured}
              className="flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-[#08090C] font-semibold text-sm shadow-[0_8px_20px_rgba(255,255,255,0.18)] hover:bg-[#F5F5F7] hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <div className="w-6 h-6 rounded-full bg-[#08090C] flex items-center justify-center text-white">
                <Play className="w-3 h-3 fill-current ml-0.5" />
              </div>
              <span>{isCurrentHeroTrack && isPlaying ? 'Continue Listening' : 'Play Album'}</span>
            </button>

            {/* Explore Album Glass Button */}
            <button
              onClick={() => onExploreAlbum(FEATURED_HERO_ALBUM)}
              className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] border border-white/15 text-sm font-medium backdrop-blur-md hover:border-white/25 active:scale-95 transition-all duration-200"
            >
              <Disc3 className="w-4 h-4 text-[#989AA3]" />
              <span>Explore Album</span>
            </button>
          </div>
        </div>

        {/* Right Column: Cinematic Album Artwork */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="relative group max-w-md w-full">
            <AlbumArtwork
              src={FEATURED_HERO_ALBUM.artwork}
              alt={FEATURED_HERO_ALBUM.title}
              size="hero"
              spatialAudio={FEATURED_HERO_ALBUM.spatialAudio}
              showHoverPlay
              onPlayClick={handlePlayFeatured}
              className="w-full aspect-square rounded-[32px] shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-white/15"
            />

            {/* Clean metadata pill beneath artwork */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#12141c]/95 backdrop-blur-xl border border-white/15 shadow-xl flex items-center gap-3 whitespace-nowrap text-xs text-[#F5F5F7]">
              <span className="font-semibold">{FEATURED_HERO_ALBUM.title}</span>
              <span className="text-white/30">•</span>
              <span className="text-[#989AA3]">{FEATURED_HERO_ALBUM.artist}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
