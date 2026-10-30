import React, { useRef } from 'react';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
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
    history,
    playTrack,
    currentTrack,
    setShowAdminModal,
  } = useAudio();

  const recentlyPlayedRef = useRef<HTMLDivElement>(null);
  const recentlyAddedRef = useRef<HTMLDivElement>(null);

  const scroll = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const amount = direction === 'left' ? -320 : 320;
      ref.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  // 1. Recently Played items: use actual playback history if available, else first catalog items
  const recentlyPlayedTracks = history.length > 0 ? history : catalogTracks.slice(0, 8);

  // 2. Recently Added items: newest albums from catalog, or catalog tracks in reverse
  const recentlyAddedAlbums = catalogAlbums.length > 0 
    ? catalogAlbums.slice(0, 10) 
    : [];

  return (
    <div className="space-y-8 sm:space-y-10 pb-20">
      {/* One Simple Welcome Heading */}
      <div className="pt-1 px-1">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Listen Now
        </h1>
      </div>

      {/* When Catalog is empty, show clean minimal Apple greeting */}
      {catalogTracks.length === 0 ? (
        <div className="py-16 text-center text-[var(--color-text-secondary)]">
          <p className="text-base font-semibold text-[var(--color-text-primary)]">
            Your library is waiting for its first song.
          </p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-sm mx-auto">
            Upload audio files to Cloudflare R2 to start listening.
          </p>
          <div className="pt-4">
            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
            >
              <span>Upload Music</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 1. Recently Played Section */}
          {recentlyPlayedTracks.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-baseline justify-between px-1">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                  Recently Played
                </h2>
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    onClick={() => scroll(recentlyPlayedRef, 'left')}
                    className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                    aria-label="Scroll left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scroll(recentlyPlayedRef, 'right')}
                    className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                    aria-label="Scroll right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={recentlyPlayedRef}
                className="flex items-start gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-1 px-1 snap-x snap-mandatory"
                style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
              >
                {recentlyPlayedTracks.map((track) => {
                  const isCurrent = currentTrack?.id === track.id;
                  return (
                    <div
                      key={`recent-${track.id}`}
                      onClick={() => playTrack(track, recentlyPlayedTracks)}
                      className="flex-none w-36 sm:w-44 snap-start group cursor-pointer select-none"
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm mb-2">
                        <img
                          src={track.artwork}
                          alt={track.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                          <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                            <Play className="w-4 h-4 fill-current ml-0.5 text-black" />
                          </div>
                        </div>
                      </div>
                      <div className="px-0.5">
                        <h3 className={`text-[13px] sm:text-sm font-medium truncate ${
                          isCurrent ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'
                        }`}>
                          {track.title}
                        </h3>
                        <p className="text-xs text-[var(--color-text-secondary)] truncate mt-0.5">
                          {track.artist}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. Recently Added Section */}
          {recentlyAddedAlbums.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-baseline justify-between px-1">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
                  Recently Added
                </h2>
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    onClick={() => scroll(recentlyAddedRef, 'left')}
                    className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                    aria-label="Scroll left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scroll(recentlyAddedRef, 'right')}
                    className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                    aria-label="Scroll right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={recentlyAddedRef}
                className="flex items-start gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-1 px-1 snap-x snap-mandatory"
                style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
              >
                {recentlyAddedAlbums.map((album) => {
                  const isCurrent = currentTrack && album.tracks.some((t) => t.id === currentTrack.id);
                  return (
                    <div
                      key={`album-${album.id}`}
                      onClick={() => onSelectAlbum(album)}
                      className="flex-none w-36 sm:w-44 snap-start group cursor-pointer select-none"
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm mb-2">
                        <img
                          src={album.artwork}
                          alt={album.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (album.tracks.length > 0) playTrack(album.tracks[0], album.tracks);
                          }}
                          className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                        >
                          <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                            <Play className="w-4 h-4 fill-current ml-0.5 text-black" />
                          </div>
                        </div>
                      </div>
                      <div className="px-0.5">
                        <h3 className={`text-[13px] sm:text-sm font-medium truncate ${
                          isCurrent ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'
                        }`}>
                          {album.title}
                        </h3>
                        <p className="text-xs text-[var(--color-text-secondary)] truncate mt-0.5">
                          {album.artist}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. A Clean List of Songs */}
          <section className="space-y-1">
            <TrackList 
              tracks={catalogTracks} 
              title="Songs" 
              subtitle={`${catalogTracks.length} song${catalogTracks.length === 1 ? '' : 's'}`}
            />
          </section>
        </>
      )}
    </div>
  );
};
