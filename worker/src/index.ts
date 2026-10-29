/**
 * Cloudflare Worker for WAVEN
 * Connects with Cloudflare R2 bucket binding "WAVEN_BUCKET" (bucket: "waven").
 * 
 * Capabilities:
 * - HTTP Range request audio streaming (seekable, fast HTML5 audio playback)
 * - Cached album artwork delivery
 * - Authorized admin uploads (MP3, WAV, M4A, JPG, PNG, WebP) with size and MIME validation
 * - Authorized object deletion (audio and artwork)
 * - Safe server-side credential isolation (never exposes R2 secret tokens to client)
 */

export interface Env {
  WAVEN_BUCKET: R2Bucket;
  ADMIN_API_KEY?: string;
  CORS_ALLOW_ORIGIN?: string;
}

const DEFAULT_ADMIN_KEY = 'waven-admin-secret-key-change-me';

// Helper: build CORS headers
function corsHeaders(env: Env, extra: Record<string, string> = {}): Headers {
  const headers = new Headers();
  const origin = env.CORS_ALLOW_ORIGIN || '*';
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Methods', 'GET, HEAD, POST, PUT, DELETE, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Range, Authorization, x-admin-key');
  headers.set('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges, Content-Type, ETag');
  headers.set('Access-Control-Max-Age', '86400');

  for (const [key, value] of Object.entries(extra)) {
    headers.set(key, value);
  }
  return headers;
}

// Helper: check admin authorization
function isAuthorizedAdmin(request: Request, env: Env): boolean {
  const adminKey = env.ADMIN_API_KEY || DEFAULT_ADMIN_KEY;
  const authHeader = request.headers.get('Authorization');
  const xAdminKey = request.headers.get('x-admin-key');

  if (xAdminKey && xAdminKey === adminKey) return true;
  if (authHeader) {
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (token === adminKey) return true;
  }
  return false;
}

// Helper: detect audio MIME type
function getAudioMimeType(key: string, fallback?: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.m4a')) return 'audio/mp4';
  if (lower.endsWith('.aac')) return 'audio/aac';
  if (lower.endsWith('.ogg')) return 'audio/ogg';
  if (lower.endsWith('.flac')) return 'audio/flac';
  return fallback || 'audio/mpeg';
}

// Helper: detect image MIME type
function getImageMimeType(key: string, fallback?: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return fallback || 'image/jpeg';
}

