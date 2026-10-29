import React, { useState } from 'react';
import { Volume2, Sparkles, Play, Disc3, Cloud } from 'lucide-react';
import { PLAYLISTS, TRACKS, ALBUMS } from '../../data/mockMusic';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface BrowseViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const BrowseView: React.FC<BrowseViewProps> = ({ onSelectAlbum }) => {
  const { playTrack, catalogTracks, catalogAlbums } = useAudio();
  const [activeMood, setActiveMood] = useState<string | null>(null);

  const MOOD_CHANNELS = [
    {
      name: 'Electronic Beats',
      genre: 'Electronic',
      description: 'Futuristic synthscapes, basslines, and modular rhythms',
      accentColor: '#CC0FE0',
    },
    {
      name: 'Acoustic & Indie Rock',
      genre: 'Rock',
      description: 'Driving acoustic guitars, percussion, and warm rhythm sections',
      accentColor: '#E0364B',
    },
    {
      name: 'Ambient Spaces',
      genre: 'Ambient',
      description: 'Spatial field decay, modular textures, and tranquil soundscapes',
      accentColor: '#7B61FF',
    },
    {
      name: 'Neo-Classical & Piano',
      genre: 'Classical',
      description: 'Modern piano works, chamber strings, and delicate harmonics',
      accentColor: '#4E95FF',
    },
    {
      name: 'Lo-Fi Drift',
      genre: 'Lo-Fi',
      description: 'Tape warmth, relaxed tempos, and gentle atmospheric beats',
      accentColor: '#00C896',
    },
    {
      name: 'Cinematic Soundscapes',
      genre: 'Soundtrack',
      description: 'Sweeping orchestral themes and emotive soundtrack compositions',
      accentColor: '#FF6B4A',
    },
  ];

  const handleMoodSelect = (mood: typeof MOOD_CHANNELS[0]) => {
    setActiveMood(mood.name);
    const pool = catalogTracks.length > 0 ? catalogTracks : TRACKS;
    const matching = pool.filter((t) => t.genre.toLowerCase().includes(mood.genre.toLowerCase()));

    if (matching.length > 0) {
      playTrack(matching[0], matching);
    } else if (pool.length > 0) {
      playTrack(pool[0], pool);
    }
  };

  const displayAlbums = catalogAlbums.length > 0 ? catalogAlbums : ALBUMS;

  return (
    <div className="space-y-10 pb-28 pt-2">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
          Browse
        </h1>
        <p className="text-sm text-[#989AA3] mt-1">
          Explore soundscapes, Cloudflare R2 master albums, and curated spatial channels
        </p>
      </div>

      {/* Mood & Soundscape Channels */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            Soundscape Channels
          </h2>
          <span className="text-xs text-[#989AA3]">Instant playback</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MOOD_CHANNELS.map((mood) => {
            const isActive = activeMood === mood.name;

            return (
              <div
                key={mood.name}
                onClick={() => handleMoodSelect(mood)}
                className="group relative p-5 rounded-3xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 backdrop-blur-2xl transition-all duration-300 cursor-pointer overflow-hidden shadow-lg hover:shadow-2xl"
              >
                {/* Glow accent */}
                <div
                  className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"
                  style={{ backgroundColor: mood.accentColor }}
                />

                <div className="relative z-10 flex items-start justify-between">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white/10 text-white group-hover:scale-105 transition-transform">
                    <Volume2 className="w-5 h-5" style={{ color: mood.accentColor }} />
                  </div>

                  <button
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-md ${
                      isActive
                        ? 'bg-white text-black scale-100'
                        : 'bg-white/15 text-white opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-90'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                </div>

                <div className="relative z-10 mt-6">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-white tracking-wide font-['Outfit']">
                      {mood.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#989AA3] mt-1 line-clamp-2 leading-relaxed">
                    {mood.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Albums Gallery */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
              Featured Albums
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-medium border border-cyan-500/30">
              Cloudflare R2
            </span>
          </div>
          <span className="text-xs text-[#989AA3] font-mono">
            {displayAlbums.length} collections
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {displayAlbums.slice(0, 12).map((album) => (
            <div
              key={album.id}
              onClick={() => onSelectAlbum(album)}
              className="group cursor-pointer space-y-2.5 p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-white/15 transition-all"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-black/40 border border-white/10 shadow-md">
                <img
                  src={album.artwork}
                  alt={album.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white truncate">
                  {album.title}
                </h4>
                <p className="text-[11px] text-[#989AA3] truncate">
                  {album.artist}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Curated Playlists */}
      <div className="space-y-4">
        <div className="px-1">
          <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            Curated Playlists
          </h2>
          <p className="text-xs text-[#989AA3] mt-0.5">
            Handcrafted track sequences for spatial listening
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLAYLISTS.map((pl) => (
            <div
              key={pl.id}
              onClick={() => {
                if (pl.tracks.length > 0) {
                  playTrack(pl.tracks[0], pl.tracks);
                }
              }}
              className="group p-4 rounded-3xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center gap-4"
            >
              <img
                src={pl.artwork}
                alt={pl.title}
                className="w-14 h-14 rounded-2xl object-cover border border-white/10 shadow-md flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-white truncate group-hover:text-cyan-300 transition-colors">
                  {pl.title}
                </h4>
                <p className="text-xs text-[#989AA3] truncate mt-0.5">
                  {pl.description || `${pl.tracks.length} tracks`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
