import React from 'react';
import { useAudio } from '../../context/AudioContext';

export const AmbientArtworkBackground: React.FC = () => {
  const { currentTrack } = useAudio();
  const color = currentTrack?.accentColor || '#3a4d6b';

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Calm single-color ambient reflection */}
      <div
        className="ambient-glow w-[800px] h-[600px] -top-40 right-10"
        style={{
          backgroundColor: color,
          opacity: 0.08,
          filter: 'blur(160px)',
        }}
      />

      <div
        className="ambient-glow w-[600px] h-[500px] bottom-0 -left-20"
        style={{
          backgroundColor: color,
          opacity: 0.05,
          filter: 'blur(180px)',
        }}
      />

      {/* Subtle Apple grain texture */}
      <div 
        className="absolute inset-0 opacity-[0.02] mix-blend-screen pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />
    </div>
  );
};
