import React from 'react';
import { 
  Compass, 
  Layers, 
  Radio, 
  Library, 
  Search, 
  Heart, 
  User as UserIcon, 
  Cloud,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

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

  // Desktop navigation items (Discover, Browse, Radio, Library, Search)
  const desktopNavItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
    { id: 'browse', label: 'Browse', icon: <Layers className="w-4 h-4" /> },
    { id: 'radio', label: 'Radio', icon: <Radio className="w-4 h-4" /> },
    { id: 'library', label: 'Library', icon: <Library className="w-4 h-4" /> },
    { id: 'search', label: 'Search', icon: <Search className="w-4 h-4" /> },
  ];

  // Mobile bottom navigation items (Home, Search, Library, Favorites, Profile)
  const mobileNavItems: { 
    id: NavTab | 'profile'; 
    label: string; 
    icon: React.ReactNode;
    isProfile?: boolean;
  }[] = [
    { id: 'discover', label: 'Home', icon: <Compass className="w-5 h-5" /> },
    { id: 'search', label: 'Search', icon: <Search className="w-5 h-5" /> },
    { id: 'library', label: 'Library', icon: <Library className="w-5 h-5" /> },
    { id: 'favorites', label: 'Favorites', icon: <Heart className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-5 h-5" />, isProfile: true },
  ];

  return (
    <>
      {/* =========================================================================
          1. Mobile Top Brand Header (screens < md)
          Gives quick access to brand, R2 Admin modal, and user status
          ========================================================================= */}
      <header 
        className="fixed top-0 left-0 right-0 z-40 md:hidden flex items-center justify-between px-3.5 pt-[max(env(safe-area-inset-top,0px),10px)] pb-2.5 bg-[#08090C]/85 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all"
        style={{ WebkitBackdropFilter: 'blur(20px)' }}
      >
        {/* WAVEN Minimalist Logo */}
        <button
          onClick={() => {
            onTabChange('discover');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 select-none group focus:outline-none"
          aria-label="WAVEN Home"
        >
          <div className="relative w-7 h-7 rounded-full bg-white/[0.08] border border-white/20 flex items-center justify-center shadow-inner">
            <svg 
              viewBox="0 0 24 24" 
              className="w-3.5 h-3.5 text-white group-hover:scale-110 transition-transform duration-200" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M2 12h2l3-6 4 12 4-8 3 4h4" />
            </svg>
            {isPlaying && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-ping opacity-75" />
            )}
          </div>
          <span className="font-bold text-sm tracking-widest text-[#F5F5F7] uppercase font-['Outfit']">
            WAVEN
          </span>
        </button>

        {/* Top Right Mobile Controls: R2 Admin + Profile Avatar */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAdminModal(true)}
            aria-label="Cloudflare R2 Music Manager"
            title="Open Cloudflare R2 Music Manager"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-500/15 active:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold transition-all"
          >
            {isAdmin ? (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ) : (
              <Lock className="w-3 h-3 text-cyan-300" />
            )}
            <span className="hidden xs:inline">R2</span> {isAdmin ? 'Admin' : 'Login'}
          </button>

          <button
            onClick={onOpenProfile}
            aria-label="User Profile"
            className="p-0.5 rounded-full ring-1 ring-white/25 active:scale-95 transition-transform"
          >
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-7 h-7 rounded-full object-cover"
            />
          </button>
        </div>
      </header>


      {/* =========================================================================
          2. Desktop & Tablet Floating Pill Navigation (screens >= md)
          Fluidly adapts between 768px tablet and desktop
          ========================================================================= */}
      <header 
        className="fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-50 hidden md:flex items-center gap-1.5 lg:gap-2 px-2.5 lg:px-3 py-1.5 lg:py-2 rounded-full bg-[#121318]/75 backdrop-blur-2xl border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.25)] transition-all max-w-[96vw]"
        style={{ WebkitBackdropFilter: 'blur(28px)' }}
      >
        {/* WAVEN Minimalist Wave Logo */}
        <button 
          onClick={() => {
            onTabChange('discover');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 px-2.5 lg:px-3 py-1 cursor-pointer group select-none focus:outline-none"
          aria-label="WAVEN Home"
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
          <span className="font-semibold text-sm tracking-widest text-[#F5F5F7] uppercase font-['Outfit'] hidden sm:inline">
            WAVEN
          </span>
        </button>

        {/* Divider */}
        <div className="w-[1px] h-4 lg:h-5 bg-white/15 mx-0.5 lg:mx-1" />

        {/* Navigation Items */}
        <nav className="flex items-center gap-0.5 lg:gap-1" aria-label="Main Navigation">
          {desktopNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex items-center gap-1.5 lg:gap-2 px-3 lg:px-4 py-1.5 lg:py-2 rounded-full text-xs font-medium transition-all duration-200 select-none ${
                  isActive
                    ? 'text-[#F5F5F7] shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]'
                    : 'text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.06]'
                }`}
                aria-current={isActive ? 'page' : undefined}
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
        <div className="w-[1px] h-4 lg:h-5 bg-white/15 mx-0.5 lg:mx-1" />

        {/* Admin R2 Manager Shortcut */}
        <button
          onClick={() => setShowAdminModal(true)}
          title="Open Cloudflare R2 Music Manager"
          className="flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition-all hover:scale-105 active:scale-95"
        >
          {isAdmin ? (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-cyan-300" />
          )}
          <span className="hidden xl:inline">Cloudflare</span>
          <span>{isAdmin ? 'R2 Admin' : 'Admin Login'}</span>
        </button>

        {/* User Avatar & Profile */}
        <button
          onClick={onOpenProfile}
          className="flex items-center gap-2 pl-1 lg:pl-1.5 pr-2 lg:pr-2.5 py-1 rounded-full hover:bg-white/[0.08] transition-colors border border-transparent hover:border-white/10 focus:outline-none"
          title={`Profile: ${user.displayName}`}
        >
          <img
            src={user.photoURL}
            alt={user.displayName}
            className="w-6 h-6 lg:w-7 lg:h-7 rounded-full object-cover ring-1 ring-white/30"
          />
          <span className="text-xs text-[#989AA3] max-w-[80px] lg:max-w-[100px] truncate hidden xl:inline">
            {user.displayName.split(' ')[0]}
          </span>
        </button>
      </header>


      {/* =========================================================================
          3. Mobile Floating Bottom Navigation Bar (screens < md)
          Premium Apple Liquid Glass surface with Home, Search, Library, Favorites, Profile
          Safe-area insets, touch-friendly min-h 48px, active glow indicator
          ========================================================================= */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden flex items-center justify-around px-1.5 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),8px)] bg-[#0c0e14]/90 backdrop-blur-2xl border-t border-white/[0.12] shadow-[0_-12px_40px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.15)] select-none"
        style={{ WebkitBackdropFilter: 'blur(24px)' }}
        aria-label="Mobile Navigation"
      >
        {mobileNavItems.map((item) => {
          if (item.isProfile) {
            return (
              <button
                key="profile"
                onClick={onOpenProfile}
                className="flex-1 flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-2xl text-[#989AA3] active:scale-95 transition-all group focus:outline-none"
                aria-label="Open User Profile"
              >
                <div className="relative p-1 rounded-full transition-transform group-active:scale-90">
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-5 h-5 rounded-full object-cover ring-1 ring-white/30"
                  />
                </div>
                <span className="text-[10px] font-medium tracking-tight text-[#989AA3] mt-0.5 truncate max-w-[56px]">
                  Profile
                </span>
              </button>
            );
          }

          const isActive = 
            item.id === 'favorites' 
              ? activeTab === 'favorites' 
              : activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id as NavTab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex-1 flex flex-col items-center justify-center min-h-[48px] py-1 px-1 rounded-2xl transition-all duration-200 active:scale-95 group focus:outline-none ${
                isActive ? 'text-white' : 'text-[#989AA3] hover:text-[#d0d2dc]'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Icon Container with Liquid Glass Active Pill */}
              <div 
                className={`relative px-3 py-1 rounded-full transition-all duration-200 ${
                  isActive 
                    ? 'bg-white/[0.16] border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_2px_8px_rgba(255,255,255,0.1)] text-white scale-105' 
                    : 'text-[#989AA3] group-hover:text-white'
                }`}
              >
                {item.icon}
                {isActive && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white shadow-sm" />
                )}
              </div>

              {/* Label */}
              <span className={`text-[10px] tracking-tight mt-0.5 transition-colors ${
                isActive ? 'font-semibold text-white' : 'font-medium text-[#989AA3]'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
