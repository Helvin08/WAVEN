import React from 'react';
import { 
  Compass, 
  Layers, 
  Radio, 
  Library, 
  Search, 
  Sparkles,
  User as UserIcon,
  AudioWaveform
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export type NavTab = 'discover' | 'browse' | 'radio' | 'library' | 'search';

interface GlassNavigationProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenProfile: () => void;
  onOpenSpotify: () => void;
}

export const GlassNavigation: React.FC<GlassNavigationProps> = ({
  activeTab,
  onTabChange,
  onOpenProfile,
  onOpenSpotify,
}) => {
  const { user, isPlaying, isSpotifyConnected } = useAudio();

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
    { id: 'browse', label: 'Browse', icon: <Layers className="w-4 h-4" /> },
    { id: 'radio', label: 'Radio', icon: <Radio className="w-4 h-4" /> },
    { id: 'library', label: 'Library', icon: <Library className="w-4 h-4" /> },
    { id: 'search', label: 'Search', icon: <Search className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Desktop Floating Pill Navigation */}
      <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 hidden md:flex items-center gap-2 px-3 py-2 rounded-full bg-[#121318]/70 backdrop-blur-2xl border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.25)] transition-all duration-300">
        {/* WAVEN Minimalist Wave Logo */}
        <div 
          onClick={() => onTabChange('discover')}
          className="flex items-center gap-2.5 px-3 py-1 cursor-pointer group select-none"
        >
          <div className="relative w-7 h-7 rounded-full bg-white/[0.08] border border-white/20 flex items-center justify-center">
            <svg 
              viewBox="0 0 24 24" 
              className="w-4 h-4 text-white group-hover:scale-110 transition-transform duration-300" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M2 12h2l3-6 4 12 4-8 3 4h4" />
            </svg>
            {isPlaying && (
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            )}
          </div>
          <span className="font-semibold text-sm tracking-widest text-[#F5F5F7] uppercase font-['Outfit']">
            WAVEN
          </span>
        </div>

        {/* Divider */}
        <div className="w-[1px] h-5 bg-white/15 mx-1" />

        {/* Navigation Items */}
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 select-none ${
                  isActive
                    ? 'text-[#F5F5F7] shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]'
                    : 'text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.06]'
                }`}
              >
                {/* Active Pill Background */}
                {isActive && (
                  <span className="absolute inset-0 rounded-full bg-white/[0.14] border border-white/20 -z-10" />
                )}
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="w-[1px] h-5 bg-white/15 mx-1" />

        {/* Spotify Connection Trigger */}
        <button
          onClick={onOpenSpotify}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            isSpotifyConnected
              ? 'bg-[#1DB954]/15 hover:bg-[#1DB954]/25 text-[#1DB954] border border-[#1DB954]/30'
              : 'hover:bg-white/[0.08] text-[#989AA3] hover:text-white border border-transparent'
          }`}
          title={isSpotifyConnected ? 'Spotify Connected - Manage Integration' : 'Connect Spotify'}
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
          </svg>
          <span className="hidden lg:inline text-[11px]">
            {isSpotifyConnected ? 'Spotify' : 'Connect'}
          </span>
          {isSpotifyConnected && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-pulse" />
          )}
        </button>

        {/* User Avatar & Profile */}
        <button
          onClick={onOpenProfile}
          className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-white/[0.08] transition-colors border border-transparent hover:border-white/10"
        >
          <img
            src={user.photoURL}
            alt={user.displayName}
            className="w-7 h-7 rounded-full object-cover ring-1 ring-white/30"
          />
          <span className="text-xs text-[#989AA3] max-w-[90px] truncate hidden lg:inline">
            {user.displayName.split(' ')[0]}
          </span>
        </button>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden flex items-center justify-around px-3 py-2.5 bg-[#0e1015]/85 backdrop-blur-2xl border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.6)]">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
                isActive ? 'text-white' : 'text-[#989AA3]'
              }`}
            >
              <div className={`p-1 rounded-full ${isActive ? 'bg-white/15' : ''}`}>
                {item.icon}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
        {/* Mobile Profile Trigger */}
        <button
          onClick={onOpenProfile}
          className="flex flex-col items-center gap-1 py-1 px-3 text-[#989AA3]"
        >
          <img
            src={user.photoURL}
            alt="Profile"
            className="w-5 h-5 rounded-full object-cover ring-1 ring-white/20 mt-0.5"
          />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </nav>
    </>
  );
};
