import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Upload, 
  Music2, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Eye, 
  EyeOff, 
  Play, 
  Pause, 
  RefreshCw, 
  ShieldCheck, 
  Cloud, 
  Sliders,
  Sparkles,
  ExternalLink,
  Lock,
  LogOut,
  Copy,
  Check,
  ShieldAlert,
  KeyRound
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import { Track } from '../../types/music';
import { 
  uploadR2File, 
  deleteR2TrackFiles, 
  checkR2WorkerHealth, 
  getR2WorkerUrl, 
  setStoredR2WorkerUrl, 
  getR2AdminKey, 
  setStoredR2AdminKey,
  getR2AudioStreamUrl,
  getR2ArtworkUrl,
  WorkerHealthStatus,
  R2UploadResult
} from '../../services/r2';
import { 
  saveTrackToFirestore, 
  deleteTrackFromFirestore, 
  toggleTrackPublication, 
  updateTrackInFirestore 
} from '../../services/firestoreTracks';
import { 
  signInAdminWithEmail, 
  createAdminWithEmail, 
  signOutAdmin 
} from '../../services/firebase';

type UploadStage = 
  | 'idle' 
  | 'uploading_audio' 
  | 'uploading_artwork' 
  | 'saving_metadata' 
  | 'refreshing_catalog' 
  | 'completed' 
  | 'error';

