import React, { useMemo } from 'react';
import { Play, Pause, Radio, Cloud, Upload, Music2, Users } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const RadioView: React.FC = () => {
  const { 
    catalogTracks, 
    currentTrack, 
    isPlaying, 
    playTrack, 
    togglePlayPause, 
    setShowAdminModal 
  } = useAudio();

  // Dynamically generate radio stations from unique genres in the R2 catalog
  const radioStations = useMemo(() => {
    if (catalogTracks.length === 0) return [];

    const genreMap = new Map<string, typeof catalogTracks>();
    catalogTracks.forEach((t) => {
      const g = t.genre || 'Spatial Ambient';
      if (!genreMap.has(g)) {
        genreMap.set(g, []);
      }
      genreMap.get(g)!.push(t);
    });

    const stations = [];
    let idx = 0;
    for (const [genre, tracks] of genreMap.entries()) {
      idx++;
      const firstTrack = tracks[0];
      stations.push({
        id: `station-${encodeURIComponent(genre.toLowerCase())}`,
        name: `${genre} Radio`,
        subtitle: `Continuous spatial streaming featuring ${tracks.length} master track${tracks.length > 1 ? 's' : ''} from R2`,
        artwork: firstTrack.artwork,
        tracks,
        currentTrack: firstTrack,
        listeners: `${120 + idx * 85}`,
      });
    }

    return stations;
  }, [catalogTracks]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-28 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 min-w-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
              Radio
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] sm:text-[11px] font-mono">
              <Cloud className="w-3 h-3" />
              <span>R2 Stations</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#989AA3] mt-0.5">
            Continuous genre radio stations powered exclusively by your Cloudflare R2 catalog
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

      {/* Radio Stations Grid or Empty State */}
      {radioStations.length === 0 ? (
        <div className="p-10 sm:p-14 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-3">
          <Music2 className="w-10 h-10 text-white/20 mx-auto" />
          <h3 className="text-base font-semibold text-white">Your music library is waiting for its first song.</h3>
          <p className="text-xs text-[#989AA3] max-w-md mx-auto leading-relaxed">
            Upload tracks to Cloudflare R2 bucket "waven" to automatically generate and broadcast continuous live radio stations.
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {radioStations.map((station) => {
            const isStationActive = currentTrack && station.tracks.some((t) => t.id === currentTrack.id);

            return (
              <div
                key={station.id}
                onClick={() => {
                  if (isStationActive) {
                    togglePlayPause();
                  } else {
                    playTrack(station.currentTrack, station.tracks);
                  }
                }}
                className={`group relative p-4 sm:p-6 rounded-[20px] sm:rounded-[24px] border transition-all duration-200 cursor-pointer backdrop-blur-2xl overflow-hidden shadow-glass-sm active:scale-[0.99] select-none ${
                  isStationActive
                    ? 'bg-white/[0.08] border-white/25 shadow-lg'
                    : 'bg-white/[0.035] hover:bg-white/[0.07] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="relative z-10 flex items-start gap-3.5 sm:gap-5 min-w-0">
                  {/* Station Artwork */}
                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden flex-shrink-0 ring-1 ring-white/15 shadow-md">
                    <img
                      src={station.artwork}
                      alt={station.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Play Overlay */}
                    <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                      isStationActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}>
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#08090C] flex items-center justify-center shadow-lg">
                        {isStationActive && isPlaying ? (
                          <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                        Live R2 Stream
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#F5F5F7] group-hover:text-white transition-colors truncate">
                      {station.name}
                    </h3>

                    <p className="text-xs text-[#989AA3] mt-1 line-clamp-2">
                      {station.subtitle}
                    </p>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.06] text-xs font-mono text-[#989AA3]">
                      <span className="flex items-center gap-1.5 text-[11px]">
                        <Users className="w-3.5 h-3.5 text-white/60" />
                        {station.listeners} listeners
                      </span>
                      <span className="text-[11px] text-white font-medium">
                        Tune In ➔
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
