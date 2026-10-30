import React from 'react';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';
import { Track } from '../../types/music';

interface EditorialCollectionsProps {
  onSelectTrack: (track: Track) => void;
  onExploreAlbum: (album: any) => void;
}

export const EditorialCollections: React.FC<EditorialCollectionsProps> = () => {
  const { history, playTrack, catalogTracks } = useAudio();

  // If there are no Cloudflare R2 tracks, do not display mock sections
  if (catalogTracks.length === 0) {
    return null;
  }

  const spatialSessions = catalogTracks.filter((t) => t.spatialAudio).slice(0, 4);
  const discoverTracks = [...catalogTracks].reverse().slice(0, 4);
  const rotationTracks = history.length > 0 ? history.slice(0, 4) : catalogTracks.slice(0, 4);

  return (
    <div className="space-y-8 sm:space-y-12 my-6 sm:my-10">
      {/* 1. Spatial Sessions */}
      {spatialSessions.length > 0 && (
        <section>
          <div className="mb-3 sm:mb-4 px-1">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-text-primary)] font-['Outfit']">
              Spatial Sessions
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Atmospheric compositions mastered for headphone depth in Cloudflare R2
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {spatialSessions.map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, spatialSessions)}
                className="group relative p-2.5 sm:p-3 rounded-2xl sm:rounded-[20px] bg-[var(--color-surface)] hover:bg-[var(--color-surface)]/80 border border-[var(--color-border)] backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.98]"
              >
                <div className="aspect-square w-full rounded-xl overflow-hidden mb-2 sm:mb-2.5">
                  <AlbumArtwork
                    src={track.artwork}
                    alt={track.title}
                    size="md"
                    className="w-full h-full rounded-[inherit]"
                    spatialAudio
                    showHoverPlay
                    onPlayClick={() => playTrack(track, spatialSessions)}
                  />
                </div>
                <h4 className="text-xs font-semibold text-[var(--color-text-primary)] truncate transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-[var(--color-text-secondary)] truncate mt-0.5">
                  {track.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Recently Played / Rotation */}
      {rotationTracks.length > 0 && (
        <section>
          <div className="mb-3 sm:mb-4 px-1">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-text-primary)] font-['Outfit']">
              {history.length > 0 ? 'Recently Played' : 'Featured R2 Masters'}
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              {history.length > 0
                ? 'Based on your recent listening'
                : 'Selected high-fidelity tracks stored in R2 bucket "waven"'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {rotationTracks.map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, rotationTracks)}
                className="group relative p-2.5 sm:p-3 rounded-2xl sm:rounded-[20px] bg-[var(--color-surface)] hover:bg-[var(--color-surface)]/80 border border-[var(--color-border)] backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.98]"
              >
                <div className="aspect-square w-full rounded-xl overflow-hidden mb-2 sm:mb-2.5">
                  <AlbumArtwork
                    src={track.artwork}
                    alt={track.title}
                    size="md"
                    className="w-full h-full rounded-[inherit]"
                    showHoverPlay
                    onPlayClick={() => playTrack(track, rotationTracks)}
                  />
                </div>
                <h4 className="text-xs font-semibold text-[var(--color-text-primary)] truncate transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-[var(--color-text-secondary)] truncate mt-0.5">
                  {track.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Discover More in R2 */}
      {discoverTracks.length > 2 && (
        <section>
          <div className="mb-3 sm:mb-4 px-1">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-text-primary)] font-['Outfit']">
              More to Discover
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Explore recently added releases in your R2 catalog
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {discoverTracks.map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, discoverTracks)}
                className="group relative p-2.5 sm:p-3 rounded-2xl sm:rounded-[20px] bg-[var(--color-surface)] hover:bg-[var(--color-surface)]/80 border border-[var(--color-border)] backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.98]"
              >
                <div className="aspect-square w-full rounded-xl overflow-hidden mb-2 sm:mb-2.5">
                  <AlbumArtwork
                    src={track.artwork}
                    alt={track.title}
                    size="md"
                    className="w-full h-full rounded-[inherit]"
                    showHoverPlay
                    onPlayClick={() => playTrack(track, discoverTracks)}
                  />
                </div>
                <h4 className="text-xs font-semibold text-[var(--color-text-primary)] truncate transition-colors">
                  {track.title}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-[var(--color-text-secondary)] truncate mt-0.5">
                  {track.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
