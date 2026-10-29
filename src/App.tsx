import React, { useState } from 'react';
import { AudioProvider, useAudio } from './context/AudioContext';
import { AmbientArtworkBackground } from './components/glass/AmbientArtworkBackground';
import { GlassNavigation, NavTab } from './components/glass/GlassNavigation';
import { FloatingPlayer } from './components/glass/FloatingPlayer';
import { MiniPlayer } from './components/glass/MiniPlayer';
import { DiscoverView } from './components/views/DiscoverView';
import { BrowseView } from './components/views/BrowseView';
import { RadioView } from './components/views/RadioView';
import { LibraryView } from './components/views/LibraryView';
import { SearchView } from './components/views/SearchView';
import { AlbumDetailModal } from './components/views/AlbumDetailModal';
import { QueueModal } from './components/views/QueueModal';
import { ProfileModal } from './components/views/ProfileModal';
import { AdminTrackManagerModal } from './components/admin/AdminTrackManagerModal';
import { AudioNoticeBanner } from './components/glass/AudioNoticeBanner';
import { Album } from './types/music';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const { playTrack, showAdminModal, setShowAdminModal } = useAudio();

  return (
    <div className="relative min-h-screen bg-[#08090C] text-[#F5F5F7] overflow-x-hidden selection:bg-white/20 selection:text-white w-full">
      {/* Dynamic Ambient Background Illumination */}
      <AmbientArtworkBackground />

      {/* Floating Glass Navigation (Desktop Pill & Mobile Top/Bottom Bars) */}
      <GlassNavigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenProfile={() => setShowProfile(true)}
      />

      {/* Audio Notice Banner */}
      <AudioNoticeBanner />

      {/* Main Content Area 
          - Mobile: Spaced safely below top header and above mini-player + bottom nav
          - Desktop (xl screens): Right-padded so content smoothly flows alongside FloatingPlayer
      */}
      <main 
        className="relative z-10 max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 md:pt-28 xl:pr-[370px] pb-40 md:pb-28 transition-all duration-300 min-w-0"
        style={{
          paddingBottom: 'calc(136px + max(env(safe-area-inset-bottom, 0px), 8px))',
        }}
      >
        {activeTab === 'discover' && (
          <DiscoverView
            onSelectAlbum={(alb) => setSelectedAlbum(alb)}
            onSelectTrack={(trk) => playTrack(trk)}
          />
        )}

        {activeTab === 'browse' && (
          <BrowseView onSelectAlbum={(alb) => setSelectedAlbum(alb)} />
        )}

        {activeTab === 'radio' && <RadioView />}

        {activeTab === 'library' && (
          <LibraryView initialTab="playlists" />
        )}

        {activeTab === 'favorites' && (
          <LibraryView initialTab="favorites" />
        )}

        {activeTab === 'search' && (
          <SearchView onSelectAlbum={(alb) => setSelectedAlbum(alb)} />
        )}
      </main>

      {/* Desktop Floating Player (Fixed right panel on >= xl screens) */}
      <FloatingPlayer />

      {/* Mobile Mini-Player & Full-Screen Expansion (screens < md) */}
      <MiniPlayer />

      {/* Modals & Overlays */}
      <AlbumDetailModal
        album={selectedAlbum}
        onClose={() => setSelectedAlbum(null)}
      />

      <QueueModal />

      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />

      <AdminTrackManagerModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AudioProvider>
      <AppContent />
    </AudioProvider>
  );
}
