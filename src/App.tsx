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
import { SpotifyConnectModal } from './components/views/SpotifyConnectModal';
import { SpotifyBanner } from './components/glass/SpotifyBanner';
import { Album } from './types/music';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const [showSpotifyModal, setShowSpotifyModal] = useState<boolean>(false);
  const { playTrack } = useAudio();

  return (
    <div className="relative min-h-screen bg-[#08090C] text-[#F5F5F7] overflow-x-hidden selection:bg-white/20 selection:text-white">
      {/* Dynamic Ambient Background Illumination */}
      <AmbientArtworkBackground />

      {/* Floating Glass Navigation */}
      <GlassNavigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenProfile={() => setShowProfile(true)}
        onOpenSpotify={() => setShowSpotifyModal(true)}
      />

      {/* Spotify Status & Error Banner */}
      <SpotifyBanner />

      {/* Main Content Area */}
      {/* On desktop (xl screens), we provide right padding so content harmoniously flows alongside FloatingPlayer */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-28 xl:pr-[370px] transition-all duration-300">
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

        {activeTab === 'library' && <LibraryView />}

        {activeTab === 'search' && (
          <SearchView onSelectAlbum={(alb) => setSelectedAlbum(alb)} />
        )}
      </main>

      {/* Desktop Floating Player (Fixed right panel) */}
      <FloatingPlayer />

      {/* Mobile Mini-Player & Full-Screen Expansion */}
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
        onOpenSpotify={() => setShowSpotifyModal(true)}
      />

      <SpotifyConnectModal
        isOpen={showSpotifyModal}
        onClose={() => setShowSpotifyModal(false)}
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
