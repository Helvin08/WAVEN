import React, { useMemo } from 'react';
import { Play, Pause, Radio as RadioIcon, Music2 } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const RadioView: React.FC = () => {
  const { 
    catalogTracks, 
    currentTrack, 
    isPlaying, 
    playTrack, 
    togglePlayPause, 
  } = useAudio();

  // Dynamically generate radio stations from genres
  const radioStations = useMemo(() => {
    if (catalogTracks.length === 0) return [];

    const genreMap = new Map<string, typeof catalogTracks>();
    catalogTracks.forEach((t) => {
      const g = t.genre || 'General';
      if (!genreMap.has(g)) {
        genreMap.set(g, []);
      }
      genreMap.get(g)!.push(t);
    });

    const stations = [];
    for (const [genre, tracks] of genreMap.entries()) {
      const firstTrack = tracks[0];
      stations.push({
        id: `station-${encodeURIComponent(genre.toLowerCase())}`,
        name: `${genre} Radio`,
        subtitle: `Curated continuous stream • ${tracks.length} track${tracks.length > 1 ? 's' : ''}`,
        artwork: firstTrack.artwork,
        tracks,
        currentTrack: firstTrack,
      });
    }

    return stations;
  }, [catalogTracks]);

  return (
    <div className="space-y-6 pb-20 pt-1">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] tracking-tight">
          Radio
        </h1>
      </div>

      {/* Radio Stations Grid */}
      {radioStations.length === 0 ? (
        <div className="py-16 text-center text-[var(--color-text-secondary)]">
          <RadioIcon className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm font-medium">No radio stations available</p>
          <p className="text-xs text-[var(--color-text-tertiary)] mt-1">Upload music to automatically generate radio stations</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {radioStations.map((station) => {
            const isStationActive = currentTrack && station.tracks.some((t) => t.id === currentTrack.id);

            return (
              <div
                key={station.id}
                onClick={() => {
                  if (isStationActive) {
                    togglePlayPause();
                  } else if (station.tracks.length > 0) {
                    playTrack(station.tracks[0], station.tracks);
                  }
                }}
                className="group cursor-pointer select-none"
              >
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-neutral-900 border border-black/5 dark:border-white/10 shadow-sm mb-3">
                  <img
                    src={station.artwork}
                    alt={station.name}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                      {isStationActive && isPlaying ? (
                        <Pause className="w-5 h-5 fill-current text-black" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5 text-black" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-0.5">
                  <h3 className={`text-base font-semibold truncate ${
                    isStationActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'
                  }`}>
                    {station.name}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] truncate mt-0.5">
                    {station.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
