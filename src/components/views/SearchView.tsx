import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Music2, RefreshCw, ExternalLink, Sparkles } from 'lucide-react';
import { TRACKS, ALBUMS } from '../../data/mockMusic';
import { TrackList } from '../home/TrackList';
import { AlbumGallery } from '../home/AlbumGallery';
import { Album, Track } from '../../types/music';
import { useAudio } from '../../context/AudioContext';
import { searchSpotifyCatalog, convertSpotifyTrackToWaven, convertSpotifyAlbumToWaven } from '../../services/spotify';

interface SearchViewProps {
  onSelectAlbum: (album: Album) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onSelectAlbum }) => {
  const { isSpotifyConnected, openInSpotify, playTrack } = useAudio();
  const [query, setQuery] = useState('');
  const [catalogSource, setCatalogSource] = useState<'all' | 'waven' | 'spotify'>('all');
  const [selectedTag, setSelectedTag] = useState<string>('All');

  // Spotify remote search state
  const [spotifyTracks, setSpotifyTracks] = useState<Track[]>([]);
  const [spotifyAlbums, setSpotifyAlbums] = useState<Album[]>([]);
  const [isSearchingSpotify, setIsSearchingSpotify] = useState(false);
  const [spotifySearchNotice, setSpotifySearchNotice] = useState<string | null>(null);

  const tags = ['All', 'Spatial Audio', 'Ambient', 'Neo-Classical', 'Electronic'];

  // Debounced search for Spotify catalog
  useEffect(() => {
    if (!query.trim() || catalogSource === 'waven') {
      setSpotifyTracks([]);
      setSpotifyAlbums([]);
      setSpotifySearchNotice(null);
      return;
    }

    if (!isSpotifyConnected) {
      if (catalogSource === 'spotify') {
        setSpotifySearchNotice('Connect Spotify to search Spotify’s 100M+ global music catalog.');
      }
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingSpotify(true);
      setSpotifySearchNotice(null);
      try {
        // February 2026 Developer Policy: Max limit is 10
        const res = await searchSpotifyCatalog(query.trim(), 10);
        const tracks = (res.tracks || []).map((t) => convertSpotifyTrackToWaven(t));
        const albums = (res.albums || []).map((a) => convertSpotifyAlbumToWaven(a));
        setSpotifyTracks(tracks);
        setSpotifyAlbums(albums);
      } catch (err: any) {
        console.warn('Spotify search error:', err);
        setSpotifySearchNotice(err.message || 'Unable to search Spotify catalog.');
      } finally {
        setIsSearchingSpotify(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, catalogSource, isSpotifyConnected]);

  // WAVEN local filtering
  const filteredLocalTracks = useMemo(() => {
    if (catalogSource === 'spotify') return [];
    return TRACKS.filter((track) => {
      const matchesQuery =
        track.title.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.toLowerCase().includes(query.toLowerCase()) ||
        track.album.toLowerCase().includes(query.toLowerCase()) ||
        track.genre.toLowerCase().includes(query.toLowerCase());

      if (!matchesQuery) return false;

      if (selectedTag === 'All') return true;
      if (selectedTag === 'Spatial Audio') return track.spatialAudio;
      return track.genre.toLowerCase().includes(selectedTag.toLowerCase());
    });
  }, [query, selectedTag, catalogSource]);

  const filteredLocalAlbums = useMemo(() => {
    if (catalogSource === 'spotify') return [];
    if (!query) return ALBUMS;
    return ALBUMS.filter(
      (a) =>
        a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.artist.toLowerCase().includes(query.toLowerCase()) ||
        a.genre.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, catalogSource]);

  // Combined tracks
  const combinedTracks = useMemo(() => {
    if (catalogSource === 'spotify') return spotifyTracks;
    if (catalogSource === 'waven') return filteredLocalTracks;
    return [...filteredLocalTracks, ...spotifyTracks];
  }, [catalogSource, filteredLocalTracks, spotifyTracks]);

  const combinedAlbums = useMemo(() => {
    if (catalogSource === 'spotify') return spotifyAlbums;
    if (catalogSource === 'waven') return filteredLocalAlbums;
    return [...filteredLocalAlbums, ...spotifyAlbums];
  }, [catalogSource, filteredLocalAlbums, spotifyAlbums]);

  return (
    <div className="space-y-8 pb-28 pt-2">
      {/* Header & Glass Search Bar */}
      <div className="max-w-2xl mx-auto space-y-4 text-center px-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F7] tracking-tight font-['Outfit']">
          Search
        </h1>
        <p className="text-sm text-[#989AA3]">
          Explore WAVEN originals and synchronized Spotify catalog items
        </p>

        {/* Source Catalog Toggle */}
        <div className="flex items-center justify-center gap-1.5 p-1 rounded-full bg-white/[0.04] border border-white/10 w-fit mx-auto mt-4 backdrop-blur-xl">
          <button
            onClick={() => setCatalogSource('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              catalogSource === 'all'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-[#989AA3] hover:text-white'
            }`}
          >
            All Catalogs
          </button>

          <button
            onClick={() => setCatalogSource('waven')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              catalogSource === 'waven'
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-[#989AA3] hover:text-white'
            }`}
          >
            WAVEN Exclusives
          </button>

          <button
            onClick={() => setCatalogSource('spotify')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              catalogSource === 'spotify'
                ? 'bg-[#1DB954] text-black font-semibold shadow-sm'
                : 'text-[#989AA3] hover:text-[#1DB954]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.495 17.305c-.216.353-.675.466-1.028.25-2.817-1.722-6.36-2.112-10.536-1.157-.404.093-.808-.163-.9-.567-.093-.404.163-.808.567-.9 4.57-1.045 8.49-.607 11.647 1.346.353.216.466.675.25 1.028zm1.468-3.26c-.272.441-.849.582-1.29.31-3.225-1.982-8.14-2.556-11.956-1.398-.499.151-1.03-.136-1.181-.635-.151-.499.136-1.03.635-1.181 4.364-1.325 9.774-.683 13.482 1.594.441.272.582.849.31 1.29zm.126-3.41c-3.867-2.296-10.25-2.508-13.94-1.388-.593.18-1.223-.159-1.403-.752-.18-.593.159-1.223.752-1.403 4.24-1.288 11.292-1.039 15.753 1.61.533.316.708 1.011.392 1.544-.316.533-1.011.708-1.544.392z" />
            </svg>
            <span>Spotify Catalog</span>
          </button>
        </div>

        {/* Floating Glass Search Input */}
        <div className="relative group mt-4">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-[#989AA3] group-focus-within:text-white transition-colors">
            {isSearchingSpotify ? (
              <RefreshCw className="w-5 h-5 animate-spin text-[#1DB954]" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              catalogSource === 'spotify'
                ? 'Search Spotify tracks, artists, and albums (Feb 2026 Web API)...'
                : 'Search tracks, artists, albums across WAVEN & Spotify...'
            }
            className="w-full pl-12 pr-12 py-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.12] border border-white/15 focus:border-white/40 text-sm text-[#F5F5F7] placeholder-[#989AA3]/60 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.2)] focus:outline-none transition-all duration-200"
          />

          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-4 flex items-center text-[#989AA3] hover:text-[#F5F5F7]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Tags */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedTag === tag
                  ? 'bg-white text-[#08090C] font-semibold'
                  : 'bg-white/[0.05] text-[#989AA3] hover:text-[#F5F5F7] hover:bg-white/[0.1] border border-white/5'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Notice / Informational State */}
      {spotifySearchNotice && (
        <div className="p-4 rounded-2xl bg-[#1DB954]/10 border border-[#1DB954]/25 text-xs text-[#1DB954] max-w-xl mx-auto text-center backdrop-blur-xl">
          {spotifySearchNotice}
        </div>
      )}

      {/* Results Section */}
      <div className="space-y-8">
        {combinedTracks.length > 0 ? (
          <div>
            <TrackList
              tracks={combinedTracks}
              title={`Tracks (${combinedTracks.length})`}
              subtitle={query ? `Results matching "${query}"` : undefined}
            />

            {combinedAlbums.length > 0 && (
              <div className="mt-8">
                <AlbumGallery
                  title={`Albums (${combinedAlbums.length})`}
                  albums={combinedAlbums}
                  onSelectAlbum={onSelectAlbum}
                />
              </div>
            )}
          </div>
        ) : (
          !isSearchingSpotify && (
            <div className="p-16 text-center rounded-[28px] bg-white/[0.03] border border-white/10 backdrop-blur-xl max-w-lg mx-auto">
              <Music2 className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[#F5F5F7]">No results found</h3>
              <p className="text-xs text-[#989AA3] mt-1">
                {query
                  ? 'Try searching with another term or switch your catalog filter.'
                  : 'Type a query to search across WAVEN and Spotify.'}
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
