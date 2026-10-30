import React, { useState } from 'react';
import { Play, Music2 } from 'lucide-react';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';
import { AlbumGallery } from '../home/AlbumGallery';
import { TrackList } from '../home/TrackList';

interface BrowseViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const BrowseView: React.FC<BrowseViewProps> = ({ onSelectAlbum }) => {
  const { playTrack, catalogTracks, catalogAlbums } = useAudio();
  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  const GENRES = [
    { name: 'All', label: 'All Music' },
    { name: 'Electronic', label: 'Electronic' },
    { name: 'Ambient', label: 'Ambient & Chill' },
    { name: 'Classical', label: 'Classical & Piano' },
    { name: 'Rock', label: 'Rock & Indie' },
    { name: 'Hip-Hop', label: 'Hip-Hop & Beats' },
    { name: 'Pop', label: 'Pop' },
  ];

  const filteredTracks = selectedGenre === 'All'
    ? catalogTracks
    : catalogTracks.filter((t) => t.genre.toLowerCase().includes(selectedGenre.toLowerCase()));

  const filteredAlbums = selectedGenre === 'All'
    ? catalogAlbums
    : catalogAlbums.filter((a) => a.genre.toLowerCase().includes(selectedGenre.toLowerCase()));

  return (
    <div className="space-y-8 pb-20 pt-1">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] tracking-tight">
          Browse
        </h1>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 px-1 select-none">
        {GENRES.map((g) => (
          <button
            key={g.name}
            onClick={() => setSelectedGenre(g.name)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
              selectedGenre === g.name
                ? 'bg-[var(--color-text-primary)] text-[var(--color-bg)] font-semibold'
                : 'bg-black/5 dark:bg-white/5 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Albums Section */}
      {filteredAlbums.length > 0 && (
        <AlbumGallery
          title={selectedGenre === 'All' ? 'Albums' : `${selectedGenre} Albums`}
          albums={filteredAlbums}
          onSelectAlbum={onSelectAlbum}
        />
      )}

      {/* Songs Section */}
      {filteredTracks.length > 0 ? (
        <TrackList
          tracks={filteredTracks}
          title={selectedGenre === 'All' ? 'Featured Songs' : `${selectedGenre} Songs`}
          subtitle={`${filteredTracks.length} song${filteredTracks.length === 1 ? '' : 's'}`}
        />
      ) : (
        <div className="py-16 text-center text-[var(--color-text-secondary)]">
          <Music2 className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-medium">No songs in {selectedGenre}</p>
        </div>
      )}
    </div>
  );
};
