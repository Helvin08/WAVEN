import React from 'react';
import { Volume2 } from 'lucide-react';
import { ALBUMS, PLAYLISTS, TRACKS } from '../../data/mockMusic';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface BrowseViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const BrowseView: React.FC<BrowseViewProps> = ({ onSelectAlbum }) => {
  const { playTrack } = useAudio();

  const GENRES_MOODS = [
    {
      name: 'Spatial Chill',
      description: 'Acoustic textures and calm field recordings',
      track: TRACKS[3],
    },
    {
      name: 'Neo-Classical',
      description: 'Solo piano and acoustic chamber strings',
      track: TRACKS[1],
    },
    {
      name: 'Modular IDM',
      description: 'Synthetic pulses and rhythmic modular patterns',
      track: TRACKS[2],
    },
    {
      name: 'Deep Focus',
      description: 'Minimal instrumental soundscapes for clarity',
      track: TRACKS[0],
    },
    {
      name: 'Modern Classical',
      description: 'Orchestral arrangements with warm decay',
      track: TRACKS[6],
    },
    {
      name: 'Night Waves',
      description: 'Subdued bass and midnight down-tempo melodies',
      track: TRACKS[5],
    },
  ];

  return (
    <div className="space-y-10 pb-28 pt-2">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
          Browse
        </h1>
        <p className="text-sm text-[#989AA3] mt-1">
          Explore soundscapes and master albums
        </p>
      </div>

      {/* Featured Spatial Audio Banner - Clean Solid Charcoal Glass */}
      <div className="relative rounded-[28px] overflow-hidden p-8 sm:p-10 border border-white/10 bg-[#12141c]/70 backdrop-blur-3xl shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 text-white text-xs font-medium">
              <span>Spatial Audio Format</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F7]">
              Multi-dimensional acoustic space
            </h2>
            <p className="text-sm text-[#989AA3] leading-relaxed">
              Mastered for headphone depth and spatial perception with natural reverberation.
            </p>
          </div>

          <button
            onClick={() => playTrack(TRACKS[0], TRACKS)}
            className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#08090C] font-semibold text-sm hover:bg-[#F5F5F7] active:scale-95 shadow-md transition-all whitespace-nowrap"
          >
            <span>Play Spatial Showcase</span>
          </button>
        </div>
      </div>

      {/* Acoustic Landscapes & Moods - Clean Liquid Glass (Single Tone) */}
      <section>
        <h2 className="text-xl font-bold text-[#F5F5F7] font-['Outfit'] mb-4 px-1">
          Categories & Moods
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GENRES_MOODS.map((item, idx) => (
            <div
              key={idx}
              onClick={() => playTrack(item.track, TRACKS)}
              className="group relative p-6 rounded-[24px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/20 backdrop-blur-2xl transition-all duration-200 cursor-pointer shadow-glass-sm hover:-translate-y-1"
            >
              <div className="flex flex-col justify-between h-32">
                <div>
                  <h3 className="text-lg font-bold text-[#F5F5F7] group-hover:text-white transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#989AA3] mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-between text-xs font-mono text-[#989AA3] pt-2 border-t border-white/[0.06]">
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-white/60" />
                    {item.track.artist}
                  </span>
                  <span className="text-[11px] text-white font-medium group-hover:underline">Play →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Editorial Playlists */}
      <section>
        <h2 className="text-xl font-bold text-[#F5F5F7] font-['Outfit'] mb-4 px-1">
          Curated Playlists
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLAYLISTS.map((playlist) => (
            <div
              key={playlist.id}
              onClick={() => {
                if (playlist.tracks.length > 0) {
                  playTrack(playlist.tracks[0], playlist.tracks);
                }
              }}
              className="group p-4 rounded-[24px] bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 backdrop-blur-xl transition-all cursor-pointer shadow-glass-sm hover:-translate-y-1"
            >
              <div className="aspect-video w-full rounded-2xl overflow-hidden mb-3.5 relative">
                <img
                  src={playlist.artwork}
                  alt={playlist.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-[11px] font-mono text-white/90">
                    {playlist.tracks.length} Tracks
                  </span>
                </div>
              </div>
              <h3 className="text-base font-semibold text-[#F5F5F7] group-hover:text-white transition-colors">
                {playlist.title}
              </h3>
              <p className="text-xs text-[#989AA3] mt-1 line-clamp-2">
                {playlist.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
