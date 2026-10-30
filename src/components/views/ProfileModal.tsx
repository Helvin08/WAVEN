import React, { useState } from 'react';
import { 
  X, 
  LogOut, 
  Settings,
  Sun,
  Moon,
  Laptop
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { useTheme } from '../../context/ThemeContext';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { 
    user, 
    loginUser, 
    logout, 
    catalogTracks, 
    setShowAdminModal,
    isAdmin 
  } = useAudio();

  const { theme, setTheme } = useTheme();

  const [lossless, setLossless] = useState(true);
  const [listenerName, setListenerName] = useState(user.displayName);
  const [isEditing, setIsEditing] = useState(false);

  if (!isOpen) return null;

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (listenerName.trim()) {
      await loginUser(listenerName.trim());
      setIsEditing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xl p-6 text-[var(--color-text-primary)]">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-4 right-4 p-1.5 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] bg-black/5 dark:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* User Account Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <img
            src={user.photoURL}
            alt={user.displayName}
            className="w-14 h-14 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/10"
          />

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <form onSubmit={handleUpdateName} className="flex items-center gap-2">
                <input
                  type="text"
                  value={listenerName}
                  onChange={(e) => setListenerName(e.target.value)}
                  className="px-2 py-1 text-sm bg-black/5 dark:bg-white/10 rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 text-xs bg-[var(--color-text-primary)] text-[var(--color-bg)] font-semibold rounded-lg"
                >
                  Save
                </button>
              </form>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-[var(--color-text-primary)] truncate">
                    {user.displayName}
                  </h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs text-[var(--color-accent)] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p className="text-xs text-[var(--color-text-secondary)] truncate">{user.email}</p>
              </div>
            )}
          </div>
        </div>

        {/* Apple Grouped Settings */}
        <div className="space-y-4">
          {/* Appearance Preference */}
          <div>
            <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-2">
              Appearance
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-black/5 dark:bg-white/5 p-1 rounded-xl">
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  theme === 'dark'
                    ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>

              <button
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  theme === 'light'
                    ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>

              <button
                onClick={() => setTheme('system')}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  theme === 'system'
                    ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>Auto</span>
              </button>
            </div>
          </div>

          {/* Audio Quality Toggle */}
          <div className="flex items-center justify-between py-2 border-t border-black/5 dark:border-white/5">
            <div>
              <span className="text-xs font-medium text-[var(--color-text-primary)] block">Lossless Audio</span>
              <span className="text-[11px] text-[var(--color-text-secondary)]">24-bit / 192 kHz ALAC</span>
            </div>
            <button
              onClick={() => setLossless(!lossless)}
              className={`w-10 h-6 rounded-full transition-colors relative ${
                lossless ? 'bg-[var(--color-accent)]' : 'bg-black/20 dark:bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                  lossless ? 'left-5' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Music Manager Shortcut */}
          <div className="pt-2 border-t border-black/5 dark:border-white/5">
            <button
              onClick={() => {
                onClose();
                setShowAdminModal(true);
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-medium text-[var(--color-text-primary)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[var(--color-accent)]" />
                <span>Music Catalog Manager ({catalogTracks.length} songs)</span>
              </div>
              <span className="text-[11px] text-[var(--color-accent)]">
                {isAdmin ? 'Admin' : 'Upload'}
              </span>
            </button>
          </div>

          {/* Sign Out */}
          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-end">
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="flex items-center gap-1.5 text-xs text-[#ff3b30] hover:opacity-80 transition-opacity"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
