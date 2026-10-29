import React from 'react';
import { HeroSection } from '../home/HeroSection';
import { AlbumGallery } from '../home/AlbumGallery';
import { EditorialCollections } from '../home/EditorialCollections';
import { TrackList } from '../home/TrackList';
import { ALBUMS, TRACKS, FEATURED_HERO_ALBUM } from '../../data/mockMusic';
import { Album, Track } from '../../types/music';

interface DiscoverViewProps {
  onSelectAlbum: (album: Album) => void;
  onSelectTrack: (track: Track) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  onSelectAlbum,
  onSelectTrack,
}) => {
  return (
    <div className="space-y-4 pb-28">
      {/* Cinematic Hero */}
      <HeroSection onExploreAlbum={onSelectAlbum} />

      {/* Featured Album Gallery */}
      <AlbumGallery
        title="Curated Masterpieces"
        subtitle="Full albums presented in uncompressed acoustic clarity"
        albums={ALBUMS}
        onSelectAlbum={onSelectAlbum}
      />

      {/* Editorial Collections (Spatial Sessions, History, Discover) */}
      <EditorialCollections
        onSelectTrack={onSelectTrack}
        onExploreAlbum={onSelectAlbum}
      />

      {/* Minimalist Spaced Track List */}
      <TrackList
        title="Top Rotation"
        subtitle="Most resonant tracks currently drifting through the network"
        tracks={TRACKS}
      />
    </div>
  );
};
