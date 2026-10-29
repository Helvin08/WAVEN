import React, { useState } from 'react';
import { RefreshCw, AlertCircle, Cloud, Upload, ShieldCheck, Music2 } from 'lucide-react';
import { HeroSection } from '../home/HeroSection';
import { AlbumGallery } from '../home/AlbumGallery';
import { EditorialCollections } from '../home/EditorialCollections';
import { TrackList } from '../home/TrackList';
import { Album, Track } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface DiscoverViewProps {
  onSelectAlbum: (album: Album) => void;
  onSelectTrack: (track: Track) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  onSelectAlbum,
  onSelectTrack,
}) => {
  const {
    catalogTracks,
    catalogAlbums,
    isCatalogLoading,
    catalogError,
    refreshCatalog,
    setShowAdminModal,
  } = useAudio();

  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  const genres = ['All', 'Electronic', 'Ambient', 'Classical', 'Hip-Hop', 'Pop', 'Rock', 'Jazz'];

  // Filter R2 tracks by genre
  const filteredTracks = selectedGenre === 'All'
    ? catalogTracks
    : catalogTracks.filter((t) => t.genre.toLowerCase().includes(selectedGenre.toLowerCase()));

  const featuredAlbum = catalogAlbums.length > 0 ? catalogAlbums[0] : null;

  return (
    <div className="space-y-8 pb-28">
      {/* Cinematic Hero: Shows featured R2 album or clean waiting state */}
      <HeroSection 
        featuredAlbum={featuredAlbum} 
        onExploreAlbum={onSelectAlbum} 
      />

      {/* Catalog Notice / Error state */}
      {catalogError && (
        <div className="p-6 rounded-[28px] bg-red-500/10 border border-red-500/20 backdrop-blur-2xl flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-red-500/20 text-red-400 flex-shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">
                Cloudflare R2 Catalog Notice
              </h4>
              <p className="text-xs text-[#989AA3] mt-0.5 max-w-xl">
                {catalogError}
              </p>
            </div>
          </div>

          <button
            onClick={() => refreshCatalog()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md flex-shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* Featured Album Gallery (rendered only when R2 albums exist) */}
      {catalogAlbums.length > 0 && (
        <AlbumGallery
          title="Cloudflare R2 Master Collections"
          subtitle="Uncompressed acoustic clarity stored exclusively in Cloudflare R2 bucket 'waven'"
          albums={catalogAlbums}
          onSelectAlbum={onSelectAlbum}
        />
      )}

      {/* Editorial Collections (strictly R2 tracks) */}
      <EditorialCollections
        onSelectTrack={onSelectTrack}
        onExploreAlbum={onSelectAlbum}
      />

      {/* Catalog Rotation Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-1 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                Catalog Tracks
              </h2>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] sm:text-[11px] font-mono font-medium">
                <Cloud className="w-3 h-3 text-cyan-300" />
                <span>R2 Bucket: waven</span>
              </span>

              {catalogTracks.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono">
                  <ShieldCheck className="w-3 h-3" />
                  {catalogTracks.length} Verified Master{catalogTracks.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#989AA3] mt-0.5 line-clamp-2">
              High-fidelity audio streams served exclusively from Cloudflare R2 storage
            </p>
          </div>

          {/* Genre Filter Pills & Admin Upload Button */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap min-w-0">
            {catalogTracks.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar touch-pan-x pb-1 select-none flex-1 min-w-0">
                {genres.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGenre(g)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                      selectedGenre === g
                        ? 'bg-white text-black font-semibold shadow-sm'
                        : 'bg-white/[0.04] text-[#989AA3] hover:text-white hover:bg-white/[0.08] border border-white/5'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAdminModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-white text-xs font-semibold transition-all border border-white/15 flex-shrink-0 shadow-sm active:scale-95"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-300" />
              <span>Upload to R2</span>
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isCatalogLoading ? (
          <div className="space-y-2 py-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-white/[0.03] border border-white/5 animate-pulse flex items-center px-4 gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="w-1/3 h-3.5 rounded bg-white/10" />
                  <div className="w-1/4 h-2.5 rounded bg-white/5" />
                </div>
                <div className="w-12 h-3 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : filteredTracks.length > 0 ? (
          <TrackList tracks={filteredTracks} showHeader={false} />
        ) : catalogTracks.length === 0 ? (
          <div className="p-10 sm:p-14 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-3">
            <Music2 className="w-10 h-10 text-white/20 mx-auto" />
            <h3 className="text-base font-semibold text-white">Your music library is waiting for its first song.</h3>
            <p className="text-xs text-[#989AA3] max-w-md mx-auto leading-relaxed">
              Upload your high-fidelity MP3, WAV, or M4A audio files directly to Cloudflare R2 bucket "waven" to begin streaming.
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
          <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
            <p className="text-xs text-[#989AA3]">
              No R2 tracks found matching "{selectedGenre}".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
