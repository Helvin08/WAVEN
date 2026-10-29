import React, { useState, useEffect } from 'react';
import { X, Play, Shuffle, Heart, Cloud } from 'lucide-react';
import { Album, Track } from '../../types/music';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';

interface AlbumDetailModalProps {
  album: Album | null;
  onClose: () => void;
}

export const AlbumDetailModal: React.FC<AlbumDetailModalProps> = ({ album, onClose }) => {
  const { playTrack, currentTrack, toggleFavorite, isFavorite } = useAudio();
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    if (!album) {
      setTracks([]);
      return;
    }
    setTracks(album.tracks || []);
  }, [album]);

  if (!album) return null;

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  const handleShuffleAll = () => {
    if (tracks.length > 0) {
      const shuffled = [...tracks].sort(() => Math.random() - 0.5);
      playTrack(shuffled[0], shuffled);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 xs:p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[28px] sm:rounded-[36px] bg-[#10121a]/95 border border-white/20 shadow-[0_32px_80px_rgba(0,0,0,0.8),inset_0_1px_1.5px_rgba(255,255,255,0.3)] backdrop-blur-3xl p-4 xs:p-5 sm:p-8 text-[#F5F5F7]"
      >
        {/* Top ambient color reflection */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none opacity-25 filter blur-3xl"
          style={{ backgroundColor: album.accentColor || '#8ca9ff' }}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close album details"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#989AA3] hover:text-[#F5F5F7] transition-colors z-20 active:scale-90"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Album Header Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-8 pb-6 sm:pb-8 border-b border-white/10">
          <div className="flex-shrink-0 mt-2 sm:mt-0">
            <AlbumArtwork
              src={album.artwork}
              alt={album.title}
              size="lg"
              className="w-36 xs:w-44 sm:w-56 aspect-square rounded-2xl shadow-2xl"
              spatialAudio={album.spatialAudio}
            />
          </div>

          <div className="space-y-2.5 sm:space-y-3 text-center sm:text-left flex-1 min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 flex-wrap">
              {album.source === 'r2' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[9px] sm:text-[10px] font-mono font-semibold">
                  <Cloud className="w-3 h-3" />
                  R2 Master Album
                </span>
              )}
              <span className="text-[10px] uppercase tracking-wider text-[#989AA3] font-mono">
                {album.genre}
              </span>
              <span className="text-white/20">•</span>
              <span className="text-xs text-[#989AA3] font-mono">
                {album.releaseYear}
              </span>
            </div>

            <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-[#F5F5F7] font-['Outfit'] truncate">
              {album.title}
            </h2>

            <p className="text-xs sm:text-sm font-medium text-white/90">
              By {album.artist}
            </p>

            <p className="text-xs text-[#989AA3] leading-relaxed max-w-lg line-clamp-3 sm:line-clamp-none">
              {album.description}
            </p>

            {/* Actions: Play All & Shuffle */}
            <div className="flex items-center justify-center sm:justify-start gap-2.5 sm:gap-3 pt-2 sm:pt-3 flex-wrap">
              <button
                onClick={handlePlayAll}
                disabled={tracks.length === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                <span>Play All</span>
              </button>

              <button
                onClick={handleShuffleAll}
                disabled={tracks.length === 0}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold active:scale-95 transition-all disabled:opacity-50"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>
        </div>

        {/* Track List */}
        <div className="pt-6">
          <div className="flex items-center justify-between pb-3 text-[11px] font-mono uppercase tracking-wider text-[#989AA3] border-b border-white/5 px-2">
            <span># Title</span>
            <div className="flex items-center gap-6">
              <span>Duration</span>
            </div>
          </div>

          <div className="divide-y divide-white/5">
            {tracks.map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track, tracks)}
                  className={`group flex items-center justify-between py-3 px-2 rounded-xl cursor-pointer transition-all ${
                    isCurrent
                      ? 'bg-white/15 text-white'
                      : 'hover:bg-white/5 text-[#F5F5F7]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-center text-xs font-mono text-[#989AA3] group-hover:hidden">
                      {idx + 1}
                    </span>
                    <Play className="w-5 h-4 hidden group-hover:block fill-current text-white" />

                    <div className="min-w-0">
                      <p className={`text-xs sm:text-sm font-medium truncate ${isCurrent ? 'text-cyan-300 font-semibold' : ''}`}>
                        {track.title}
                      </p>
                      <p className="text-[11px] text-[#989AA3] truncate">
                        {track.artist}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(track.id);
                      }}
                      className="p-1 rounded-full text-[#989AA3] hover:text-[#ff5c8a] transition-colors"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFavorite(track.id)
                            ? 'fill-[#ff5c8a] text-[#ff5c8a]'
                            : ''
                        }`}
                      />
                    </button>
                    <span className="text-xs font-mono text-[#989AA3]">
                      {formatDuration(track.duration)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
