/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ConverterSearchBar } from './components/ConverterSearchBar';
import { LiquidWaveBackdrop } from './components/LiquidWaveBackdrop';
import { NowPlayingPanel } from './components/NowPlayingPanel';
import { PlaylistQueuePanel } from './components/PlaylistQueuePanel';
import { GamesView } from './components/GamesView';
import { MoviesView } from './components/MoviesView';
import { SocialHubView } from './components/SocialHubView';
import { SafeCoverOverlay } from './components/SafeCoverOverlay';
import { DEFAULT_GLASS_CONFIG, SettingsView } from './components/SettingsView';
import {
  SearchHistoryState,
  SearchTabMode,
  SearchTabView,
} from './components/SearchTabView';
import {
  AiCuratorView,
  BrowserView,
  LibraryView,
  ViewTxtModal,
} from './components/TabViews';
import { TopNav } from './components/TopNav';
import {
  CURATED_PLAYLISTS,
  parseDurationToSeconds,
  parseTextOrCsvToTracks,
  STARTER_PLAYLIST,
} from './data/starterMix';
import {
  AppSettings,
  ChannelDetails,
  ChannelTab,
  NavTab,
  PlaybackMode,
  Playlist,
  SearchFilter,
  SearchResult,
  Track,
} from './types/media';

const LIBRARY_KEY = 'glasswave_library_v1';
const SETTINGS_KEY = 'glasswave_settings_v1';
const SEARCH_HISTORY_KEY = 'glasswave_search_history_v1';

const DEFAULT_SETTINGS: AppSettings = {
  defaultMode: 'direct',
  adBlockEnabled: true,
  sponsorBlockEnabled: true,
  autoplayNext: true,
  ambientWaves: true,
  appearanceMode: 'dark',
  surfaceEngine: 'liquid',
  glassConfig: DEFAULT_GLASS_CONFIG,
  backgroundPreset: 'prism-horizon',
  customWallpaperUrl: '',
  fontStyle: 'jakarta',
  fontSize: 'default',
  disguiseMode: 'classroom',
  cloakOnBailOnly: true,
  customDisguiseTitle: 'Study Notes & Workspace',
  customDisguiseUrl: 'https://docs.google.com/',
};

