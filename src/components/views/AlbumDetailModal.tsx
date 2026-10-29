import React from 'react';
import { X, Play, Shuffle, Sparkles, Heart, Clock, Disc } from 'lucide-react';
import { Album } from '../../types/music';
import { useAudio } from '../../context/AudioContext';
import { AlbumArtwork } from '../glass/AlbumArtwork';

interface AlbumDetailModalProps {
  album: Album | null;
  onClose: () => void;
}

export const AlbumDetailModal: React.FC<AlbumDetailModalProps> = ({ album, onClose }) => {
  const { playTrack, currentTrack, isPlaying, toggleFavorite, isFavorite, openInSpotify } = useAudio();

  if (!album) return null;

  const handlePlayAll = () => {
    if (album.tracks.length > 0) {
      playTrack(album.tracks[0], album.tracks);
    }
  };

  const handleShuffleAll = () => {
    if (album.tracks.length > 0) {
      const shuffled = [...album.tracks].sort(() => Math.random() - 0.5);
      playTrack(shuffled[0], shuffled);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xl animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[36px] bg-[#10121a]/95 border border-white/20 shadow-[0_32px_80px_rgba(0,0,0,0.8),inset_0_1px_1.5px_rgba(255,255,255,0.3)] backdrop-blur-3xl p-6 sm:p-8 text-[#F5F5F7]"
      >
        {/* Top ambient color reflection */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none opacity-25 filter blur-3xl"
          style={{ backgroundColor: album.accentColor }}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#989AA3] hover:text-[#F5F5F7] transition-colors z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Album Header Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 pb-8 border-b border-white/10">
          <div className="flex-shrink-0">
            <AlbumArtwork
              src={album.artwork}
              alt={album.title}
              size="lg"
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl shadow-2xl"
              spatialAudio={album.spatialAudio}
              accentColor={album.accentColor}
            />
          </div>

          <div className="flex-1 text-center sm:text-left space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.08] text-[10px] font-mono uppercase tracking-wider text-white/80 border border-white/10">
              <Disc className="w-3 h-3" />
              <span>Full Master Album</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-['Outfit']">
              {album.title}
            </h2>

            <p className="text-sm font-medium text-white">
              {album.artist} • <span className="text-[#989AA3]">{album.releaseYear}</span>
            </p>

            <p className="text-xs text-[#989AA3] leading-relaxed max-w-lg">
              {album.description}
            </p>

            {/* Actions: Play All & Shuffle & Spotify */}
            <div className="flex items-center justify-center sm:justify-start gap-3 pt-3 flex-wrap">
              <button
                onClick={handlePlayAll}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[#08090C] text-xs font-semibold hover:bg-[#F5F5F7] active:scale-95 transition-all shadow-md"
              >
                <Play className="w-4 h-4 fill-current ml-0.5" />
                <span>Play Album</span>
              </button>

              <button
                onClick={handleShuffleAll}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#F5F5F7] border border-white/15 text-xs font-semibold backdrop-blur-md active:scale-95 transition-all"
              >
                <Shuffle className="w-3.5 h-3.5 text-white" />
                <span>Shuffle</span>
              </button>

              {(album.source === 'spotify' || album.spotifyUrl) && (
                <button
                  onClick={() => openInSpotify(album.spotifyUrl || album.spotifyUri)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1DB954]/20 hover:bg-[#1ed760]/30 text-[#1DB954] border border-[#1DB954]/40 text-xs font-semibold backdrop-blur-md active:scale-95 transition-all"
                  title="Open album in Spotify"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
                  </svg>
                  <span>Play on Spotify</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Curator Note Banner */}
        {album.curatorNote && (
          <div className="my-5 p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                Editorial Note
              </span>
            </div>
            <p className="text-xs text-[#989AA3] leading-relaxed">
              {album.curatorNote}
            </p>
          </div>
        )}

        {/* Album Tracklist */}
        <div className="space-y-1.5 mt-6">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#989AA3] mb-3 px-2">
            Tracks ({album.tracks.length})
          </h4>

          {album.tracks.map((track, idx) => {
            const isCurrent = currentTrack?.id === track.id;
            const favorite = isFavorite(track.id);

            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, album.tracks)}
                className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${
                  isCurrent
                    ? 'bg-white/[0.1] border border-white/20'
                    : 'hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-3">
                  <span className="text-xs font-mono text-[#989AA3] w-5 text-center">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h5
                      className={`text-sm font-medium truncate ${
                        isCurrent ? 'text-white font-semibold' : 'text-[#F5F5F7]'
                      }`}
                    >
                      {track.title}
                    </h5>
                    <p className="text-xs text-[#989AA3] truncate">{track.artist}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => toggleFavorite(track.id)}
                    className={`p-1.5 rounded-full ${
                      favorite ? 'text-[#ff5c8a]' : 'text-[#989AA3] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${favorite ? 'fill-current' : ''}`} />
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
  );
};