interface AdminTrackManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminTrackManagerModal: React.FC<AdminTrackManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { 
    catalogTracks, 
    refreshCatalog, 
    playTrack, 
    currentTrack, 
    isPlaying,
    isAdmin,
    adminUser,
    adminCheckResult,
    isVerifyingAdmin,
    recheckAdminStatus,
    logout
  } = useAudio();

  // Admin Authentication State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'create'>('signin');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const [activeTab, setActiveTab] = useState<'upload' | 'catalog' | 'settings'>('upload');

  // Form State
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [genre, setGenre] = useState('Electronic');
  const [language, setLanguage] = useState('');
  const [spatialAudio, setSpatialAudio] = useState(true);
  const [status, setStatus] = useState<'published' | 'draft'>('published');

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [artworkPreview, setArtworkPreview] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);

  // Staged Upload progress & feedback
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<UploadStage>('idle');
  const [audioProgress, setAudioProgress] = useState(0);
  const [artworkProgress, setArtworkProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadPhase, setUploadPhase] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Retained upload state to prevent unnecessary R2 re-uploads on metadata retries
  const [uploadedAudioResult, setUploadedAudioResult] = useState<R2UploadResult | null>(null);
  const [uploadedArtworkResult, setUploadedArtworkResult] = useState<R2UploadResult | null>(null);
  const [stableTrackId, setStableTrackId] = useState<string | null>(null);

  // Worker Settings State
  const [workerUrl, setWorkerUrl] = useState(getR2WorkerUrl);
  const [adminKey, setAdminKey] = useState(getR2AdminKey);
  const [workerStatus, setWorkerStatus] = useState<WorkerHealthStatus | null>(null);
  const [isCheckingWorker, setIsCheckingWorker] = useState(false);

  const audioInputRef = useRef<HTMLInputElement>(null);
  const artworkInputRef = useRef<HTMLInputElement>(null);

  // Check worker health on mount/settings open
  useEffect(() => {
    if (isOpen) {
      handleTestWorker();
    }
  }, [isOpen]);

  const handleTestWorker = async () => {
    setIsCheckingWorker(true);
    try {
      const res = await checkR2WorkerHealth();
      setWorkerStatus(res);
    } finally {
      setIsCheckingWorker(false);
    }
  };

  const handleSaveSettings = () => {
    setStoredR2WorkerUrl(workerUrl);
    setStoredR2AdminKey(adminKey);
    handleTestWorker();
    setSuccessMessage('Cloudflare Worker settings saved successfully.');
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  // Audio file selection
  const handleAudioSelect = (file: File) => {
    const validExtensions = ['.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg'];
    const lowerName = file.name.toLowerCase();
    const isValid = validExtensions.some((ext) => lowerName.endsWith(ext));

    if (!isValid) {
      setErrorMessage('Please select a valid audio file (MP3, WAV, or M4A).');
      return;
    }

    if (file.size > 75 * 1024 * 1024) {
      setErrorMessage('Audio file exceeds the maximum 75MB limit.');
      return;
    }

    setErrorMessage(null);
    setAudioFile(file);

    // Auto-fill title from filename if empty
    if (!title) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setTitle(cleanName);
    }

    // Auto-detect duration using browser audio element
    const objectUrl = URL.createObjectURL(file);
    const tempAudio = new Audio(objectUrl);
    tempAudio.onloadedmetadata = () => {
      if (tempAudio.duration && !isNaN(tempAudio.duration)) {
        setAudioDuration(Math.round(tempAudio.duration));
      }
      URL.revokeObjectURL(objectUrl);
    };
  };

  // Artwork file selection
  const handleArtworkSelect = (file: File) => {
    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const lowerName = file.name.toLowerCase();
    const isValid = validExtensions.some((ext) => lowerName.endsWith(ext));

    if (!isValid) {
      setErrorMessage('Please select a valid artwork image (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Artwork file exceeds the maximum 15MB limit.');
      return;
    }

    setErrorMessage(null);
    setArtworkFile(file);
    setArtworkPreview(URL.createObjectURL(file));
  };

  // Reset form and cleared upload state
  const resetForm = () => {
    setTitle('');
    setArtist('');
    setAlbum('');
    setGenre('Electronic');
    setLanguage('');
    setAudioFile(null);
    setArtworkFile(null);
    setArtworkPreview(null);
    setAudioDuration(0);
    setAudioProgress(0);
    setArtworkProgress(0);
    setUploadProgress(0);
    setUploadPhase('');
    setUploadStage('idle');
    setErrorMessage(null);
    setUploadedAudioResult(null);
    setUploadedArtworkResult(null);
    setStableTrackId(null);
  };

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim() || !adminPassword) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setIsAuthenticating(true);
    setAuthError(null);
    try {
      if (authMode === 'signin') {
        const res = await signInAdminWithEmail(adminEmail, adminPassword);
        if (!res.adminCheck.isAdmin) {
          setAuthError(
            res.adminCheck.error ||
              `Authenticated UID "${res.user.uid}" is not registered in Firestore "waven_admins" or custom claims.`
          );
        } else {
          setSuccessMessage(`Welcome back! Authenticated as administrator (${res.user.email}).`);
          setTimeout(() => setSuccessMessage(null), 4000);
        }
      } else {
        const res = await createAdminWithEmail(adminEmail, adminPassword);
        if (!res.adminCheck.isAdmin) {
          setAuthError(
            res.adminCheck.error ||
              `Account created with UID "${res.user.uid}". Please authorize this UID in Firestore "waven_admins".`
          );
        } else {
          setSuccessMessage(`Administrator account created successfully (${res.user.email}).`);
          setTimeout(() => setSuccessMessage(null), 4000);
        }
      }
    } catch (err: any) {
      const code = err?.code || '';
      let msg = err?.message || 'Authentication failed. Please verify credentials.';
      if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        msg = authMode === 'signin' 
          ? 'Invalid email or password. If you haven\'t created this account yet, click the "Create Admin Account" tab above.' 
          : 'Unable to authenticate with these credentials.';
      } else if (code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Click the "Sign In" tab above to log in.';
      } else if (code === 'auth/weak-password') {
        msg = 'Password is too weak. Please use at least 6 characters.';
      } else if (code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      setAuthError(msg);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleCopyUid = (uid: string) => {
    navigator.clipboard.writeText(uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };


  // Safe discard of retained R2 object if admin aborts metadata save
  const handleDiscardRetainedUpload = async () => {
    if (uploadedAudioResult) {
      try {
        await deleteR2TrackFiles(uploadedAudioResult.key, uploadedArtworkResult?.key);
      } catch (err: any) {
        if (import.meta.env.DEV) {
          console.warn('[WAVEN Admin] R2 cleanup notice:', err?.message || err);
        }
      }
    }
    setUploadedAudioResult(null);
    setUploadedArtworkResult(null);
    setStableTrackId(null);
    setUploadStage('idle');
    setErrorMessage(null);
  };

  // Upload handler with separated progress stages, finite timeout, and retry support
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile && !uploadedAudioResult) {
      setErrorMessage('Please select an audio file (MP3, WAV, or M4A).');
      return;
    }
    if (!title.trim()) {
      setErrorMessage('Please enter a track title.');
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    // Stable track ID to ensure idempotent writes on retries
    const currentTrackId = stableTrackId || `r2-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setStableTrackId(currentTrackId);

    try {
      // 1. Upload audio to Cloudflare R2 (skipped if already retained from previous step)
      let audioResult = uploadedAudioResult;
      if (!audioResult) {
        if (!audioFile) {
          throw new Error('Audio file is missing.');
        }
        setUploadStage('uploading_audio');
        setAudioProgress(0);
        setUploadPhase(`Uploading audio (${(audioFile.size / (1024 * 1024)).toFixed(2)} MB) to Cloudflare R2...`);

        audioResult = await uploadR2File(audioFile, 'audio', (pct) => {
          setAudioProgress(pct);
          setUploadProgress(pct);
        });
        setUploadedAudioResult(audioResult);
        setAudioProgress(100);
      }

      // 2. Upload artwork if present (skipped if already retained)
      let artworkResult = uploadedArtworkResult;
      let finalArtworkUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=85';
      let artworkKey: string | undefined = undefined;

      if (artworkFile && !artworkResult) {
        setUploadStage('uploading_artwork');
        setArtworkProgress(0);
        setUploadPhase('Uploading album artwork to Cloudflare R2...');

        artworkResult = await uploadR2File(artworkFile, 'artwork', (pct) => {
          setArtworkProgress(pct);
        });
        setUploadedArtworkResult(artworkResult);
        setArtworkProgress(100);
      }

      if (artworkResult) {
        finalArtworkUrl = artworkResult.artworkUrl || getR2ArtworkUrl(artworkResult.key);
        artworkKey = artworkResult.key;
      }

      // 3. Save track metadata to Firestore with finite timeout
      setUploadStage('saving_metadata');
      setUploadPhase('Saving track metadata to Firestore...');
      setUploadProgress(100);

      const newTrack: Track = {
        id: currentTrackId,
        title: title.trim(),
        artist: artist.trim() || 'WAVEN Producer',
        album: album.trim() || 'WAVEN Masterpieces',
        genre: genre.trim() || 'Ambient',
        language: language.trim() || undefined,
        artwork: finalArtworkUrl,
        artworkKey,
        audioUrl: audioResult.streamUrl || getR2AudioStreamUrl(audioResult.key),
        audioKey: audioResult.key,
        duration: audioDuration || 180,
        publicationStatus: status,
        spatialAudio,
        accentColor: '#8ca9ff',
        source: 'r2',
        uploadedAt: Date.now(),
        fileName: audioFile?.name || audioResult.originalName,
        fileSize: audioFile?.size || audioResult.size,
        mimeType: audioResult.mimeType,
      };

      await saveTrackToFirestore(newTrack);

      // 4. Refresh catalog
      setUploadStage('refreshing_catalog');
      setUploadPhase('Updating catalog...');
      await refreshCatalog();

      // 5. Complete
      setUploadStage('completed');
      setUploadPhase('Done!');
      setSuccessMessage(`"${newTrack.title}" successfully uploaded to R2 and saved to Firestore!`);
      
      // Clear retained state upon complete success
      setUploadedAudioResult(null);
      setUploadedArtworkResult(null);
      setStableTrackId(null);
      resetForm();
    } catch (err: any) {
      setUploadStage('error');
      if (import.meta.env.DEV) {
        console.error('[WAVEN Admin Upload Error]:', err);
      }

      if (uploadedAudioResult) {
        setErrorMessage(
          `Audio file is safely uploaded to Cloudflare R2 ("${uploadedAudioResult.key}"), but saving metadata failed: ${err.message || 'Firestore write error'}. You can safely retry without re-uploading the audio file.`
        );
      } else {
        setErrorMessage(err.message || 'Upload to Cloudflare R2 failed. Please verify your Worker URL and Admin API Key.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  // Toggle publish / unpublish
  const handleTogglePublish = async (track: Track) => {
    try {
      await toggleTrackPublication(track.id, track.publicationStatus);
      await refreshCatalog();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update publication status.');
    }
  };

  // Delete track from R2 and Firestore
  const handleDeleteTrack = async (track: Track) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${track.title}" from Cloudflare R2 and Firestore?`)) {
      return;
    }

    try {
      if (track.audioKey) {
        await deleteR2TrackFiles(track.audioKey, track.artworkKey);
      }
      await deleteTrackFromFirestore(track.id);
      await refreshCatalog();
      setSuccessMessage(`Deleted "${track.title}" from R2 and Firestore.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete track from R2.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 xs:p-3 sm:p-6 bg-black/85 backdrop-blur-2xl animate-fade-in overflow-y-auto">
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-[24px] sm:rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[0_32px_80px_rgba(0,0,0,0.5)] overflow-hidden text-[var(--color-text-primary)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-5 border-b border-white/10 bg-white/[0.03]">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shadow-md flex-shrink-0">
              <Cloud className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-semibold text-white tracking-wide font-['Outfit'] truncate">
                  WAVEN R2 Music Manager
                </h3>
                <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-medium border border-cyan-500/30 flex-shrink-0">
                  Bucket: waven
                </span>
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30 flex-shrink-0">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    Admin Authorized
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30 flex-shrink-0">
                    <Lock className="w-3 h-3 text-amber-400" />
                    Auth Required
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-[#989AA3] truncate">
                {isAdmin 
                  ? `Authenticated: ${adminUser?.email || 'admin@waven.space'} (UID: ${adminUser?.uid || 'verified'})`
                  : 'Authorized Cloudflare R2 storage & Firestore catalog management'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && adminUser && (
              <button
                onClick={async () => {
                  await logout();
                  setSuccessMessage('Administrator session signed out.');
                  setTimeout(() => setSuccessMessage(null), 3000);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs text-[#989AA3] hover:text-white transition-colors"
                title="Sign out of Administrator Session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Close manager"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-[#989AA3] hover:text-white flex-shrink-0 ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Feedback Notices */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-between text-xs text-red-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="p-1 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="p-1 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {!isAdmin ? (
          /* =========================================================================
             Administrator Authentication & UID Verification Gate
             ========================================================================= */
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex flex-col items-center justify-center text-center max-w-lg mx-auto w-full">
            <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-white font-['Outfit'] mb-1.5">
              Administrator Access Required
            </h3>
            <p className="text-xs text-[#989AA3] leading-relaxed mb-6">
              Sign in with Firebase Email/Password to authenticate and unlock Cloudflare R2 uploads and Firestore catalog management.
            </p>

            {adminUser && !isAdmin ? (
              /* User is authenticated with Firebase, but their UID is not yet granted admin authorization */
              <div className="w-full text-left p-4 sm:p-5 rounded-2xl bg-amber-500/[0.08] border border-amber-500/25 space-y-3.5">
                <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-400" />
                  <span>Authenticated — Pending Administrator Authorization</span>
                </div>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">
                  Signed in as <code className="text-white font-mono bg-white/10 px-1.5 py-0.5 rounded">{adminUser.email}</code>. This UID is currently not registered in the server-managed administrator allowlist.
                </p>

                {/* UID Display & Quick Copy */}
                <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] uppercase tracking-wider text-[#989AA3] font-semibold">
                      Your Firebase User UID
                    </span>
                    <span className="text-xs font-mono text-cyan-300 truncate block mt-0.5 select-all">
                      {adminUser.uid}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyUid(adminUser.uid)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-xs text-white transition-all flex-shrink-0 font-medium"
                    title="Copy UID to clipboard"
                  >
                    {copiedUid ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUid ? 'Copied' : 'Copy UID'}</span>
                  </button>
                </div>

                {/* Clear setup instructions */}
                <div className="text-[11px] text-[#989AA3] space-y-1 bg-white/[0.03] p-3 rounded-xl border border-white/[0.06]">
                  <p className="font-semibold text-white/90">To authorize this UID:</p>
                  <p>1. Open <strong className="text-white">Firebase Console &gt; Firestore Database</strong>.</p>
                  <p>2. In the collection <code className="text-cyan-300 font-mono">waven_admins</code>, create a document with Document ID: <code className="text-cyan-300 font-mono">{adminUser.uid}</code>.</p>
                  <p className="text-[10px] text-[#989AA3] pt-0.5">Alternatively, set the custom claim <code className="text-white/80 font-mono">admin: true</code> on this user account.</p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-[#989AA3] hover:text-white transition-colors"
                  >
                    Switch Account
                  </button>
                  <button
                    type="button"
                    onClick={() => recheckAdminStatus()}
                    disabled={isVerifyingAdmin}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-black text-xs font-semibold transition-all shadow-md"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingAdmin ? 'animate-spin' : ''}`} />
                    <span>Re-verify Authorization</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Unauthenticated Form */
              <div className="w-full">
                {/* Mode Selector */}
                <div className="flex rounded-xl bg-white/[0.05] p-1 border border-white/10 mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setAuthError(null);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      authMode === 'signin'
                        ? 'bg-white/20 text-white shadow-sm'
                        : 'text-[#989AA3] hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('create');
                      setAuthError(null);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      authMode === 'create'
                        ? 'bg-white/20 text-white shadow-sm'
                        : 'text-[#989AA3] hover:text-white'
                    }`}
                  >
                    Create Admin Account
                  </button>
                </div>

                {authError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200 text-left flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleAdminAuthSubmit} className="space-y-3.5 text-left">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="admin@waven.space"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Enter password (minimum 6 characters)"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isAuthenticating}
                    className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black text-xs font-semibold active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg mt-2"
                  >
                    {isAuthenticating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {authMode === 'signin' ? 'Sign In as Administrator' : 'Create & Register Admin Account'}
                    </span>
                  </button>
                </form>

                <p className="text-[10px] text-[#989AA3] mt-4">
                  Firebase project: <code className="text-white/80 font-mono">waven-5be30</code>. Validated against server-controlled allowlist.
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex items-center gap-1.5 px-3 sm:px-6 pt-2.5 sm:pt-4 border-b border-white/10 bg-white/[0.01] overflow-x-auto no-scrollbar touch-pan-x select-none">
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl text-xs font-semibold tracking-wide whitespace-nowrap flex-shrink-0 transition-all ${
                  activeTab === 'upload'
                    ? 'text-white border-b-2 border-cyan-400 bg-white/[0.06]'
                    : 'text-[#989AA3] hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload to R2</span>
              </button>

              <button
                onClick={() => setActiveTab('catalog')}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl text-xs font-semibold tracking-wide whitespace-nowrap flex-shrink-0 transition-all ${
                  activeTab === 'catalog'
                    ? 'text-white border-b-2 border-cyan-400 bg-white/[0.06]'
                    : 'text-[#989AA3] hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <Music2 className="w-3.5 h-3.5" />
                <span>Manage Catalog ({catalogTracks.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl text-xs font-semibold tracking-wide whitespace-nowrap flex-shrink-0 transition-all ${
                  activeTab === 'settings'
                    ? 'text-white border-b-2 border-cyan-400 bg-white/[0.06]'
                    : 'text-[#989AA3] hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Worker Settings</span>
                {workerStatus?.connected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: UPLOAD TO R2 */}
          {activeTab === 'upload' && (
            <form onSubmit={handleUploadSubmit} className="space-y-6">
              {/* Drop Zones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Audio Dropzone */}
                <div 
                  onClick={() => audioInputRef.current?.click()}
                  className={`relative p-6 rounded-3xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center text-center ${
                    audioFile
                      ? 'border-cyan-400/60 bg-cyan-500/[0.08]'
                      : 'border-white/20 hover:border-white/40 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept=".mp3,.wav,.m4a,.aac,.flac,.ogg"
                    onChange={(e) => e.target.files?.[0] && handleAudioSelect(e.target.files[0])}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-3 text-cyan-300">
                    <Music2 className="w-6 h-6" />
                  </div>
                  {audioFile ? (
                    <div>
                      <p className="text-xs font-semibold text-white truncate max-w-[220px]">
                        {audioFile.name}
                      </p>
                      <p className="text-[11px] text-cyan-300 mt-1 font-mono">
                        {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                        {audioDuration > 0 && ` • ${Math.floor(audioDuration / 60)}:${(audioDuration % 60).toString().padStart(2, '0')}`}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-semibold text-white">Select Audio File</p>
                      <p className="text-[11px] text-[#989AA3] mt-1">MP3, WAV, or M4A (up to 75MB)</p>
                    </div>
                  )}
                </div>

                {/* Artwork Dropzone */}
                <div 
                  onClick={() => artworkInputRef.current?.click()}
                  className={`relative p-6 rounded-3xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center text-center ${
                    artworkPreview
                      ? 'border-purple-400/60 bg-purple-500/[0.08]'
                      : 'border-white/20 hover:border-white/40 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <input
                    ref={artworkInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={(e) => e.target.files?.[0] && handleArtworkSelect(e.target.files[0])}
                    className="hidden"
                  />
                  {artworkPreview ? (
                    <div className="flex items-center gap-3">
                      <img 
                        src={artworkPreview} 
                        alt="Preview" 
                        className="w-14 h-14 rounded-2xl object-cover border border-white/20 shadow-md"
                      />
                      <div className="text-left">
                        <p className="text-xs font-semibold text-white truncate max-w-[140px]">
                          {artworkFile?.name}
                        </p>
                        <p className="text-[11px] text-purple-300 mt-0.5">Click to change</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-3 text-purple-300">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-semibold text-white">Select Album Artwork</p>
                      <p className="text-[11px] text-[#989AA3] mt-1">JPG, PNG, or WebP (up to 15MB)</p>
                    </>
                  )}
                </div>
              </div>

              {/* Metadata Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Track Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Solaris Continuum"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Artist Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Aethelgard"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Album Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Horizons of Stillness"
                    value={album}
                    onChange={(e) => setAlbum(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Genre
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ambient, Electronic, Classical, Hip-Hop"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Language (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Tamil, English, Instrumental"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60"
                  />
                  <p className="text-[10px] text-[#989AA3] mt-1">
                    Tamil audio tracks can be uploaded here and will be organized under the user library.
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Publication Status
                  </label>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStatus('published')}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all border ${
                        status === 'published'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-white/[0.04] border-white/10 text-[#989AA3]'
                      }`}
                    >
                      Published (Public)
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus('draft')}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all border ${
                        status === 'draft'
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                          : 'bg-white/[0.04] border-white/10 text-[#989AA3]'
                      }`}
                    >
                      Draft (Private)
                    </button>
                  </div>
                </div>
              </div>

              {/* Retained Audio in R2 Notice (when Firestore save failed and retry is available) */}
              {uploadedAudioResult && (
                <div className="p-3.5 rounded-2xl bg-cyan-500/[0.08] border border-cyan-500/30 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-300 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">
                        Audio preserved in Cloudflare R2: <span className="font-mono text-cyan-300">{uploadedAudioResult.key}</span>
                      </p>
                      <p className="text-[11px] text-[#989AA3]">
                        {(uploadedAudioResult.size / (1024 * 1024)).toFixed(2)} MB • You can retry saving metadata without re-uploading the audio.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDiscardRetainedUpload}
                    disabled={isUploading}
                    className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-red-500/20 text-[#989AA3] hover:text-red-300 text-[11px] transition-colors flex-shrink-0"
                  >
                    Discard
                  </button>
                </div>
              )}

              {/* Staged Progress Indicator */}
              {isUploading && (
                <div className="space-y-2.5 p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-cyan-300 font-medium flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      {uploadPhase}
                    </span>
                    <span className="font-mono text-white/90">
                      {uploadStage === 'uploading_audio'
                        ? `${audioProgress}%`
                        : uploadStage === 'uploading_artwork'
                        ? `${artworkProgress}%`
                        : uploadStage === 'saving_metadata'
                        ? 'Writing...'
                        : '100%'}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300 ${
                        uploadStage === 'saving_metadata' ? 'animate-pulse w-full' : ''
                      }`}
                      style={{ 
                        width: uploadStage === 'uploading_audio' 
                          ? `${audioProgress}%` 
                          : uploadStage === 'uploading_artwork' 
                          ? `${artworkProgress}%` 
                          : '100%' 
                      }}
                    />
                  </div>

                  {uploadStage === 'uploading_audio' && audioFile && (
                    <p className="text-[10px] text-[#989AA3] font-mono">
                      Step 1 of 2: Uploading {((audioFile.size * audioProgress) / (100 * 1024 * 1024)).toFixed(2)} MB of {(audioFile.size / (1024 * 1024)).toFixed(2)} MB to Cloudflare R2 bucket "waven"
                    </p>
                  )}
                  {uploadStage === 'saving_metadata' && (
                    <p className="text-[10px] text-cyan-300/80">
                      Step 2 of 2: Writing track document to Firestore collection "waven_tracks" (timeout-protected)
                    </p>
                  )}
                </div>
              )}

              {/* Submit / Retry Actions */}
              <div className="pt-2 flex items-center justify-end gap-3">
                {uploadedAudioResult && !isUploading && (
                  <button
                    type="button"
                    onClick={handleDiscardRetainedUpload}
                    className="px-4 py-3 rounded-full bg-white/[0.06] hover:bg-white/10 text-xs font-semibold text-[#989AA3] hover:text-white transition-colors"
                  >
                    Discard & Start Over
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isUploading || (!audioFile && !uploadedAudioResult)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-xl shadow-white/10 ${
                    uploadedAudioResult
                      ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black hover:opacity-95'
                      : 'bg-white text-black hover:bg-[#F5F5F7]'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{uploadPhase || 'Processing...'}</span>
                    </>
                  ) : uploadedAudioResult ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Retry Saving to Firestore</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Publish to Cloudflare R2</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: MANAGE CATALOG */}
          {activeTab === 'catalog' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#989AA3]">
                  All tracks currently hosted in Cloudflare R2 bucket and Firestore.
                </p>
                <button
                  onClick={() => refreshCatalog()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-white transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>

              {catalogTracks.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-white/[0.02] border border-white/10">
                  <Music2 className="w-12 h-12 mx-auto text-white/20 mb-3" />
                  <h4 className="text-sm font-semibold text-white">No tracks in R2 catalog</h4>
                  <p className="text-xs text-[#989AA3] mt-1 max-w-sm mx-auto">
                    Upload your first high-fidelity audio track to the "waven" R2 bucket using the Upload tab.
                  </p>
                  <button
                    onClick={() => setActiveTab('upload')}
                    className="mt-4 px-4 py-2 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-medium hover:bg-cyan-500/30 transition-colors"
                  >
                    Go to Upload
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {catalogTracks.map((track) => {
                    const isCurrent = currentTrack?.id === track.id;
                    const isPublished = track.publicationStatus !== 'draft';

                    return (
                      <div
                        key={track.id}
                        className="p-2.5 sm:p-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 sm:gap-3 transition-colors min-w-0"
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                          {/* Play / Pause button */}
                          <button
                            onClick={() => playTrack(track, catalogTracks)}
                            aria-label={isCurrent && isPlaying ? 'Pause track' : 'Play track'}
                            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center flex-shrink-0 text-white transition-transform active:scale-95"
                          >
                            {isCurrent && isPlaying ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>

                          <img 
                            src={track.artwork} 
                            alt={track.title} 
                            className="w-10 h-10 rounded-xl object-cover border border-white/10 flex-shrink-0"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                              <h5 className="text-xs font-semibold text-white truncate max-w-[160px] sm:max-w-xs">
                                {track.title}
                              </h5>
                              <span 
                                className={`text-[8px] sm:text-[9px] px-1.5 py-0.2 rounded-full font-mono font-medium ${
                                  isPublished
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                }`}
                              >
                                {isPublished ? 'Published' : 'Draft'}
                              </span>
                              {track.language && (
                                <span className="text-[8px] sm:text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium">
                                  {track.language}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] sm:text-[11px] text-[#989AA3] truncate mt-0.5">
                              {track.artist} • {track.album} • {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                            </p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-1.5 flex-shrink-0 pt-1 xs:pt-0 border-t xs:border-t-0 border-white/5">
                          <button
                            onClick={() => handleTogglePublish(track)}
                            title={isPublished ? 'Unpublish (Make Draft)' : 'Publish Track'}
                            aria-label={isPublished ? 'Unpublish track' : 'Publish track'}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#989AA3] hover:text-white transition-colors active:scale-95"
                          >
                            {isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-emerald-400" />}
                          </button>

                          <button
                            onClick={() => handleDeleteTrack(track)}
                            title="Delete from R2 and Firestore"
                            aria-label="Delete track"
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors active:scale-95"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: WORKER SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-cyan-500/[0.08] border border-cyan-500/20 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-cyan-300 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h4 className="font-semibold text-white">Cloudflare Worker Architecture</h4>
                  <p className="text-[#989AA3] mt-1 leading-relaxed">
                    WAVEN connects to your Cloudflare Worker with binding <code className="text-cyan-300 font-mono">WAVEN_BUCKET</code> bound to your R2 bucket <code className="text-cyan-300 font-mono">waven</code>.
                    All R2 secret credentials remain securely on the server worker and are never exposed in frontend code.
                  </p>
                </div>
              </div>

              {/* Status Box */}
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Worker Gateway Status</span>
                  <button
                    onClick={handleTestWorker}
                    disabled={isCheckingWorker}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingWorker ? 'animate-spin' : ''}`} />
                    <span>Test Endpoint</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${workerStatus?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  <span className="text-xs font-medium text-white">
                    {workerStatus?.connected ? 'Connected to Cloudflare Worker & R2' : 'Worker Not Connected or URL Pending'}
                  </span>
                </div>

                {workerStatus?.error && (
                  <p className="text-[11px] text-amber-300/90 font-mono bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                    {workerStatus.error}
                  </p>
                )}
              </div>

              {/* Configuration Inputs */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Cloudflare Worker URL (`VITE_R2_WORKER_URL`)
                  </label>
                  <input
                    type="url"
                    placeholder="https://waven-r2-worker.<your-subdomain>.workers.dev"
                    value={workerUrl}
                    onChange={(e) => setWorkerUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60 font-mono"
                  />
                  <p className="text-[10px] text-[#989AA3] mt-1">
                    Deploy with <code className="text-white/80 font-mono">cd worker & npx wrangler deploy</code>.
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#989AA3] uppercase tracking-wider mb-1.5">
                    Admin API Key (`VITE_R2_ADMIN_KEY`)
                  </label>
                  <input
                    type="password"
                    placeholder="Enter admin secret key for uploads & deletions"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/60 font-mono"
                  />
                  <p className="text-[10px] text-[#989AA3] mt-1">
                    Configured in <code className="text-white/80 font-mono">worker/wrangler.toml</code> under <code className="text-white/80 font-mono">ADMIN_API_KEY</code>.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="px-6 py-2.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-semibold active:scale-95 transition-all shadow-md"
                >
                  Save Worker Configuration
                </button>
              </div>
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
};
