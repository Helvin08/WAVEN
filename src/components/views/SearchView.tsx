import React, { useState, useMemo } from 'react';
import { 
  Search, 
  X, 
  Music2, 
  Cloud, 
  Upload
} from 'lucide-react';
import { TrackList } from '../home/TrackList';
import { AlbumGallery } from '../home/AlbumGallery';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface SearchViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onSelectAlbum }) => {
  const { catalogTracks, catalogAlbums, setShowAdminModal } = useAudio();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  const genres = ['All', 'Ambient', 'Electronic', 'Classical', 'Hip-Hop', 'Pop', 'Rock', 'Soundtrack'];

  // Pool of tracks: Strictly Cloudflare R2 catalog tracks
  const allTracks = catalogTracks;
  const allAlbums = catalogAlbums;

  // Filtered tracks
  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();

    return allTracks.filter((track) => {
      // Genre match
      if (selectedGenre !== 'All' && !track.genre.toLowerCase().includes(selectedGenre.toLowerCase())) {
        return false;
      }

      // Query match
      if (!q) return true;

      const titleMatch = track.title.toLowerCase().includes(q);
      const artistMatch = track.artist.toLowerCase().includes(q);
      const albumMatch = track.album?.toLowerCase().includes(q);
      const genreMatch = track.genre?.toLowerCase().includes(q);
      const languageMatch = track.language?.toLowerCase().includes(q);

      return titleMatch || artistMatch || albumMatch || genreMatch || languageMatch;
    });
  }, [allTracks, query, selectedGenre]);

  // Filtered albums
  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allAlbums;

    return allAlbums.filter((album) => {
      return (
        album.title.toLowerCase().includes(q) ||
        album.artist.toLowerCase().includes(q) ||
        album.genre.toLowerCase().includes(q) ||
        album.language?.toLowerCase().includes(q)
      );
    });
  }, [allAlbums, query]);

  return (
    <div className="space-y-8 pb-28 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 min-w-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
              Search
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] sm:text-[11px] font-mono">
              <Cloud className="w-3 h-3" />
              <span>R2 Library</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#989AA3] mt-0.5">
            Search tracks, albums, artists, and lossless audio stored in Cloudflare R2 bucket "waven"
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

      {/* Glass Search Input Box */}
      <div className="relative max-w-3xl w-full">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 sm:left-4 w-4 h-4 sm:w-5 sm:h-5 text-[#989AA3] pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
            }}
            placeholder="Search R2 tracks, artists, albums, or genres..."
            aria-label="Search R2 music catalog"
            className="w-full pl-10 sm:pl-12 pr-11 sm:pr-12 py-3 sm:py-4 rounded-2xl bg-[#14151B]/80 border border-white/15 text-xs sm:text-base text-white placeholder-white/30 backdrop-blur-2xl focus:outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.15)] transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-3.5 p-1 rounded-full text-[#989AA3] hover:text-white hover:bg-white/10 active:scale-90 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Genre Filter Pills */}
      {catalogTracks.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar touch-pan-x pb-1 select-none">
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

      {/* Results Section */}
      <div className="space-y-8">
        {allTracks.length === 0 ? (
          <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-3">
            <Music2 className="w-10 h-10 text-white/20 mx-auto" />
            <h3 className="text-base font-semibold text-white">Your music library is waiting for its first song.</h3>
            <p className="text-xs text-[#989AA3] max-w-sm mx-auto">
              No songs stored in Cloudflare R2 bucket "waven" yet. Upload a track to start searching.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setShowAdminModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload to R2</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between px-1 mb-4">
              <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                {query ? `Tracks matching "${query}"` : 'All R2 Tracks'}
              </h3>
              <span className="text-xs text-[#989AA3] font-mono">
                {filteredTracks.length} track{filteredTracks.length !== 1 ? 's' : ''}
              </span>
            </div>

            {filteredTracks.length > 0 ? (
              <TrackList tracks={filteredTracks} showHeader={false} />
            ) : (
              <div className="p-12 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl">
                <Music2 className="w-10 h-10 text-white/20 mx-auto mb-2" />
                <p className="text-sm font-semibold text-white">No matching R2 tracks found</p>
                <p className="text-xs text-[#989AA3] mt-1">
                  Try searching with a different title, artist, or genre keyword.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Matching Albums */}
        {filteredAlbums.length > 0 && (
          <div className="pt-4">
            <div className="flex items-center justify-between px-1 mb-4">
              <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                R2 Albums
              </h3>
              <span className="text-xs text-[#989AA3] font-mono">
                {filteredAlbums.length} album{filteredAlbums.length !== 1 ? 's' : ''}
              </span>
            </div>
            <AlbumGallery
              title=""
              subtitle=""
              albums={filteredAlbums}
              onSelectAlbum={onSelectAlbum}
            />
          </div>
        )}
      </div>
    </div>
  );
};
