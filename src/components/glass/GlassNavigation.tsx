import React from 'react';
import { 
  Compass, 
  Layers, 
  Radio, 
  Library, 
  Search 
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export type NavTab = 'discover' | 'browse' | 'radio' | 'library' | 'search';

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
  const { user, isPlaying, setShowAdminModal } = useAudio();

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

        {/* Admin R2 Manager Shortcut */}
        <button
          onClick={() => setShowAdminModal(true)}
          title="Open Cloudflare R2 Music Manager"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition-all hover:scale-105 active:scale-95"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span>R2 Admin</span>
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