const FONT_CSS_MAP: Record<AppSettings['fontStyle'], string> = {
  jakarta: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  dmsans: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  bricolage: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
  lexend: '"Lexend", ui-sans-serif, system-ui, sans-serif',
  merriweather: '"Merriweather", Georgia, serif',
  jetbrains: '"JetBrains Mono", ui-monospace, monospace',
  fredoka: '"Fredoka", ui-sans-serif, system-ui, sans-serif',
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        glassConfig: {
          ...DEFAULT_GLASS_CONFIG,
          ...(parsed.glassConfig || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [savedPlaylists, setSavedPlaylists] = useState<Playlist[]>(() => {
    try {
      const raw = localStorage.getItem(LIBRARY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [activePlaylist, setActivePlaylist] = useState<Playlist>(STARTER_PLAYLIST);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>(
    settings.defaultMode
  );

  // Converter & Search states
  const [isConverting, setIsConverting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTabMode, setSearchTabMode] = useState<SearchTabMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeChannel, setActiveChannel] = useState<ChannelDetails | null>(
    null
  );
  const [isChannelLoading, setIsChannelLoading] = useState(false);
  const [channelError, setChannelError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryState>(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (!raw) return { queries: [], played: [] };
      const parsed = JSON.parse(raw);
      return {
        queries: Array.isArray(parsed.queries) ? parsed.queries : [],
        played: Array.isArray(parsed.played) ? parsed.played : [],
      };
    } catch {
      return { queries: [], played: [] };
    }
  });
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [browserUrl, setBrowserUrl] = useState<string | undefined>(undefined);
  const [viewTxtOpen, setViewTxtOpen] = useState(false);
  const [bailActive, setBailActive] = useState(false);

  const showNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  // Apply live Appearance, Glass Surface Engine, Typography, and Tab Disguiser
  useEffect(() => {
    const root = document.documentElement;
    const g = settings.glassConfig;

    root.classList.toggle('light', settings.appearanceMode === 'light');
    root.classList.toggle('dark', settings.appearanceMode === 'dark');

    root.style.setProperty('--gw-blur', `${g.blur}px`);
    root.style.setProperty('--gw-radius', `${g.cornerRadius}px`);
    root.style.setProperty('--gw-opacity', `${g.opacity}`);
    root.style.setProperty('--gw-sat', `${Math.round(g.saturation * 100)}%`);
    root.style.setProperty('--gw-bright', `${(1 + g.brightness).toFixed(2)}`);
    root.style.setProperty('--gw-edge', `${g.edgeHighlight}`);
    root.style.setProperty('--gw-specular', `${g.specular}`);
    root.style.setProperty('--gw-shadow-op', `${g.shadowOpacity}`);
    root.style.setProperty('--gw-shadow-spread', `${g.shadowSpread}px`);
    root.style.setProperty(
      '--gw-font-family',
      FONT_CSS_MAP[settings.fontStyle] || FONT_CSS_MAP.jakarta
    );

    root.style.fontSize =
      settings.fontSize === 'compact'
        ? '14.5px'
        : settings.fontSize === 'large'
        ? '17.5px'
        : '16px';

    const shouldCloakTitle =
      bailActive || (!settings.cloakOnBailOnly && settings.disguiseMode !== 'off');

    if (shouldCloakTitle && settings.disguiseMode !== 'off') {
      if (settings.disguiseMode === 'classroom') {
        document.title = 'Home - Classroom';
      } else if (settings.disguiseMode === 'newtab') {
        document.title = 'New Tab';
      } else {
        document.title = settings.customDisguiseTitle || 'Study Notes';
      }
    } else {
      document.title = 'GlassWave — Liquid-Glass Music & Media Hub';
    }
  }, [settings, bailActive]);

  useEffect(() => {
    if (!bailActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBailActive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bailActive]);

  useEffect(() => {
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(savedPlaylists));
    } catch {
      // ignore storage quota errors
    }
  }, [savedPlaylists]);

  useEffect(() => {
    try {
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(searchHistory));
    } catch {
      // ignore storage quota errors
    }
  }, [searchHistory]);

  const currentTrack =
    currentTrackIndex !== null && activePlaylist.tracks[currentTrackIndex]
      ? activePlaylist.tracks[currentTrackIndex]
      : null;

  // Auto-resolve YouTube video ID when playing an imported/AI track lacking youtubeId
  useEffect(() => {
    if (!currentTrack || currentTrack.youtubeId || !currentTrack.youtubeQuery) {
      return;
    }

    let cancelled = false;
    const resolveId = async () => {
      try {
        const res = await fetch(
          `/api/youtube/search?q=${encodeURIComponent(
            currentTrack.youtubeQuery || `${currentTrack.artist} ${currentTrack.title}`
          )}&filter=music`
        );
        if (!res.ok) return;
        const data = await res.json();
        const firstId = data.results?.[0]?.id;
        if (firstId && !cancelled) {
          setActivePlaylist((prev) => ({
            ...prev,
            tracks: prev.tracks.map((t) =>
              t.id === currentTrack.id ? { ...t, youtubeId: firstId } : t
            ),
          }));
        }
      } catch {
        // stay in Direct Audio mode gracefully
      }
    };

    resolveId();
    return () => {
      cancelled = true;
    };
  }, [currentTrack]);

  // Playback progress ticker
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev + 1 >= currentTrack.durationSeconds) {
          if (settings.autoplayNext && activePlaylist.tracks.length > 0) {
            const nextIdx =
              currentTrackIndex !== null
                ? (currentTrackIndex + 1) % activePlaylist.tracks.length
                : 0;
            setCurrentTrackIndex(nextIdx);
            return 0;
          }
          setIsPlaying(false);
          return currentTrack.durationSeconds;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    currentTrack,
    currentTrackIndex,
    activePlaylist.tracks.length,
    settings.autoplayNext,
  ]);

  const handleSelectTrack = (_track: Track, index: number) => {
    setCurrentTrackIndex(index);
    setElapsedSeconds(0);
    setIsPlaying(true);
  };

  const handlePlayAll = () => {
    if (activePlaylist.tracks.length === 0) return;
    setCurrentTrackIndex(0);
    setElapsedSeconds(0);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (activePlaylist.tracks.length === 0) return;
    const prevIdx =
      currentTrackIndex === null || currentTrackIndex === 0
        ? activePlaylist.tracks.length - 1
        : currentTrackIndex - 1;
    setCurrentTrackIndex(prevIdx);
    setElapsedSeconds(0);
    setIsPlaying(true);
  };

  const handleNext = () => {
    if (activePlaylist.tracks.length === 0) return;
    const nextIdx =
      currentTrackIndex === null
        ? 0
        : (currentTrackIndex + 1) % activePlaylist.tracks.length;
    setCurrentTrackIndex(nextIdx);
    setElapsedSeconds(0);
    setIsPlaying(true);
  };

  const handleConvertUrl = async (url: string) => {
    setIsConverting(true);
    try {
      // Check if user pasted raw multi-line tracklist directly
      if (url.includes('\n') || (!url.startsWith('http') && url.includes(' - '))) {
        const parsed = parseTextOrCsvToTracks(url);
        if (parsed.length > 0) {
          setActivePlaylist({
            id: `converted-${Date.now()}`,
            name: 'Converted Tracklist',
            subtitle: `${parsed.length} tracks parsed from text`,
            tracks: parsed,
          });
          setCurrentTrackIndex(0);
          setElapsedSeconds(0);
          setIsPlaying(true);
          setActiveTab('discover');
          showNotice(`Loaded ${parsed.length} tracks into queue.`);
          return;
        }
      }

      const res = await fetch('/api/playlist/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: url }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not convert link.');
      }

      if (data.rawText) {
        const parsed = parseTextOrCsvToTracks(data.rawText);
        setActivePlaylist({
          id: `txt-${Date.now()}`,
          name: 'Imported .txt Playlist',
          subtitle: `${parsed.length} tracks loaded`,
          tracks: parsed,
        });
      } else {
        const tracks: Track[] = (data.tracks || []).map((t: any, i: number) => ({
          id: t.id || `conv-${Date.now()}-${i}`,
          title: t.title,
          artist: t.artist || 'Unknown Artist',
          duration: t.duration || '3:40',
          durationSeconds: parseDurationToSeconds(t.duration || '3:40'),
          youtubeId: t.youtubeId,
          youtubeQuery: t.youtubeId ? undefined : `${t.artist} ${t.title}`,
        }));

        setActivePlaylist({
          id: `conv-${Date.now()}`,
          name: data.name || 'Converted Queue',
          subtitle: data.subtitle || 'Converted playlist stream',
          tracks,
        });

        if (tracks.some((t) => t.youtubeId) && playbackMode === 'direct') {
          setPlaybackMode('nocookie');
        }
      }

      setCurrentTrackIndex(0);
      setElapsedSeconds(0);
      setIsPlaying(true);
      setActiveTab('discover');
      showNotice('Playlist converted and queued for playback.');
    } catch (err: unknown) {
      showNotice(
        err instanceof Error ? err.message : 'Unable to convert that URL.'
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const parsed = parseTextOrCsvToTracks(content);
      if (parsed.length === 0) {
        showNotice('No valid tracks found in uploaded file.');
        return;
      }
      const cleanName = file.name.replace(/\.(csv|txt)$/i, '');
      setActivePlaylist({
        id: `file-${Date.now()}`,
        name: cleanName || 'Exportify Import',
        subtitle: `${parsed.length} tracks imported from ${file.name}`,
        tracks: parsed,
      });
      setCurrentTrackIndex(0);
      setElapsedSeconds(0);
      setIsPlaying(true);
      setActiveTab('discover');
      showNotice(`Imported ${parsed.length} tracks from ${file.name}.`);
    };
    reader.readAsText(file);
  };

  const handleDownloadTxt = () => {
    const txt = activePlaylist.tracks
      .map((t, idx) => `${idx + 1}. ${t.artist} - ${t.title} (${t.duration})`)
      .join('\n');
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePlaylist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSearchYouTube = async (query: string, filter: SearchFilter) => {
    const mappedMode: SearchTabMode =
      filter === 'videos' ||
      filter === 'playlists' ||
      filter === 'channels' ||
      filter === 'shorts'
        ? filter
        : 'all';

    setActiveChannel(null);
    setChannelError(null);
    setSearchTabMode(mappedMode);
    setSearchQuery(query);
    setActiveTab('search');
    setIsSearching(true);
    setSearchError(null);

    setSearchHistory((prev) => ({
      ...prev,
      queries: [
        { query, filter, timestamp: Date.now() },
        ...prev.queries.filter(
          (q) =>
            !(
              q.query.toLowerCase() === query.toLowerCase() &&
              q.filter === filter
            )
        ),
      ].slice(0, 12),
    }));

    try {
      const res = await fetch(
        `/api/youtube/search?q=${encodeURIComponent(query)}&filter=${encodeURIComponent(
          filter
        )}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Search unavailable.');
      }
      setSearchResults(data.results || []);
    } catch (err: unknown) {
      setSearchError(
        err instanceof Error ? err.message : 'Unable to reach search endpoint.'
      );
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleBrowseChannel = async (
    channel: SearchResult,
    tab: ChannelTab = 'videos'
  ) => {
    setActiveTab('search');
    setIsChannelLoading(true);
    setChannelError(null);
    setActiveChannel((prev) => ({
      id: channel.id,
      title: channel.title,
      handle: channel.handle || prev?.handle,
      subscribers: channel.views || prev?.subscribers,
      description: channel.description || prev?.description,
      avatar: channel.thumbnail || prev?.avatar || '',
      banner: prev?.id === channel.id ? prev.banner : undefined,
      tab,
      items: [],
    }));

    try {
      const params = new URLSearchParams({
        id: channel.id,
        tab,
      });
      if (channel.handle) {
        params.set('handle', channel.handle);
      }
      const res = await fetch(`/api/youtube/channel?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not load channel.');
      }
      setActiveChannel({
        id: data.id || channel.id,
        title: data.title || channel.title,
        handle: data.handle || channel.handle,
        subscribers: data.subscribers || channel.views,
        description: data.description || channel.description,
        avatar: data.avatar || channel.thumbnail,
        banner: data.banner || undefined,
        tab: data.tab || tab,
        items: data.items || [],
      });
    } catch (err: unknown) {
      setChannelError(
        err instanceof Error ? err.message : 'Unable to browse channel.'
      );
    } finally {
      setIsChannelLoading(false);
    }
  };

  const handlePlaySearchResult = (video: SearchResult) => {
    const newTrack: Track = {
      id: `yt-${video.id}-${Date.now()}`,
      title: video.title,
      artist: video.channel,
      duration: video.duration,
      durationSeconds: parseDurationToSeconds(video.duration),
      youtubeId: video.id,
    };

    const nextTracks = [newTrack, ...activePlaylist.tracks];
    setActivePlaylist({
      ...activePlaylist,
      tracks: nextTracks,
    });
    setCurrentTrackIndex(0);
    setElapsedSeconds(0);
    setPlaybackMode('nocookie');
    setIsPlaying(true);

    setSearchHistory((prev) => ({
      ...prev,
      played: [video, ...prev.played.filter((p) => p.id !== video.id)].slice(
        0,
        16
      ),
    }));
  };

  const handleQueueSearchResult = (video: SearchResult) => {
    const newTrack: Track = {
      id: `yt-${video.id}-${Date.now()}`,
      title: video.title,
      artist: video.channel,
      duration: video.duration,
      durationSeconds: parseDurationToSeconds(video.duration),
      youtubeId: video.id,
    };
    setActivePlaylist((prev) => ({
      ...prev,
      tracks: [...prev.tracks, newTrack],
    }));
    showNotice(`Added "${video.title}" to queue.`);
  };

  const isSavedInLibrary = useMemo(
    () => savedPlaylists.some((pl) => pl.id === activePlaylist.id),
    [savedPlaylists, activePlaylist.id]
  );

  const handleSavePlaylist = () => {
    setSavedPlaylists((prev) => {
      if (prev.some((p) => p.id === activePlaylist.id)) {
        return prev;
      }
      return [
        { ...activePlaylist, createdAt: new Date().toISOString() },
        ...prev,
      ];
    });
    showNotice(`Saved "${activePlaylist.name}" to Library.`);
  };

  const handleLoadPlaylist = (pl: Playlist) => {
    setActivePlaylist(pl);
    setCurrentTrackIndex(0);
    setElapsedSeconds(0);
    setIsPlaying(true);
    setActiveTab('discover');
  };

  const handleReloadStarter = () => {
    setActivePlaylist(STARTER_PLAYLIST);
    setCurrentTrackIndex(null);
    setElapsedSeconds(0);
    setIsPlaying(false);
    showNotice('Starter Queue restored.');
  };

  return (
    <div className="min-h-screen flex flex-col relative isolate pb-12">
      <LiquidWaveBackdrop
        animated={settings.ambientWaves}
        preset={settings.backgroundPreset}
        customWallpaperUrl={settings.customWallpaperUrl}
        appearanceMode={settings.appearanceMode}
      />

      <div className="relative z-10 flex flex-col flex-1">
        <TopNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          appearanceMode={settings.appearanceMode}
          onToggleAppearance={() =>
            setSettings((s) => ({
              ...s,
              appearanceMode: s.appearanceMode === 'dark' ? 'light' : 'dark',
            }))
          }
        />

        <ConverterSearchBar
          onConvertUrl={handleConvertUrl}
          onReloadQueue={handleReloadStarter}
          onOpenViewTxt={() => setViewTxtOpen(true)}
          onImportFile={handleImportFile}
          onSearchYouTube={handleSearchYouTube}
          onOpenShorts={() => handleSearchYouTube('car edit', 'shorts')}
          onOpenForYou={() => {
            setSearchTabMode('foryou');
            setActiveTab('search');
          }}
          isConverting={isConverting}
          isSearching={isSearching}
        />

        {statusNotice && (
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 mt-3">
            <div className="glass-panel rounded-full px-5 py-2 text-xs text-sky-200 inline-flex items-center gap-2 border-sky-400/35">
              <span>{statusNotice}</span>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 mt-5 flex-1">
        {activeTab === 'discover' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <PlaylistQueuePanel
                playlist={activePlaylist}
                currentTrackId={currentTrack?.id || null}
                isPlaying={isPlaying}
                isSaved={isSavedInLibrary}
                onSelectTrack={handleSelectTrack}
                onPlayAll={handlePlayAll}
                onSavePlaylist={handleSavePlaylist}
                onDownloadTxt={handleDownloadTxt}
                onLoadPlaylist={handleLoadPlaylist}
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <NowPlayingPanel
                currentTrack={currentTrack}
                mode={playbackMode}
                isPlaying={isPlaying}
                adBlockEnabled={settings.adBlockEnabled}
                sponsorBlockEnabled={settings.sponsorBlockEnabled}
                elapsedSeconds={elapsedSeconds}
                onModeChange={setPlaybackMode}
                onToggleAdBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    adBlockEnabled: !s.adBlockEnabled,
                  }))
                }
                onToggleSponsorBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    sponsorBlockEnabled: !s.sponsorBlockEnabled,
                  }))
                }
                onTogglePlay={() => {
                  if (!currentTrack && activePlaylist.tracks.length > 0) {
                    handlePlayAll();
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={(sec) => setElapsedSeconds(sec)}
              />
            </div>
          </div>
        )}

        {activeTab === 'search' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <SearchTabView
                mode={searchTabMode}
                onModeChange={(nextMode) => {
                  setActiveChannel(null);
                  setSearchTabMode(nextMode);
                }}
                query={searchQuery}
                results={searchResults}
                isLoading={isSearching}
                errorMessage={searchError}
                history={searchHistory}
                activeChannel={activeChannel}
                isChannelLoading={isChannelLoading}
                channelError={channelError}
                onBrowseChannel={handleBrowseChannel}
                onCloseChannel={() => setActiveChannel(null)}
                onSearch={handleSearchYouTube}
                onPlayVideo={handlePlaySearchResult}
                onQueueVideo={handleQueueSearchResult}
                onLoadPlaylist={handleConvertUrl}
                onClearHistory={() =>
                  setSearchHistory({ queries: [], played: [] })
                }
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <NowPlayingPanel
                currentTrack={currentTrack}
                mode={playbackMode}
                isPlaying={isPlaying}
                adBlockEnabled={settings.adBlockEnabled}
                sponsorBlockEnabled={settings.sponsorBlockEnabled}
                elapsedSeconds={elapsedSeconds}
                onModeChange={setPlaybackMode}
                onToggleAdBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    adBlockEnabled: !s.adBlockEnabled,
                  }))
                }
                onToggleSponsorBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    sponsorBlockEnabled: !s.sponsorBlockEnabled,
                  }))
                }
                onTogglePlay={() => {
                  if (!currentTrack && activePlaylist.tracks.length > 0) {
                    handlePlayAll();
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={(sec) => setElapsedSeconds(sec)}
              />
            </div>
          </div>
        )}

        {activeTab === 'games' && <GamesView />}

        {activeTab === 'movies' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <MoviesView
                adBlockEnabled={settings.adBlockEnabled}
                onToggleAdBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    adBlockEnabled: !s.adBlockEnabled,
                  }))
                }
                onOpenInBrowser={(url) => {
                  setBrowserUrl(url);
                  setActiveTab('browser');
                }}
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <NowPlayingPanel
                currentTrack={currentTrack}
                mode={playbackMode}
                isPlaying={isPlaying}
                adBlockEnabled={settings.adBlockEnabled}
                sponsorBlockEnabled={settings.sponsorBlockEnabled}
                elapsedSeconds={elapsedSeconds}
                onModeChange={setPlaybackMode}
                onToggleAdBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    adBlockEnabled: !s.adBlockEnabled,
                  }))
                }
                onToggleSponsorBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    sponsorBlockEnabled: !s.sponsorBlockEnabled,
                  }))
                }
                onTogglePlay={() => {
                  if (!currentTrack && activePlaylist.tracks.length > 0) {
                    handlePlayAll();
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={(sec) => setElapsedSeconds(sec)}
              />
            </div>
          </div>
        )}

        {activeTab === 'browser' && <BrowserView externalUrl={browserUrl} />}

        {activeTab === 'social' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <SocialHubView
                onOpenInBrowser={(url) => {
                  setBrowserUrl(url);
                  setActiveTab('browser');
                }}
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <NowPlayingPanel
                currentTrack={currentTrack}
                mode={playbackMode}
                isPlaying={isPlaying}
                adBlockEnabled={settings.adBlockEnabled}
                sponsorBlockEnabled={settings.sponsorBlockEnabled}
                elapsedSeconds={elapsedSeconds}
                onModeChange={setPlaybackMode}
                onToggleAdBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    adBlockEnabled: !s.adBlockEnabled,
                  }))
                }
                onToggleSponsorBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    sponsorBlockEnabled: !s.sponsorBlockEnabled,
                  }))
                }
                onTogglePlay={() => {
                  if (!currentTrack && activePlaylist.tracks.length > 0) {
                    handlePlayAll();
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={(sec) => setElapsedSeconds(sec)}
              />
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <AiCuratorView
            onLoadGeneratedPlaylist={(pl) => {
              handleLoadPlaylist(pl);
              showNotice(`Loaded AI mix "${pl.name}".`);
            }}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            savedPlaylists={
              savedPlaylists.length > 0 ? savedPlaylists : CURATED_PLAYLISTS
            }
            onLoadPlaylist={handleLoadPlaylist}
            onDeletePlaylist={(id) =>
              setSavedPlaylists((prev) => prev.filter((p) => p.id !== id))
            }
            onImportRawText={(name, content) => {
              const tracks = parseTextOrCsvToTracks(content);
              if (tracks.length === 0) {
                showNotice('No valid tracks parsed from text.');
                return;
              }
              handleLoadPlaylist({
                id: `raw-${Date.now()}`,
                name,
                subtitle: `${tracks.length} imported tracks`,
                tracks,
              });
            }}
          />
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <SettingsView
                settings={settings}
                onUpdateSettings={setSettings}
                onResetAll={() => {
                  setSettings(DEFAULT_SETTINGS);
                  showNotice('All GlassWave settings reset to defaults.');
                }}
                onTriggerBailCover={() => setBailActive(true)}
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <NowPlayingPanel
                currentTrack={currentTrack}
                mode={playbackMode}
                isPlaying={isPlaying}
                adBlockEnabled={settings.adBlockEnabled}
                sponsorBlockEnabled={settings.sponsorBlockEnabled}
                elapsedSeconds={elapsedSeconds}
                onModeChange={setPlaybackMode}
                onToggleAdBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    adBlockEnabled: !s.adBlockEnabled,
                  }))
                }
                onToggleSponsorBlock={() =>
                  setSettings((s) => ({
                    ...s,
                    sponsorBlockEnabled: !s.sponsorBlockEnabled,
                  }))
                }
                onTogglePlay={() => {
                  if (!currentTrack && activePlaylist.tracks.length > 0) {
                    handlePlayAll();
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={(sec) => setElapsedSeconds(sec)}
              />
            </div>
          </div>
        )}
        </main>
      </div>

      {/* Persistent Mini-Player Bar when navigating away from docked-player tabs */}
      {activeTab !== 'discover' &&
        activeTab !== 'settings' &&
        activeTab !== 'search' &&
        activeTab !== 'movies' &&
        activeTab !== 'social' &&
        currentTrack && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl">
          <div className="glass-panel rounded-full px-5 py-2.5 flex items-center justify-between gap-4 border-sky-400/35">
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className="text-left min-w-0 cursor-pointer"
            >
              <div className="text-xs font-semibold text-white truncate">
                {currentTrack.title}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {currentTrack.artist} · Click to open Now Playing
              </div>
            </button>

            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={() => setIsPlaying((p) => !p)}
              className="w-9 h-9 rounded-full bg-[#0EA5E9] text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
          </div>
        </div>
      )}

      <ViewTxtModal
        playlist={activePlaylist}
        isOpen={viewTxtOpen}
        onClose={() => setViewTxtOpen(false)}
        onDownload={handleDownloadTxt}
      />

      <SafeCoverOverlay
        isOpen={bailActive}
        mode={settings.disguiseMode === 'off' ? 'classroom' : settings.disguiseMode}
        customTitle={settings.customDisguiseTitle}
        customUrl={settings.customDisguiseUrl}
        onExit={() => setBailActive(false)}
      />
    </div>
  );
}
