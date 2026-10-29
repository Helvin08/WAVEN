import { getValidSpotifyToken } from './spotify';

type PlayerStatusCallback = (status: {
  isReady: boolean;
  deviceId: string | null;
  error: string | null;
  isPremium: boolean;
}) => void;

type StateChangeCallback = (state: {
  isPlaying: boolean;
  position: number;
  duration: number;
  trackUri: string | null;
}) => void;

class SpotifyPlayerSdkManager {
  private player: any = null;
  private deviceId: string | null = null;
  private isReady: boolean = false;
  private isPremium: boolean = true;
  private lastError: string | null = null;
  private scriptLoading: boolean = false;
  private statusListeners: Set<PlayerStatusCallback> = new Set();
  private stateListeners: Set<StateChangeCallback> = new Set();

  public subscribeStatus(cb: PlayerStatusCallback): () => void {
    this.statusListeners.add(cb);
    cb({
      isReady: this.isReady,
      deviceId: this.deviceId,
      error: this.lastError,
      isPremium: this.isPremium,
    });
    return () => this.statusListeners.delete(cb);
  }

  public subscribeState(cb: StateChangeCallback): () => void {
    this.stateListeners.add(cb);
    return () => this.stateListeners.delete(cb);
  }

  private notifyStatus() {
    this.statusListeners.forEach((cb) =>
      cb({
        isReady: this.isReady,
        deviceId: this.deviceId,
        error: this.lastError,
        isPremium: this.isPremium,
      })
    );
  }

  public getDeviceId(): string | null {
    return this.deviceId;
  }

  public isSdkReady(): boolean {
    return this.isReady;
  }

  public hasPremium(): boolean {
    return this.isPremium;
  }

  // Load SDK Script and Initialize
  public async initialize(): Promise<void> {
    const token = await getValidSpotifyToken();
    if (!token) return;

    if (this.player) {
      return; // Already initialized
    }

    if (!window.Spotify) {
      if (!this.scriptLoading) {
        this.scriptLoading = true;
        const script = document.createElement('script');
        script.src = 'https://sdk.scdn.co/spotify-player.js';
        script.async = true;
        document.body.appendChild(script);
      }

      await new Promise<void>((resolve) => {
        const checkSpotify = () => {
          if (window.Spotify) {
            resolve();
          } else {
            setTimeout(checkSpotify, 100);
          }
        };
        window.onSpotifyWebPlaybackSDKReady = () => resolve();
        checkSpotify();
      });
    }

    if (!window.Spotify) return;

    try {
      const player = new window.Spotify.Player({
        name: 'WAVEN Liquid Glass Player',
        getOAuthToken: async (cb: (token: string) => void) => {
          const freshToken = await getValidSpotifyToken();
          if (freshToken) cb(freshToken);
        },
        volume: 0.8,
      });

      player.addListener('ready', ({ device_id }: { device_id: string }) => {
        this.deviceId = device_id;
        this.isReady = true;
        this.lastError = null;
        this.notifyStatus();
      });

      player.addListener('not_ready', () => {
        this.deviceId = null;
        this.isReady = false;
        this.notifyStatus();
      });

      player.addListener('initialization_error', ({ message }: { message: string }) => {
        this.lastError = `Spotify Web Playback initialization failed: ${message}`;
        this.isReady = false;
        this.notifyStatus();
      });

      player.addListener('authentication_error', ({ message }: { message: string }) => {
        this.lastError = `Spotify Web Playback authentication error: ${message}`;
        this.isReady = false;
        this.notifyStatus();
      });

      player.addListener('account_error', ({ message }: { message: string }) => {
        // Fires when non-Premium account attempts to use the Web Playback SDK
        this.isPremium = false;
        this.lastError = `Spotify Web Playback requires Spotify Premium (${message}). You can still use 'Play on Spotify' to listen in the Spotify app.`;
        this.isReady = false;
        this.notifyStatus();
      });

      player.addListener('player_state_changed', (state: any) => {
        if (!state) return;
        const isPlaying = !state.paused;
        const position = Math.round((state.position || 0) / 1000);
        const duration = Math.round((state.duration || 0) / 1000);
        const currentUri = state.track_window?.current_track?.uri || null;

        this.stateListeners.forEach((cb) =>
          cb({
            isPlaying,
            position,
            duration,
            trackUri: currentUri,
          })
        );
      });

      await player.connect();
      this.player = player;
    } catch (err: any) {
      this.lastError = err.message || 'Failed to instantiate Spotify Player';
      this.notifyStatus();
    }
  }

  public async playTrack(spotifyUri: string): Promise<boolean> {
    if (!this.player || !this.deviceId) {
      return false;
    }
    const token = await getValidSpotifyToken();
    if (!token) return false;

    try {
      const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${this.deviceId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uris: [spotifyUri],
        }),
      });

      if (!res.ok && res.status === 403) {
        // Premium restriction or restricted market
        this.isPremium = false;
        this.notifyStatus();
        return false;
      }
      return res.ok;
    } catch {
      return false;
    }
  }

  public async togglePlay(): Promise<void> {
    if (this.player) {
      await this.player.togglePlay();
    }
  }

  public async pause(): Promise<void> {
    if (this.player) {
      await this.player.pause();
    }
  }

  public async resume(): Promise<void> {
    if (this.player) {
      await this.player.resume();
    }
  }

  public async seek(seconds: number): Promise<void> {
    if (this.player) {
      await this.player.seek(seconds * 1000);
    }
  }

  public async setVolume(val: number): Promise<void> {
    if (this.player) {
      await this.player.setVolume(Math.max(0, Math.min(1, val)));
    }
  }

  public disconnect(): void {
    if (this.player) {
      try {
        this.player.disconnect();
      } catch {
        // ignore
      }
      this.player = null;
      this.deviceId = null;
      this.isReady = false;
      this.notifyStatus();
    }
  }
}

export const spotifyPlayerSdk = new SpotifyPlayerSdkManager();
