import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const AudioNoticeBanner: React.FC = () => {
  const { catalogError, clearCatalogError } = useAudio();

  if (!catalogError) return null;

  return (
    <aside 
      aria-label="Audio Notice"
      className="fixed top-14 md:top-18 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] animate-in fade-in slide-in-from-top-2 duration-150"
    >
      <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--color-surface)] border border-black/10 dark:border-white/10 shadow-lg text-xs text-[var(--color-text-primary)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertCircle className="w-4 h-4 text-[var(--color-accent)] flex-shrink-0" />
          <p className="truncate text-xs text-[var(--color-text-secondary)]">{catalogError}</p>
        </div>

        <button
          onClick={clearCatalogError}
          className="p-1 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors flex-shrink-0"
          title="Dismiss notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
