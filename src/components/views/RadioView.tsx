import React from 'react';
import { Play, Pause, Users } from 'lucide-react';
import { RADIO_STATIONS } from '../../data/mockMusic';
import { useAudio } from '../../context/AudioContext';

export const RadioView: React.FC = () => {
  const { playTrack, currentTrack, isPlaying, togglePlayPause } = useAudio();

  return (
    <div className="space-y-8 pb-28 pt-2">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
          Radio
        </h1>
        <p className="text-sm text-[#989AA3] mt-1">
          Live streaming stations broadcast around the clock
        </p>
      </div>

      {/* Radio Stations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {RADIO_STATIONS.map((station) => {
          const isStationActive = currentTrack?.id === station.currentTrack.id;

          return (
            <div
              key={station.id}
              onClick={() => {
                if (isStationActive) {
                  togglePlayPause();
                } else {
                  playTrack(station.currentTrack);
                }
              }}
              className={`group relative p-6 rounded-[24px] border transition-all duration-200 cursor-pointer backdrop-blur-2xl overflow-hidden shadow-glass-sm ${
                isStationActive
                  ? 'bg-white/[0.08] border-white/25 shadow-lg'
                  : 'bg-white/[0.035] hover:bg-white/[0.07] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="relative z-10 flex items-start gap-5">
                {/* Station Artwork */}
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden flex-shrink-0 ring-1 ring-white/15">
                  <img
                    src={station.artwork}
                    alt={station.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Play Overlay */}
                  <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                    isStationActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}>
                    <div className="w-10 h-10 rounded-full bg-white text-[#08090C] flex items-center justify-center shadow-lg">
                      {isStationActive && isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                      Live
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
                      {station.listeners}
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
    </div>
  );
};
