/// <reference types="vite/client" />

declare module "*.css" {
  const content: { [className: string]: string };
  export default content;
}

interface Window {
  onSpotifyWebPlaybackSDKReady?: () => void;
  Spotify?: {
    Player: new (options: {
      name: string;
      getOAuthToken: (cb: (token: string) => void) => void;
      volume?: number;
    }) => {
      connect: () => Promise<boolean>;
      disconnect: () => void;
      addListener: (event: string, callback: (...args: any[]) => void) => boolean;
      removeListener: (event: string, callback?: (...args: any[]) => void) => boolean;
      getCurrentState: () => Promise<any | null>;
      setName: (name: string) => Promise<void>;
      getVolume: () => Promise<number>;
      setVolume: (volume: number) => Promise<void>;
      pause: () => Promise<void>;
      resume: () => Promise<void>;
      togglePlay: () => Promise<void>;
      seek: (position_ms: number) => Promise<void>;
      previousTrack: () => Promise<void>;
      nextTrack: () => Promise<void>;
    };
  };
}
