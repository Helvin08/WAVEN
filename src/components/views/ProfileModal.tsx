import React, { useState } from 'react';
import { 
  X, 
  Check, 
  ShieldCheck, 
  Sliders, 
  LogOut, 
  Cloud, 
  Settings, 
  ExternalLink 
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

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
    workerConnected, 
    setShowAdminModal 
  } = useAudio();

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 xs:p-4 bg-black/75 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-[24px] sm:rounded-[28px] bg-[#12141c]/95 border border-white/20 shadow-2xl backdrop-blur-3xl p-4 xs:p-5 sm:p-7 text-[#F5F5F7]">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#989AA3] hover:text-[#F5F5F7] transition-colors active:scale-90"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Card Header */}
        <div className="flex items-center gap-4 mb-5">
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

        {/* Cloudflare R2 Music Storage Card */}
        <div className="p-4 mb-5 rounded-2xl bg-cyan-500/[0.08] border border-cyan-500/20">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0 text-cyan-300">
                <Cloud className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-white">Cloudflare R2 Music</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 font-medium font-mono">
                    Bucket: waven
                  </span>
                </div>
                <p className="text-[11px] text-[#989AA3] truncate">
                  Binding: <code className="font-mono text-white/90">WAVEN_BUCKET</code> • {catalogTracks.length} tracks
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium font-mono px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{workerConnected ? 'Connected' : 'Active'}</span>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              setShowAdminModal(true);
            }}
            className="w-full py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-semibold text-cyan-300 transition-colors flex items-center justify-center gap-2"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Manage R2 Music Catalog & Uploads</span>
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
                <span className="text-xs font-medium text-[#F5F5F7]">Lossless Audio</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/15 text-white font-mono">
                  24-bit / 192kHz
                </span>
              </div>
              <p className="text-[10px] text-[#989AA3] mt-0.5">
                Stream full uncompressed audio from R2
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
