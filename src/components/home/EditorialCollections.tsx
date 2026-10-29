import React from 'react';
import { TRACKS } from '../../data/mockMusic';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';
import { Track } from '../../types/music';

interface EditorialCollectionsProps {
  onSelectTrack: (track: Track) => void;
  onExploreAlbum: (album: any) => void;
}

export const EditorialCollections: React.FC<EditorialCollectionsProps> = ({
  onSelectTrack,
}) => {
  const { history, playTrack } = useAudio();

  const spatialSessions = TRACKS.filter((t) => t.spatialAudio).slice(0, 4);
  const discoverTracks = [...TRACKS].reverse().slice(0, 4);
  const rotationTracks = history.length > 0 ? history.slice(0, 4) : TRACKS.slice(0, 4);

  return (
    <div className="space-y-12 my-10">
      {/* 1. Spatial Sessions */}
      <section>
        <div className="mb-4 px-1">
          <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            Spatial Sessions
          </h3>
          <p className="text-xs text-[#989AA3] mt-0.5">
            Atmospheric compositions mastered for headphone depth
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {spatialSessions.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track)}
              className="group relative p-3 rounded-[20px] bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-glass-sm hover:-translate-y-1"
            >
              <div className="aspect-square w-full rounded-xl overflow-hidden mb-2.5">
                <AlbumArtwork
                  src={track.artwork}
                  alt={track.title}
                  size="md"
                  className="w-full h-full rounded-xl"
                  spatialAudio
                  showHoverPlay
                  onPlayClick={() => playTrack(track)}
                />
              </div>
              <h4 className="text-xs font-semibold text-[#F5F5F7] truncate group-hover:text-white transition-colors">
                {track.title}
              </h4>
              <p className="text-[11px] text-[#989AA3] truncate mt-0.5">
                {track.artist}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Recently Played / Your Rotation */}
      <section>
        <div className="mb-4 px-1">
          <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            {history.length > 0 ? 'Recently Played' : 'Featured Rotation'}
          </h3>
          <p className="text-xs text-[#989AA3] mt-0.5">
            {history.length > 0
              ? 'Based on your listening history'
              : 'Highlights from the WAVEN catalog'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {rotationTracks.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track)}
              className="group relative p-3 rounded-[20px] bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-glass-sm hover:-translate-y-1"
            >
              <div className="aspect-square w-full rounded-xl overflow-hidden mb-2.5">
                <AlbumArtwork
                  src={track.artwork}
                  alt={track.title}
                  size="md"
                  className="w-full h-full rounded-xl"
                  showHoverPlay
                  onPlayClick={() => playTrack(track)}
                />
              </div>
              <h4 className="text-xs font-semibold text-[#F5F5F7] truncate group-hover:text-white transition-colors">
                {track.title}
              </h4>
              <p className="text-[11px] text-[#989AA3] truncate mt-0.5">
                {track.artist}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Discover Something New */}
      <section>
        <div className="mb-4 px-1">
          <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit']">
            More to Discover
          </h3>
          <p className="text-xs text-[#989AA3] mt-0.5">
            Unexplored sounds and new releases
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {discoverTracks.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track)}
              className="group relative p-3 rounded-[20px] bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/20 backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-glass-sm hover:-translate-y-1"
            >
              <div className="aspect-square w-full rounded-xl overflow-hidden mb-2.5">
                <AlbumArtwork
                  src={track.artwork}
                  alt={track.title}
                  size="md"
                  className="w-full h-full rounded-xl"
                  showHoverPlay
                  onPlayClick={() => playTrack(track)}
                />
              </div>
              <h4 className="text-xs font-semibold text-[#F5F5F7] truncate group-hover:text-white transition-colors">
                {track.title}
              </h4>
              <p className="text-[11px] text-[#989AA3] truncate mt-0.5">
                {track.artist}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
