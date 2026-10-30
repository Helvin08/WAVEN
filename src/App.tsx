import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AudioProvider, useAudio } from './context/AudioContext';
import { GlassNavigation, NavTab } from './components/glass/GlassNavigation';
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
    <div className="relative min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] transition-colors duration-200 overflow-x-hidden selection:bg-[var(--color-accent)] selection:text-white w-full">
      {/* Navigation (Top bar on Desktop & Mobile, Bottom Tab Bar on Mobile) */}
      <GlassNavigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenProfile={() => setShowProfile(true)}
      />

      {/* Subtle Audio Notice Banner if any */}
      <AudioNoticeBanner />

      {/* Main Content Area
          Apple Music clean layout: max-w-5xl, breathable margins, generous whitespace
      */}
      <main 
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 md:pt-20 min-w-0"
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

      {/* Persistent Apple Music Player (Mobile floating mini-player + Desktop bottom bar) */}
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
    <ThemeProvider>
      <AudioProvider>
        <AppContent />
      </AudioProvider>
    </ThemeProvider>
  );
}
