import React, { useState } from 'react';
import { X, Check, ShieldCheck, Sliders, LogOut } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSpotify?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, onOpenSpotify }) => {
  const { user, loginUser, logout, isSpotifyConnected, spotifyUser, spotifyPremium } = useAudio();
  const [lossless, setLossless] = useState(true);
  const [spatialSimulation, setSpatialSimulation] = useState(true);
  const [soundCheck, setSoundCheck] = useState(true);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xl animate-in fade-in">
      <div className="relative w-full max-w-md rounded-[28px] bg-[#12141c]/95 border border-white/20 shadow-2xl backdrop-blur-3xl p-6 sm:p-7 text-[#F5F5F7] overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#989AA3] hover:text-[#F5F5F7] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Card Header */}
        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/20 shadow-md"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#12141c] flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <form onSubmit={handleUpdateName} className="flex items-center gap-2">
                <input
                  type="text"
                  value={listenerName}
                  onChange={(e) => setListenerName(e.target.value)}
                  className="px-2.5 py-1 text-sm bg-white/10 rounded-lg text-white border border-white/20 focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 text-xs bg-white text-black font-semibold rounded-lg"
                >
                  Save
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#F5F5F7] truncate">
                    {user.displayName}
                  </h3>
                  <p className="text-xs text-[#989AA3] truncate">{user.email}</p>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-[11px] text-white/80 hover:underline"
                >
                  Edit
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.08] text-[9px] font-mono text-white/80 border border-white/10">
                <ShieldCheck className="w-3 h-3" />
                Apple Glass Profile
              </span>
            </div>
          </div>
        </div>

        {/* Spotify Linked Account Card */}
        <div className="p-3.5 mb-5 rounded-2xl bg-[#1DB954]/[0.08] border border-[#1DB954]/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#1DB954]/20 flex items-center justify-center flex-shrink-0">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#1DB954]">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-white">Spotify</span>
                {isSpotifyConnected && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#1DB954]/20 text-[#1DB954] font-medium font-mono">
                    {spotifyPremium ? 'Premium' : 'Connected'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#989AA3] truncate">
                {isSpotifyConnected ? (spotifyUser?.display_name || 'Account Linked') : 'Not connected'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              if (onOpenSpotify) onOpenSpotify();
            }}
            className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-medium text-white transition-colors"
          >
            {isSpotifyConnected ? 'Manage' : 'Connect'}
          </button>
        </div>

        {/* Audio Engine Settings */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Sliders className="w-4 h-4 text-white/80" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#989AA3]">
              Playback Settings
            </h4>
          </div>

          {/* Lossless Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-[#F5F5F7]">Lossless Streaming</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/15 text-white font-mono">
                  24-bit / 192kHz
                </span>
              </div>
              <p className="text-[10px] text-[#989AA3] mt-0.5">
                High resolution audio stream
              </p>
            </div>
            <button
              onClick={() => setLossless(!lossless)}
              className={`w-10 h-6 rounded-full transition-colors relative ${
                lossless ? 'bg-white' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-[#08090C] absolute top-1 transition-transform ${
                  lossless ? 'left-5' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Spatial Audio Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-[#F5F5F7]">Spatial Audio</span>
              </div>
              <p className="text-[10px] text-[#989AA3] mt-0.5">
                Multi-channel depth and width field
              </p>
            </div>
            <button
              onClick={() => setSpatialSimulation(!spatialSimulation)}
              className={`w-10 h-6 rounded-full transition-colors relative ${
                spatialSimulation ? 'bg-white' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-[#08090C] absolute top-1 transition-transform ${
                  spatialSimulation ? 'left-5' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Sound Check Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <div>
              <span className="text-xs font-medium text-[#F5F5F7]">Sound Check</span>
              <p className="text-[10px] text-[#989AA3] mt-0.5">
                Balance playback volume across tracks
              </p>
            </div>
            <button
              onClick={() => setSoundCheck(!soundCheck)}
              className={`w-10 h-6 rounded-full transition-colors relative ${
                soundCheck ? 'bg-white' : 'bg-white/20'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-[#08090C] absolute top-1 transition-transform ${
                  soundCheck ? 'left-5' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Logout / Switch Profile Action */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
          <button
            onClick={() => {
              loginUser("Listener");
              onClose();
            }}
            className="text-xs text-[#989AA3] hover:text-[#F5F5F7] transition-colors"
          >
            Reset Name
          </button>

          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-[#ff5c8a] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
