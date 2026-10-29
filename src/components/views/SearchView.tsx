import React, { useState, useMemo } from 'react';
import { 
  Search, 
  X, 
  Music2, 
  Cloud, 
  Disc3, 
  Layers, 
  Sparkles 
} from 'lucide-react';
import { TRACKS, ALBUMS } from '../../data/mockMusic';
import { TrackList } from '../home/TrackList';
import { AlbumGallery } from '../home/AlbumGallery';
import { Album, Track } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface SearchViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onSelectAlbum }) => {
  const { catalogTracks, catalogAlbums, localTracks } = useAudio();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'r2' | 'local'>('all');

  const genres = ['All', 'Ambient', 'Electronic', 'Classical', 'Hip-Hop', 'Pop', 'Rock', 'Soundtrack'];

  // Master tracks pool: R2 catalog tracks + local uploaded tracks + curated masters
  const allTracks = useMemo(() => {
    const list: Track[] = [...catalogTracks, ...localTracks];
    if (list.length === 0) {
      return TRACKS;
    }
    // Also include curated mock tracks if catalog has few items
    return [...list, ...TRACKS.filter((t) => !list.some((existing) => existing.id === t.id))];
  }, [catalogTracks, localTracks]);

  // Master albums pool
  const allAlbums = useMemo(() => {
    return catalogAlbums.length > 0 ? catalogAlbums : ALBUMS;
  }, [catalogAlbums]);

  // Filtered tracks
  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();

    return allTracks.filter((track) => {
      // Source match
      if (sourceFilter === 'r2' && track.source !== 'r2') return false;
      if (sourceFilter === 'local' && track.source !== 'local') return false;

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
  }, [allTracks, query, selectedGenre, sourceFilter]);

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
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
          Search
        </h1>
        <p className="text-sm text-[#989AA3] mt-1">
          Search songs, albums, artists, and lossless audio stored in Cloudflare R2
        </p>
      </div>

      {/* Glass Search Input Box */}
      <div className="relative max-w-3xl">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-[#989AA3]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks, artists, albums, or genres..."
            className="w-full pl-12 pr-12 py-4 rounded-2xl bg-[#14151B]/80 border border-white/15 text-sm sm:text-base text-white placeholder-white/30 backdrop-blur-2xl focus:outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.15)] transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 p-1 rounded-full text-[#989AA3] hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Catalog Source & Genre Filters */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#989AA3] mr-1">
            Source:
          </span>
          <button
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              sourceFilter === 'all'
                ? 'bg-white text-black shadow-sm'
                : 'bg-white/[0.05] text-[#989AA3] hover:text-white hover:bg-white/10 border border-white/10'
            }`}
          >
            All Sources
          </button>
          <button
            onClick={() => setSourceFilter('r2')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              sourceFilter === 'r2'
                ? 'bg-cyan-500 text-black shadow-sm'
                : 'bg-white/[0.05] text-[#989AA3] hover:text-cyan-300 hover:bg-cyan-500/10 border border-white/10'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Cloudflare R2</span>
          </button>
          <button
            onClick={() => setSourceFilter('local')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              sourceFilter === 'local'
                ? 'bg-purple-500 text-white shadow-sm'
                : 'bg-white/[0.05] text-[#989AA3] hover:text-purple-300 hover:bg-purple-500/10 border border-white/10'
            }`}
          >
            <Music2 className="w-3.5 h-3.5" />
            <span>User Audio</span>
          </button>
        </div>

        {/* Genre Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                selectedGenre === g
                  ? 'bg-white text-black font-semibold shadow-sm'
                  : 'bg-white/[0.04] text-[#989AA3] hover:text-white hover:bg-white/[0.08] border border-white/5'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Results Section */}
      <div className="space-y-8">
        {/* Matching Tracks */}
        <div>
          <div className="flex items-center justify-between px-1 mb-4">
            <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
              {query ? `Tracks matching "${query}"` : 'All Tracks'}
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
              <p className="text-sm font-semibold text-white">No tracks found</p>
              <p className="text-xs text-[#989AA3] mt-1">
                Try searching with a different title, artist, or genre keyword.
              </p>
            </div>
          )}
        </div>

        {/* Matching Albums */}
        {filteredAlbums.length > 0 && (
          <div className="pt-4">
            <div className="flex items-center justify-between px-1 mb-4">
              <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
                Albums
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
