import React from 'react';
import { 
  Compass, 
  Layers, 
  Radio, 
  Library, 
  Search, 
  User as UserIcon, 
  Lock,
  Sun,
  Moon
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { useTheme } from '../../context/ThemeContext';

export type NavTab = 'discover' | 'browse' | 'radio' | 'library' | 'search' | 'favorites';

interface GlassNavigationProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenProfile: () => void;
}

export const GlassNavigation: React.FC<GlassNavigationProps> = ({
  activeTab,
  onTabChange,
  onOpenProfile,
}) => {
  const { user, isPlaying, setShowAdminModal, isAdmin } = useAudio();
  const { theme, resolvedTheme, toggleTheme } = useTheme();

  // Navigation Items
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'discover', label: 'Listen Now', icon: <Compass className="w-[18px] h-[18px]" /> },
    { id: 'browse', label: 'Browse', icon: <Layers className="w-[18px] h-[18px]" /> },
    { id: 'radio', label: 'Radio', icon: <Radio className="w-[18px] h-[18px]" /> },
    { id: 'library', label: 'Library', icon: <Library className="w-[18px] h-[18px]" /> },
    { id: 'search', label: 'Search', icon: <Search className="w-[18px] h-[18px]" /> },
  ];

  return (
    <>
      {/* =========================================================================
          1. Mobile Compact Header (< md)
          Apple Music style top bar with WAVEN logo, Search shortcut, Theme & Profile
          ========================================================================= */}
      <header 
        className="fixed top-0 left-0 right-0 z-40 md:hidden flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top,0px),8px)] pb-2.5 bg-black/85 dark:bg-black/90 light:bg-white/90 backdrop-blur-xl border-b border-black/5 dark:border-white/5 select-none transition-colors"
        style={{ WebkitBackdropFilter: 'blur(20px)' }}
      >
        {/* WAVEN Minimalist Logo */}
        <button
          onClick={() => {
            onTabChange('discover');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 focus:outline-none"
          aria-label="WAVEN Home"
        >
          <div className="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center">
            <svg 
              viewBox="0 0 24 24" 
              className="w-3.5 h-3.5 text-[var(--color-text-primary)]" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M2 12h2l3-6 4 12 4-8 3 4h4" />
            </svg>
          </div>
          <span className="font-semibold text-sm tracking-wider text-[var(--color-text-primary)]">
            WAVEN
          </span>
        </button>

        {/* Top Right Mobile Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Search Shortcut */}
          <button
            onClick={() => onTabChange('search')}
            aria-label="Search"
            className={`p-1.5 rounded-full transition-colors ${
              activeTab === 'search'
                ? 'text-[var(--color-accent)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="p-1.5 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-4 h-4 text-neutral-400" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600" />
            )}
          </button>

          {/* Admin / Login */}
          <button
            onClick={() => setShowAdminModal(true)}
            aria-label="Cloudflare R2 Music Manager"
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
              isAdmin
                ? 'border-[var(--color-accent)] text-[var(--color-accent)] bg-[var(--color-accent)]/10'
                : 'border-black/10 dark:border-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Lock className="w-3 h-3" />
            <span>{isAdmin ? 'Admin' : 'Upload'}</span>
          </button>

          {/* Profile Avatar */}
          <button
            onClick={onOpenProfile}
            aria-label="User Profile"
            className="rounded-full ring-1 ring-black/10 dark:ring-white/10 overflow-hidden active:scale-95 transition-transform"
          >
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-6 h-6 rounded-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* =========================================================================
          2. Desktop & Tablet Clean Header (>= md)
          Apple Music style clean top navigation bar
          ========================================================================= */}
      <header 
        className="fixed top-0 left-0 right-0 z-40 hidden md:flex items-center justify-between px-6 lg:px-10 h-14 bg-black/85 dark:bg-black/90 light:bg-white/90 backdrop-blur-xl border-b border-black/5 dark:border-white/5 select-none transition-colors"
        style={{ WebkitBackdropFilter: 'blur(20px)' }}
      >
        {/* Left: Brand */}
        <button 
          onClick={() => {
            onTabChange('discover');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 focus:outline-none"
          aria-label="WAVEN Home"
        >
          <div className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center">
            <svg 
              viewBox="0 0 24 24" 
              className="w-4 h-4 text-[var(--color-text-primary)]" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M2 12h2l3-6 4 12 4-8 3 4h4" />
            </svg>
          </div>
          <span className="font-semibold text-sm tracking-widest text-[var(--color-text-primary)]">
            WAVEN
          </span>
        </button>

        {/* Center: Apple Segmented Navigation */}
        <nav className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-full border border-black/5 dark:border-white/5" aria-label="Main Navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium transition-all duration-150 select-none ${
                  isActive
                    ? 'bg-white text-black dark:bg-[#2C2C2E] dark:text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Theme Toggle, Admin Button, Profile */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
            className="p-1.5 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-4 h-4 text-neutral-400" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600" />
            )}
          </button>

          <button
            onClick={() => setShowAdminModal(true)}
            aria-label="Cloudflare R2 Music Manager"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              isAdmin
                ? 'border-[var(--color-accent)] text-[var(--color-accent)] bg-[var(--color-accent)]/10'
                : 'border-black/10 dark:border-white/10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Lock className="w-3 h-3" />
            <span>{isAdmin ? 'Admin' : 'Upload'}</span>
          </button>

          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 pl-1 pr-2 py-0.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus:outline-none"
            title={`Profile: ${user.displayName}`}
          >
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-6 h-6 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/10"
            />
            <span className="text-xs text-[var(--color-text-secondary)] max-w-[90px] truncate hidden lg:inline">
              {user.displayName.split(' ')[0]}
            </span>
          </button>
        </div>
      </header>

      {/* =========================================================================
          3. Mobile Floating Bottom Navigation Bar (< md)
          Apple Music style minimal tab bar with subtle glass
          ========================================================================= */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden flex items-center justify-around px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),6px)] bg-black/85 dark:bg-black/90 light:bg-white/90 backdrop-blur-xl border-t border-black/5 dark:border-white/5 select-none transition-colors"
        style={{ WebkitBackdropFilter: 'blur(20px)' }}
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex-1 flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors select-none ${
                isActive 
                  ? 'text-[var(--color-accent)]' 
                  : 'text-[var(--color-text-secondary)]'
              }`}
            >
              <span>{item.icon}</span>
              <span className={`text-[10px] mt-1 ${isActive ? 'font-medium' : 'font-normal'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