// Helper: sanitize filenames for keys
function sanitizeKey(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(env),
      });
    }

    // Health / Status endpoint
    if (pathname === '/' || pathname === '/health' || pathname === '/api/status') {
      return new Response(
        JSON.stringify({
          status: 'ok',
          service: 'WAVEN Cloudflare R2 Music Gateway',
          bucket: 'waven',
          binding: 'WAVEN_BUCKET',
          version: '1.0.0',
          timestamp: Date.now(),
        }),
        {
          status: 200,
          headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
        }
      );
    }

    // Audio streaming endpoint: /api/stream/:key or /stream/:key
    if (pathname.startsWith('/api/stream/') || pathname.startsWith('/stream/')) {
      const prefix = pathname.startsWith('/api/stream/') ? '/api/stream/' : '/stream/';
      const rawKey = pathname.substring(prefix.length);
      const key = decodeURIComponent(rawKey);

      if (!key) {
        return new Response(JSON.stringify({ error: 'Missing object key' }), {
          status: 400,
          headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
        });
      }

      try {
        const rangeHeader = request.headers.get('Range');
        const mimeType = getAudioMimeType(key);

        if (rangeHeader) {
          // Parse range for R2
          const rangeMatch = rangeHeader.match(/bytes=(\d*)-(\d*)/);
          let r2Range: R2Range | undefined = undefined;

          if (rangeMatch) {
            const startStr = rangeMatch[1];
            const endStr = rangeMatch[2];
            const start = startStr ? parseInt(startStr, 10) : undefined;
            const end = endStr ? parseInt(endStr, 10) : undefined;

            if (start !== undefined && end !== undefined) {
              r2Range = { offset: start, length: end - start + 1 };
            } else if (start !== undefined) {
              r2Range = { offset: start };
            } else if (end !== undefined) {
              r2Range = { suffix: end };
            }
          }

          const object = await env.WAVEN_BUCKET.get(key, {
            range: r2Range || request.headers,
            onlyIf: request.headers,
          });

          if (!object) {
            return new Response(JSON.stringify({ error: 'Audio object not found in R2 bucket' }), {
              status: 404,
              headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
            });
          }

          const headers = corsHeaders(env);
          object.writeHttpMetadata(headers);
          headers.set('etag', object.httpEtag);
          headers.set('Accept-Ranges', 'bytes');
          headers.set('Content-Type', object.httpMetadata?.contentType || mimeType);
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');

          if (!('body' in object) || !object.body) {
            return new Response(null, { status: 304, headers });
          }

          // Handle R2 partial response
          if ('range' in object && object.range) {
            const r = object.range as { offset: number; length: number };
            const start = r.offset;
            const end = r.offset + r.length - 1;
            const total = object.size;
            headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
            headers.set('Content-Length', r.length.toString());

            return new Response(object.body, {
              status: 206,
              statusText: 'Partial Content',
              headers,
            });
          }

          headers.set('Content-Length', object.size.toString());
          return new Response(object.body, { status: 200, headers });
        }

        // Non-range request (Full file)
        const object = await env.WAVEN_BUCKET.get(key, { onlyIf: request.headers });

        if (!object) {
          return new Response(JSON.stringify({ error: 'Audio object not found in R2 bucket' }), {
            status: 404,
            headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
          });
        }

        const headers = corsHeaders(env);
        object.writeHttpMetadata(headers);
        headers.set('etag', object.httpEtag);
        headers.set('Accept-Ranges', 'bytes');
        headers.set('Content-Type', object.httpMetadata?.contentType || mimeType);
        headers.set('Content-Length', object.size.toString());
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');

        if (!('body' in object) || !object.body) {
          return new Response(null, { status: 304, headers });
        }

        return new Response(object.body, { status: 200, headers });
      } catch (err: any) {
        return new Response(
          JSON.stringify({ error: 'Streaming error', message: err?.message || String(err) }),
          { status: 500, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      }
    }

    // Artwork delivery endpoint: /api/artwork/:key or /artwork/:key
    if (pathname.startsWith('/api/artwork/') || pathname.startsWith('/artwork/')) {
      const prefix = pathname.startsWith('/api/artwork/') ? '/api/artwork/' : '/artwork/';
      const rawKey = pathname.substring(prefix.length);
      const key = decodeURIComponent(rawKey);

      if (!key) {
        return new Response(JSON.stringify({ error: 'Missing artwork key' }), {
          status: 400,
          headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
        });
      }

      try {
        const object = await env.WAVEN_BUCKET.get(key);
        if (!object) {
          return new Response(JSON.stringify({ error: 'Artwork not found in R2 bucket' }), {
            status: 404,
            headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
          });
        }

        const mimeType = getImageMimeType(key, object.httpMetadata?.contentType);
        const headers = corsHeaders(env);
        object.writeHttpMetadata(headers);
        headers.set('etag', object.httpEtag);
        headers.set('Content-Type', mimeType);
        headers.set('Content-Length', object.size.toString());
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');

        if (!('body' in object) || !object.body) {
          return new Response(null, { status: 304, headers });
        }

        return new Response(object.body, { status: 200, headers });

      } catch (err: any) {
        return new Response(
          JSON.stringify({ error: 'Artwork delivery error', message: err?.message || String(err) }),
          { status: 500, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      }
    }

    // Authorized Upload endpoint: POST /api/upload
    if (request.method === 'POST' && pathname === '/api/upload') {
      if (!isAuthorizedAdmin(request, env)) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized: Admin authorization key required' }),
          { status: 401, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      }

      try {
        const contentType = request.headers.get('Content-Type') || '';
        if (!contentType.includes('multipart/form-data')) {
          return new Response(
            JSON.stringify({ error: 'Expected multipart/form-data content type' }),
            { status: 400, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
          );
        }

        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        const uploadType = (formData.get('type') as string) || 'audio'; // 'audio' | 'artwork'

        if (!file) {
          return new Response(JSON.stringify({ error: 'No file provided in form data' }), {
            status: 400,
            headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
          });
        }

        const timestamp = Date.now();
        const originalName = sanitizeKey(file.name || 'uploaded_media');

        // Validation for Audio
        if (uploadType === 'audio') {
          const allowedAudioExtensions = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac'];
          const lowerName = originalName.toLowerCase();
          const isValidExt = allowedAudioExtensions.some((ext) => lowerName.endsWith(ext));

          if (!isValidExt) {
            return new Response(
              JSON.stringify({
                error: 'Invalid audio format. WAVEN R2 supports MP3, WAV, and M4A audio files.',
              }),
              { status: 400, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
            );
          }

          // Size limit: 75MB
          if (file.size > 75 * 1024 * 1024) {
            return new Response(
              JSON.stringify({ error: 'Audio file exceeds the maximum 75MB limit.' }),
              { status: 400, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
            );
          }

          const key = `audio/${timestamp}-${originalName}`;
          const mimeType = getAudioMimeType(originalName, file.type);

          await env.WAVEN_BUCKET.put(key, file.stream(), {
            httpMetadata: {
              contentType: mimeType,
              cacheControl: 'public, max-age=31536000, immutable',
            },
            customMetadata: {
              uploadedAt: timestamp.toString(),
              originalName: file.name,
              size: file.size.toString(),
            },
          });

          const origin = url.origin;
          const streamUrl = `${origin}/api/stream/${encodeURIComponent(key)}`;

          return new Response(
            JSON.stringify({
              success: true,
              key,
              streamUrl,
              mimeType,
              size: file.size,
              originalName: file.name,
              uploadedAt: timestamp,
            }),
            { status: 201, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
          );
        }

        // Validation for Artwork
        if (uploadType === 'artwork') {
          const allowedImgExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
          const lowerName = originalName.toLowerCase();
          const isValidExt = allowedImgExtensions.some((ext) => lowerName.endsWith(ext));

          if (!isValidExt) {
            return new Response(
              JSON.stringify({
                error: 'Invalid artwork format. Supported formats: JPG, PNG, and WebP.',
              }),
              { status: 400, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
            );
          }

          // Size limit: 15MB
          if (file.size > 15 * 1024 * 1024) {
            return new Response(
              JSON.stringify({ error: 'Artwork file exceeds the maximum 15MB limit.' }),
              { status: 400, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
            );
          }

          const key = `artwork/${timestamp}-${originalName}`;
          const mimeType = getImageMimeType(originalName, file.type);

          await env.WAVEN_BUCKET.put(key, file.stream(), {
            httpMetadata: {
              contentType: mimeType,
              cacheControl: 'public, max-age=31536000, immutable',
            },
            customMetadata: {
              uploadedAt: timestamp.toString(),
              originalName: file.name,
              size: file.size.toString(),
            },
          });

          const origin = url.origin;
          const artworkUrl = `${origin}/api/artwork/${encodeURIComponent(key)}`;

          return new Response(
            JSON.stringify({
              success: true,
              key,
              artworkUrl,
              mimeType,
              size: file.size,
              originalName: file.name,
              uploadedAt: timestamp,
            }),
            { status: 201, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
          );
        }

        return new Response(
          JSON.stringify({ error: "Invalid upload type. Must be 'audio' or 'artwork'." }),
          { status: 400, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      } catch (err: any) {
        return new Response(
          JSON.stringify({ error: 'Upload failed', message: err?.message || String(err) }),
          { status: 500, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      }
    }

    // Delete track object from R2: DELETE /api/tracks/:audioKey
    if (request.method === 'DELETE' && (pathname.startsWith('/api/tracks/') || pathname.startsWith('/tracks/'))) {
      if (!isAuthorizedAdmin(request, env)) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized: Admin authorization key required' }),
          { status: 401, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      }

      const prefix = pathname.startsWith('/api/tracks/') ? '/api/tracks/' : '/tracks/';
      const rawKey = pathname.substring(prefix.length);
      const audioKey = decodeURIComponent(rawKey);

      if (!audioKey) {
        return new Response(JSON.stringify({ error: 'Missing track audio key' }), {
          status: 400,
          headers: corsHeaders(env, { 'Content-Type': 'application/json' }),
        });
      }

      try {
        await env.WAVEN_BUCKET.delete(audioKey);

        // Also check if artworkKey was passed as query param to clean up associated artwork
        const artworkKey = url.searchParams.get('artworkKey');
        if (artworkKey) {
          await env.WAVEN_BUCKET.delete(artworkKey);
        }

        return new Response(
          JSON.stringify({
            success: true,
            deletedAudioKey: audioKey,
            deletedArtworkKey: artworkKey || null,
          }),
          { status: 200, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      } catch (err: any) {
        return new Response(
          JSON.stringify({ error: 'Deletion failed', message: err?.message || String(err) }),
          { status: 500, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
        );
      }
    }

    // 404 Fallback
    return new Response(
      JSON.stringify({ error: 'Not Found', path: pathname }),
      { status: 404, headers: corsHeaders(env, { 'Content-Type': 'application/json' }) }
    );
  },
};
