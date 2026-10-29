import React, { useState } from 'react';
import { Volume2, Play, Cloud, Upload, Music2 } from 'lucide-react';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface BrowseViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const BrowseView: React.FC<BrowseViewProps> = ({ onSelectAlbum }) => {
  const { playTrack, catalogTracks, catalogAlbums, playlists, setShowAdminModal } = useAudio();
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
    const matching = catalogTracks.filter((t) => t.genre.toLowerCase().includes(mood.genre.toLowerCase()));

    if (matching.length > 0) {
      playTrack(matching[0], matching);
    } else if (catalogTracks.length > 0) {
      playTrack(catalogTracks[0], catalogTracks);
    }
  };

  return (
    <div className="space-y-10 pb-28 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 min-w-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
              Browse
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] sm:text-[11px] font-mono">
              <Cloud className="w-3 h-3" />
              <span>R2 Library</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#989AA3] mt-0.5">
            Explore soundscapes, Cloudflare R2 master albums, and spatial acoustic channels
          </p>
        </div>

        <button
          onClick={() => setShowAdminModal(true)}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-[#F5F5F7] backdrop-blur-md active:scale-95 transition-all"
        >
          <Upload className="w-3.5 h-3.5 text-cyan-400" />
          <span>Upload to R2</span>
        </button>
      </div>

      {/* When 0 tracks in R2, show clean empty state */}
      {catalogTracks.length === 0 ? (
        <div className="p-10 sm:p-14 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-3">
          <Music2 className="w-10 h-10 text-white/20 mx-auto" />
          <h3 className="text-base font-semibold text-white">Your music library is waiting for its first song.</h3>
          <p className="text-xs text-[#989AA3] max-w-md mx-auto leading-relaxed">
            Upload your audio files directly to Cloudflare R2 bucket "waven" to enable soundscapes and albums.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload to Cloudflare R2</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Mood & Soundscape Channels */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                Soundscape Channels
              </h2>
              <span className="text-xs text-[#989AA3]">Instant R2 playback</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {MOOD_CHANNELS.map((mood) => {
                const isActive = activeMood === mood.name;
                const matchCount = catalogTracks.filter((t) => t.genre.toLowerCase().includes(mood.genre.toLowerCase())).length;

                return (
                  <div
                    key={mood.name}
                    onClick={() => handleMoodSelect(mood)}
                    className="group relative p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 backdrop-blur-2xl transition-all duration-300 cursor-pointer overflow-hidden shadow-lg hover:shadow-2xl active:scale-[0.98]"
                  >
                    <div
                      className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"
                      style={{ backgroundColor: mood.accentColor }}
                    />

                    <div className="relative z-10 flex items-start justify-between">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center bg-white/10 text-white group-hover:scale-105 transition-transform">
                        <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: mood.accentColor }} />
                      </div>

                      <button
                        aria-label={`Play ${mood.name}`}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all shadow-md ${
                          isActive
                            ? 'bg-white text-black scale-100'
                            : 'bg-white/15 text-white opacity-80 sm:opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-90'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                      </button>
                    </div>

                    <div className="relative z-10 mt-4 sm:mt-6">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm sm:text-base font-semibold text-white tracking-wide font-['Outfit']">
                          {mood.name}
                        </h3>
                        {matchCount > 0 && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 text-white/70 font-mono">
                            {matchCount}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#989AA3] mt-1 line-clamp-2 leading-relaxed">
                        {mood.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Featured Albums Gallery */}
          {catalogAlbums.length > 0 && (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                    Featured Albums
                  </h2>
                  <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-medium border border-cyan-500/30">
                    Cloudflare R2
                  </span>
                </div>
                <span className="text-xs text-[#989AA3] font-mono">
                  {catalogAlbums.length} collections
                </span>
              </div>

              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-4">
                {catalogAlbums.slice(0, 12).map((album) => (
                  <div
                    key={album.id}
                    onClick={() => onSelectAlbum(album)}
                    className="group cursor-pointer space-y-2 p-2 sm:p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-white/15 transition-all active:scale-[0.98]"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-black/40 border border-white/10 shadow-md">
                      <img
                        src={album.artwork}
                        alt={album.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                          <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-white truncate">
                        {album.title}
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-[#989AA3] truncate mt-0.5">
                        {album.artist}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User Custom Playlists (only R2 tracks) */}
          {playlists.length > 0 && (
            <div className="space-y-4">
              <div className="px-1">
                <h2 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                  Your Custom Playlists
                </h2>
                <p className="text-xs text-[#989AA3] mt-0.5">
                  Playlists crafted with your R2 music catalog
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {playlists.map((pl) => (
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
                        {pl.tracks.length} R2 tracks
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
