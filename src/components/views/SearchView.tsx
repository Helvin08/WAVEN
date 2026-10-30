import React, { useState, useMemo } from 'react';
import { Search, X, Music2 } from 'lucide-react';
import { TrackList } from '../home/TrackList';
import { AlbumGallery } from '../home/AlbumGallery';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';

interface SearchViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onSelectAlbum }) => {
  const { catalogTracks, catalogAlbums } = useAudio();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  const genres = ['All', 'Electronic', 'Ambient', 'Classical', 'Hip-Hop', 'Pop', 'Rock', 'Jazz'];

  // Filtered tracks
  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();

    return catalogTracks.filter((track) => {
      if (selectedGenre !== 'All' && !track.genre.toLowerCase().includes(selectedGenre.toLowerCase())) {
        return false;
      }
      if (!q) return true;

      const titleMatch = track.title.toLowerCase().includes(q);
      const artistMatch = track.artist.toLowerCase().includes(q);
      const albumMatch = track.album?.toLowerCase().includes(q);
      const genreMatch = track.genre?.toLowerCase().includes(q);

      return titleMatch || artistMatch || albumMatch || genreMatch;
    });
  }, [catalogTracks, query, selectedGenre]);

  // Filtered albums
  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogAlbums;

    return catalogAlbums.filter((album) => {
      return (
        album.title.toLowerCase().includes(q) ||
        album.artist.toLowerCase().includes(q) ||
        album.genre.toLowerCase().includes(q)
      );
    });
  }, [catalogAlbums, query]);

  return (
    <div className="space-y-6 pb-20 pt-1">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] tracking-tight">
          Search
        </h1>
      </div>

      {/* Apple Minimal Search Input Field */}
      <div className="relative w-full max-w-2xl px-1">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-[var(--color-text-secondary)] pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
            }}
            placeholder="Artists, Songs, Lyrics, and More"
            aria-label="Search music"
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 p-1 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Genre Filter Pills */}
      {catalogTracks.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 px-1 select-none">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                selectedGenre === g
                  ? 'bg-[var(--color-text-primary)] text-[var(--color-bg)] font-semibold'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {/* Album Results */}
      {filteredAlbums.length > 0 && (
        <AlbumGallery
          title="Albums"
          albums={filteredAlbums}
          onSelectAlbum={onSelectAlbum}
        />
      )}

      {/* Song Results */}
      {filteredTracks.length > 0 ? (
        <TrackList 
          tracks={filteredTracks} 
          title="Songs" 
          subtitle={`${filteredTracks.length} song${filteredTracks.length === 1 ? '' : 's'}`}
        />
      ) : (
        <div className="py-16 text-center text-[var(--color-text-secondary)]">
          <Music2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm font-medium">No results found{query ? ` for "${query}"` : ''}</p>
          <p className="text-xs text-[var(--color-text-tertiary)] mt-1">Check the spelling or try a different search</p>
        </div>
      )}
    </div>
  );
};
