# WAVEN — Apple Liquid Glass Music Streaming

WAVEN is an immersive, high-fidelity music streaming web application designed with an **Apple Liquid Glass** design aesthetic (frosted glass surfaces, specular highlights, dark titanium backgrounds, and dynamic ambient artwork illumination).

WAVEN uses **Cloudflare R2** object storage for dedicated, high-fidelity music streaming and **Firebase Firestore** for catalog metadata, publication status, favorites, and playlist synchronization.

---

## Architecture Overview

```
                                    ┌────────────────────────┐
                                    │     Cloudflare R2      │
                                    │    Bucket: "waven"     │
                                    └───────────▲────────────┘
                                                │ Binding: WAVEN_BUCKET
                                                │ (Audio + Artwork Objects)
                                                ▼
┌────────────────────────┐          ┌────────────────────────┐
│     WAVEN Frontend     │ ◄──────► │   Cloudflare Worker    │
│ (React + Vite + TS)    │          │  (Audio Stream Gateway) │
│ - Apple Liquid Glass   │          └────────────────────────┘
│ - HTML5 Audio Engine   │
│ - Admin Track Manager  │
└───────────┬────────────┘
            │
            │ Track Metadata & User Playlists
            ▼
┌────────────────────────┐
│   Firebase Firestore   │
│  - Collection: tracks  │
│  - Favorites & Playlists│
└────────────────────────┘
```

---

## Features

### 1. Cloudflare R2 Music Storage
- **Bucket**: `waven`
- **Worker Binding**: `WAVEN_BUCKET`
- **Authorized Audio Streaming**: Serves audio files with HTTP range requests (`Range: bytes=start-end`), responding with `206 Partial Content` for seekable scrubbing in the browser.
- **Artwork Delivery**: Serves album cover images with immutable HTTP caching headers.
- **Admin Track Manager**:
  - Drag-and-drop audio uploads (MP3, WAV, M4A with file type and size validation up to 75MB).
  - Drag-and-drop artwork uploads (JPG, PNG, WebP with live glass preview).
  - Real-time upload percentage progress bar and status feedback.
  - Automatic audio duration detection using the browser audio engine.
  - Publish / Unpublish toggle (`published` vs `draft`).
  - Delete tracks (removes both from Cloudflare R2 and Firestore).
- **Server-Side Security**: R2 access keys are never exposed in frontend code. Client requests use an authorized admin API key (`x-admin-key`).

### 2. Firebase Firestore Catalog & Auth
- **Firestore Metadata**:
  - Title, Artist, Album, Genre, Language
  - Artwork path / URL & Audio object key
  - Duration in seconds
  - Publication status (`published` | `draft`)
  - Upload timestamp & Owner UID
- **Security Rules**: [`firestore.rules`](./firestore.rules) allows public read for published tracks and restricts catalog mutations to authorized administrators.
- **Favorites & Playlists**: Persists user playlists and favorites in Firestore with local storage fallback.

### 3. Apple Liquid Glass Music Player
- Global single-engine HTML5 audio player.
- Controls: Play, pause, previous, next, seek/progress bar, volume/mute, shuffle, repeat modes (`off`, `all`, `one`), dynamic queue management.
- Dynamic ambient background lighting that shifts hue and luminosity to match the active track's album artwork.
- Desktop floating glass player, expandable mini-mode, and responsive mobile bottom sheet.

### 4. Local User Audio Support
- Drag-and-drop local audio files (MP3, WAV, FLAC, M4A, OGG) for instant private listening.
- Direct audio stream URLs for custom internet streams.
- Manual upload support for any language, including Tamil tracks, organized directly in the user library.

---

## Configuration & Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Environment file (`.env`):

```env
# Cloudflare R2 Worker Gateway URL
# Leave empty for local fallback, or paste your deployed Worker URL:
VITE_R2_WORKER_URL=https://waven-r2-worker.<your-subdomain>.workers.dev

# Admin Secret API Key (must match ADMIN_API_KEY in worker/wrangler.toml)
VITE_R2_ADMIN_KEY=waven-admin-secret-key-change-me

# Firebase Configuration (Optional for live Firestore sync)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

---

## Cloudflare Worker Setup & Deployment

The Cloudflare Worker source code is located in the [`worker/`](./worker) directory.

### 1. Prerequisites
Ensure you have Wrangler installed:
```bash
npm install -g wrangler
# or use npx wrangler
```

Authenticate with Cloudflare:
```bash
npx wrangler login
```

### 2. Verify or Create R2 Bucket
If not already created, create the `waven` R2 bucket:
```bash
npx wrangler r2 bucket create waven
```

### 3. Review `worker/wrangler.toml`
```toml
name = "waven-r2-worker"
main = "src/index.ts"
compatibility_date = "2024-04-01"

[[r2_buckets]]
binding = "WAVEN_BUCKET"
bucket_name = "waven"

[vars]
ADMIN_API_KEY = "waven-admin-secret-key-change-me"
CORS_ALLOW_ORIGIN = "*"
```

### 4. Deploy the Worker
```bash
cd worker
npm install
npx wrangler deploy
```

Once deployed, copy your worker URL (e.g. `https://waven-r2-worker.<subdomain>.workers.dev`) into `.env` under `VITE_R2_WORKER_URL` or enter it directly in the app via **R2 Admin > Worker Settings**.

---

## Local Development & Production Build

### Install Dependencies
```bash
npm install
```

### Start Dev Server
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Verify Production Build
```bash
npm run build
```
Validates TypeScript typings with `tsc` and creates the optimized Vite bundle in `dist/`.
