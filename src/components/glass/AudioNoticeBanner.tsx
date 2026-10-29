import React from 'react';
import { AlertCircle, X, Cloud } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const AudioNoticeBanner: React.FC = () => {
  const { catalogError, clearCatalogError } = useAudio();

  if (!catalogError) return null;

  return (
    <aside 
      aria-label="Cloudflare R2 Audio Notice"
      className="fixed top-14 sm:top-20 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] animate-in fade-in slide-in-from-top-4 duration-300"
    >
      <div className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#14161f]/95 border border-cyan-500/30 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] text-xs text-[#F5F5F7]">
        <div className="flex items-start gap-2.5">
          <div className="p-1 rounded-lg flex-shrink-0 mt-0.5 bg-cyan-500/20 text-cyan-300">
            <Cloud className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-white/95">
              Cloudflare R2 Music Notice
            </p>
            <p className="text-[#989AA3] mt-0.5 leading-relaxed">{catalogError}</p>
          </div>
        </div>

        <button
          onClick={clearCatalogError}
          className="p-1 rounded-lg text-[#989AA3] hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          title="Dismiss notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
