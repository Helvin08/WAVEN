/**
 * WAVEN — Cloudflare R2 Client Service
 * Communicates with the Cloudflare Worker attached to the "waven" R2 bucket.
 * 
 * Never exposes R2 access key ID or secret access key on the client.
 * Uploads and deletions are authorized via the admin secret API key.
 */

const LOCAL_R2_WORKER_URL_KEY = 'waven_r2_worker_url';
const LOCAL_R2_ADMIN_KEY = 'waven_r2_admin_key';

export const getR2WorkerUrl = (): string => {
  const envUrl = import.meta.env.VITE_R2_WORKER_URL;
  if (envUrl && envUrl.trim()) return envUrl.trim().replace(/\/+$/, '');
  const localUrl = localStorage.getItem(LOCAL_R2_WORKER_URL_KEY);
  if (localUrl && localUrl.trim()) return localUrl.trim().replace(/\/+$/, '');
  return '';
};

export const setStoredR2WorkerUrl = (url: string) => {
  if (url && url.trim()) {
    localStorage.setItem(LOCAL_R2_WORKER_URL_KEY, url.trim().replace(/\/+$/, ''));
  } else {
    localStorage.removeItem(LOCAL_R2_WORKER_URL_KEY);
  }
};

export const getR2AdminKey = (): string => {
  const envKey = import.meta.env.VITE_R2_ADMIN_KEY;
  if (envKey && envKey.trim()) return envKey.trim();
  const localKey = localStorage.getItem(LOCAL_R2_ADMIN_KEY);
  if (localKey && localKey.trim()) return localKey.trim();
  return 'waven-admin-secret-key-change-me';
};

export const setStoredR2AdminKey = (key: string) => {
  if (key && key.trim()) {
    localStorage.setItem(LOCAL_R2_ADMIN_KEY, key.trim());
  } else {
    localStorage.removeItem(LOCAL_R2_ADMIN_KEY);
  }
};

export interface WorkerHealthStatus {
  connected: boolean;
  bucket?: string;
  binding?: string;
  service?: string;
  version?: string;
  error?: string;
}

/**
 * Check if the Cloudflare R2 Worker is reachable and bound to the "waven" bucket.
 */
export const checkR2WorkerHealth = async (): Promise<WorkerHealthStatus> => {
  const workerUrl = getR2WorkerUrl();
  if (!workerUrl) {
    return {
      connected: false,
      error: 'Worker URL is not configured. Set VITE_R2_WORKER_URL or configure in Profile > Cloudflare R2.',
    };
  }

  try {
    const res = await fetch(`${workerUrl}/api/status`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return {
        connected: false,
        error: `Worker responded with HTTP status ${res.status}: ${res.statusText}`,
      };
    }

    const data = await res.json();
    return {
      connected: true,
      bucket: data.bucket || 'waven',
      binding: data.binding || 'WAVEN_BUCKET',
      service: data.service,
      version: data.version,
    };
  } catch (err: any) {
    return {
      connected: false,
      error: err.name === 'TimeoutError' 
        ? 'Connection timed out while contacting Cloudflare Worker' 
        : (err.message || 'Unable to connect to Cloudflare Worker'),
    };
  }
};

export interface R2UploadResult {
  success: boolean;
  key: string;
  streamUrl?: string;
  artworkUrl?: string;
  mimeType: string;
  size: number;
  originalName: string;
  uploadedAt: number;
}

/**
 * Upload an audio file or artwork image to Cloudflare R2 via the authorized worker.
 * Supports progress tracking.
 */
export const uploadR2File = (
  file: File,
  type: 'audio' | 'artwork',
  onProgress?: (percent: number) => void
): Promise<R2UploadResult> => {
  return new Promise((resolve, reject) => {
    const workerUrl = getR2WorkerUrl();
    if (!workerUrl) {
      return reject(
        new Error('Cloudflare Worker URL is not configured. Configure VITE_R2_WORKER_URL first.')
      );
    }

    const adminKey = getR2AdminKey();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${workerUrl}/api/upload`, true);
    xhr.setRequestHeader('x-admin-key', adminKey);
    xhr.setRequestHeader('Authorization', `Bearer ${adminKey}`);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.success) {
          resolve(json);
        } else {
          reject(new Error(json.error || `Upload failed with HTTP ${xhr.status}`));
        }
      } catch {
        reject(new Error(`Failed to parse upload response (HTTP ${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during upload to Cloudflare R2 Worker.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('Upload to Cloudflare R2 Worker timed out.'));
    };

    xhr.send(formData);
  });
};

/**
 * Delete a track's audio and optional artwork objects from the R2 bucket.
 */
export const deleteR2TrackFiles = async (
  audioKey: string,
  artworkKey?: string
): Promise<{ success: boolean; deletedAudioKey: string; deletedArtworkKey: string | null }> => {
  const workerUrl = getR2WorkerUrl();
  if (!workerUrl) {
    throw new Error('Cloudflare Worker URL is not configured.');
  }

  const adminKey = getR2AdminKey();
  let url = `${workerUrl}/api/tracks/${encodeURIComponent(audioKey)}`;
  if (artworkKey) {
    url += `?artworkKey=${encodeURIComponent(artworkKey)}`;
  }

  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      'x-admin-key': adminKey,
      'Authorization': `Bearer ${adminKey}`,
    },
  });

  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || `Deletion failed with HTTP ${res.status}`);
  }

  return json;
};

/**
 * Construct the streaming URL for an audio object key.
 */
export const getR2AudioStreamUrl = (audioKey: string): string => {
  const workerUrl = getR2WorkerUrl();
  if (!workerUrl) return '';
  return `${workerUrl}/api/stream/${encodeURIComponent(audioKey)}`;
};

/**
 * Construct the artwork URL for an image object key.
 */
export const getR2ArtworkUrl = (artworkKey: string): string => {
  const workerUrl = getR2WorkerUrl();
  if (!workerUrl) return '';
  return `${workerUrl}/api/artwork/${encodeURIComponent(artworkKey)}`;
};

/**
 * Verify whether an audio object exists and is streamable from R2 via Cloudflare Worker.
 * Avoids unnecessary requests by using lightweight HEAD check.
 */
export const verifyR2AudioAvailability = async (audioKey: string): Promise<boolean> => {
  if (!audioKey || typeof audioKey !== 'string' || !audioKey.trim()) return false;
  const streamUrl = getR2AudioStreamUrl(audioKey);
  if (!streamUrl) return false;

  try {
    const res = await fetch(streamUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(3500),
    });
    return res.ok || res.status === 206 || res.status === 304;
  } catch {
    return false;
  }
};

