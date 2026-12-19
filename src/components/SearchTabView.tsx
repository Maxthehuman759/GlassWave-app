import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Film,
  History,
  ListMusic,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Tv,
} from 'lucide-react';
import { FOR_YOU_FEED } from '../data/starterMix';
import {
  ChannelDetails,
  ChannelTab,
  SearchFilter,
  SearchResult,
} from '../types/media';

export type SearchTabMode =
  | 'all'
  | 'videos'
  | 'playlists'
  | 'channels'
  | 'shorts'
  | 'foryou'
  | 'history';

export interface SearchHistoryState {
  queries: { query: string; filter: SearchFilter; timestamp: number }[];
  played: SearchResult[];
}

interface SearchTabViewProps {
  mode: SearchTabMode;
  onModeChange: (mode: SearchTabMode) => void;
  query: string;
  results: SearchResult[];
  isLoading: boolean;
  errorMessage: string | null;
  history: SearchHistoryState;
  activeChannel: ChannelDetails | null;
  isChannelLoading: boolean;
  channelError: string | null;
  onBrowseChannel: (channel: SearchResult, tab?: ChannelTab) => void;
  onCloseChannel: () => void;
  onSearch: (query: string, filter: SearchFilter) => void;
  onPlayVideo: (video: SearchResult) => void;
  onQueueVideo: (video: SearchResult) => void;
  onLoadPlaylist: (playlistUrl: string) => void;
  onClearHistory: () => void;
}

const SHORTS_QUICK_PROMPTS = [
  'car edit',
  'phonk drift',
  'synthwave loop',
  'night drive aesthetic',
];

export const SearchTabView: React.FC<SearchTabViewProps> = ({
  mode,
  onModeChange,
  query,
  results,
  isLoading,
  errorMessage,
  history,
  activeChannel,
  isChannelLoading,
  channelError,
  onBrowseChannel,
  onCloseChannel,
  onSearch,
  onPlayVideo,
  onQueueVideo,
  onLoadPlaylist,
  onClearHistory,
}) => {
  const [localInput, setLocalInput] = useState(query);

  useEffect(() => {
    setLocalInput(query);
  }, [query]);

  const activeApiFilter: SearchFilter =
    mode === 'videos' ||
    mode === 'playlists' ||
    mode === 'channels' ||
    mode === 'shorts'
      ? mode
      : 'all';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = localInput.trim();
    if (!trimmed || isLoading) return;
    if (mode === 'foryou' || mode === 'history') {
      onModeChange('all');
      onSearch(trimmed, 'all');
      return;
    }
    onSearch(trimmed, activeApiFilter);
  };

  const handleSelectMode = (nextMode: SearchTabMode) => {
    onModeChange(nextMode);
    if (
      nextMode !== 'foryou' &&
      nextMode !== 'history' &&
      localInput.trim() &&
      localInput.trim() === query.trim()
    ) {
      const nextFilter: SearchFilter =
        nextMode === 'videos' ||
        nextMode === 'playlists' ||
        nextMode === 'channels' ||
        nextMode === 'shorts'
          ? nextMode
          : 'all';
      onSearch(localInput.trim(), nextFilter);
    }
  };

  const row1Modes: { id: SearchTabMode; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'videos', label: 'Videos' },
    { id: 'playlists', label: 'Playlists' },
    { id: 'channels', label: 'Channels' },
  ];

  const row2Modes: { id: SearchTabMode; label: string; icon?: React.ReactNode }[] =
    [
      { id: 'shorts', label: 'Shorts' },
      {
        id: 'foryou',
        label: 'For You',
        icon: <Sparkles className="w-3.5 h-3.5 text-sky-300" />,
      },
      {
        id: 'history',
        label: 'History',
        icon: <History className="w-3.5 h-3.5 text-slate-300" />,
      },
    ];

  const renderResultCard = (item: SearchResult, verticalShort = false) => {
    if (item.kind === 'channel') {
      return (
        <div
          key={`ch-${item.id}`}
          className="col-span-full rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between gap-4 hover:border-sky-400/40 transition-colors"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={item.thumbnail}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-white/15 bg-slate-900 shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {item.title}
              </h3>
              <div className="text-xs text-slate-300 truncate">
                Channel{item.views && item.views !== 'Channel' ? ` · ${item.views}` : ''}
              </div>
              {item.description && (
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBrowseChannel(item, 'videos')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-sky-100 bg-sky-500/15 border border-sky-400/50 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Tv className="w-3.5 h-3.5 text-sky-300" />
            <span>Browse Channel</span>
          </button>
        </div>
      );
    }

    if (item.kind === 'playlist') {
      return (
        <div
          key={`pl-${item.id}`}
          className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-sky-400/40 transition-colors"
        >
          <div className="relative aspect-video bg-slate-900 overflow-hidden">
            <img
              src={item.thumbnail}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded bg-black/80 font-mono text-[11px] text-sky-200 inline-flex items-center gap-1">
              <ListMusic className="w-3 h-3" />
              <span>{item.duration}</span>
            </span>
          </div>

          <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1 truncate">
                {item.channel} · Playlist
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onLoadPlaylist(
                  `https://www.youtube.com/playlist?list=${item.id}`
                )
              }
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Load Playlist</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        key={`${item.kind || 'vid'}-${item.id}`}
        className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-sky-400/40 transition-colors"
      >
        <div
          className={`relative ${
            verticalShort ? 'aspect-[9/16]' : 'aspect-video'
          } bg-slate-900 overflow-hidden`}
        >
          <img
            src={item.thumbnail}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          {item.isShort && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 border border-sky-400/40 font-mono text-[10px] text-sky-200 inline-flex items-center gap-1">
              <Film className="w-3 h-3" />
              <span>Short</span>
            </span>
          )}
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 font-mono text-[11px] text-white tabular-nums">
            {item.duration}
          </span>
        </div>

        <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white line-clamp-2">
              {item.title}
            </h3>
            <p className="text-xs text-slate-400 mt-1 truncate">
              {item.channel} {item.views ? `· ${item.views}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onPlayVideo(item)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Now</span>
            </button>
            <button
              type="button"
              onClick={() => onQueueVideo(item)}
              className="glass-pill-btn inline-flex items-center justify-center gap-1 py-2 px-3 rounded-full text-xs font-medium text-white whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Queue</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const isIdleSearchMode =
    mode !== 'foryou' &&
    mode !== 'history' &&
    !isLoading &&
    results.length === 0 &&
    !query &&
    !errorMessage;

  return (
    <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-5">
      {/* Header: Title + Subtitle on Left, 2-Row Segmented Modes on Right */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="max-w-md">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
            YouTube Search
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            Normal YouTube search across videos, channels, playlists, and Shorts
            without logging into Google.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="YouTube search modes"
          className="rounded-2xl bg-black/45 border border-white/10 p-1.5 space-y-1 shrink-0 self-start"
        >
          <div className="flex flex-wrap items-center gap-1">
            {row1Modes.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectMode(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0EA5E9]/25 text-sky-200 border border-[#0EA5E9]/60 shadow-[0_0_12px_rgba(14,165,233,0.2)]'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {row2Modes.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0EA5E9]/25 text-sky-200 border border-[#0EA5E9]/60 shadow-[0_0_12px_rgba(14,165,233,0.2)]'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Search Input Row */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            placeholder={
              mode === 'shorts'
                ? 'Search vertical YouTube Shorts (e.g. car edit, drift, edit)...'
                : 'Search YouTube for videos, channels, music, playlists...'
            }
            aria-label="Search YouTube for videos, channels, music, playlists"
            className="glass-input w-full rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="px-5 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_20px_rgba(14,165,233,0.35)]"
        >
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Shorts Quick Chips when in Shorts mode */}
      {mode === 'shorts' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-slate-400">
            Quick Shorts:
          </span>
          {SHORTS_QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setLocalInput(chip);
                onSearch(chip, 'shorts');
              }}
              className="glass-pill-btn px-3 py-1 rounded-full text-xs text-sky-200 hover:border-sky-400/50 cursor-pointer whitespace-nowrap"
            >
              #{chip}
            </button>
          ))}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && !activeChannel && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
          {errorMessage}
        </div>
      )}

      {/* Channel Browser View vs Search Modes */}
      {activeChannel ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onCloseChannel}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-200 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Search</span>
            </button>

            <div
              role="tablist"
              aria-label="Channel tabs"
              className="inline-flex items-center gap-1 rounded-xl bg-black/45 border border-white/10 p-1"
            >
              {(['videos', 'shorts', 'playlists'] as ChannelTab[]).map(
                (tab) => {
                  const active = activeChannel.tab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() =>
                        onBrowseChannel(
                          {
                            id: activeChannel.id,
                            title: activeChannel.title,
                            channel: activeChannel.title,
                            duration: 'Channel',
                            views: activeChannel.subscribers || '',
                            isShort: false,
                            thumbnail: activeChannel.avatar,
                            kind: 'channel',
                            handle: activeChannel.handle,
                            description: activeChannel.description,
                          },
                          tab
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0EA5E9]/25 text-sky-200 border border-[#0EA5E9]/60'
                          : 'text-slate-300 hover:text-white border border-transparent'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Channel Banner & Profile Header */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
            {activeChannel.banner && (
              <div className="h-24 sm:h-32 w-full bg-slate-900 overflow-hidden">
                <img
                  src={activeChannel.banner}
                  alt={`${activeChannel.title} banner`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-4 sm:p-5 flex items-center gap-4">
              <img
                src={activeChannel.avatar}
                alt={activeChannel.title}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-white/20 bg-slate-900 shrink-0"
              />
              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {activeChannel.title}
                </h3>
                <div className="text-xs text-sky-200/90 flex flex-wrap items-center gap-2 mt-0.5">
                  {activeChannel.handle && (
                    <span className="font-mono">
                      {activeChannel.handle.startsWith('/')
                        ? activeChannel.handle.slice(1)
                        : activeChannel.handle}
                    </span>
                  )}
                  {activeChannel.subscribers && (
                    <span>· {activeChannel.subscribers}</span>
                  )}
                </div>
                {activeChannel.description && (
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">
                    {activeChannel.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {channelError && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
              {channelError}
            </div>
          )}

          {isChannelLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 space-y-3 animate-pulse"
                >
                  <div className="aspect-video rounded-xl bg-white/10" />
                  <div className="h-4 w-3/4 rounded bg-white/10" />
                  <div className="h-3 w-1/2 rounded bg-white/10" />
                </div>
              ))}
            </div>
          ) : activeChannel.items.length === 0 ? (
            <div className="py-10 text-center text-xs sm:text-sm text-slate-300">
              No {activeChannel.tab} found on {activeChannel.title}. Try
              switching between Videos, Shorts, and Playlists above.
            </div>
          ) : (
            <div
              className={
                activeChannel.tab === 'shorts'
                  ? 'grid grid-cols-2 sm:grid-cols-3 gap-3.5'
                  : 'grid grid-cols-1 sm:grid-cols-2 gap-4'
              }
            >
              {activeChannel.items.map((item) =>
                renderResultCard(item, activeChannel.tab === 'shorts')
              )}
            </div>
          )}
        </div>
      ) : mode === 'foryou' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>For You · Instant NoCookie Recommendations</span>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">
              {FOR_YOU_FEED.length} streams
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FOR_YOU_FEED.map((item) => renderResultCard(item, false))}
          </div>
        </div>
      ) : mode === 'history' ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
              <Clock className="w-3.5 h-3.5" />
              <span>Local Search &amp; Watch History</span>
            </div>
            {(history.queries.length > 0 || history.played.length > 0) && (
              <button
                type="button"
                onClick={onClearHistory}
                className="glass-pill-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs text-slate-300 hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {history.queries.length === 0 && history.played.length === 0 ? (
            <div className="py-10 text-center text-xs sm:text-sm text-slate-400">
              No search history yet. Searches and streams you play from Search
              are saved locally on this device.
            </div>
          ) : (
            <>
              {history.queries.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    Recent Queries
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {history.queries.map((entry, idx) => (
                      <button
                        key={`${entry.query}-${entry.filter}-${idx}`}
                        type="button"
                        onClick={() => {
                          setLocalInput(entry.query);
                          const targetMode: SearchTabMode =
                            entry.filter === 'videos' ||
                            entry.filter === 'playlists' ||
                            entry.filter === 'channels' ||
                            entry.filter === 'shorts'
                              ? entry.filter
                              : 'all';
                          onModeChange(targetMode);
                          onSearch(entry.query, entry.filter);
                        }}
                        className="glass-pill-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-slate-200 cursor-pointer"
                      >
                        <History className="w-3 h-3 text-sky-300" />
                        <span>{entry.query}</span>
                        {entry.filter !== 'all' && (
                          <span className="text-[10px] font-mono text-slate-400">
                            · {entry.filter}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {history.played.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    Recently Played from Search
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {history.played.map((item) =>
                      renderResultCard(item, item.isShort)
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : isIdleSearchMode ? (
        <div className="py-12 px-4 text-center">
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Search YouTube videos, channels, or playlists above, switch to
            Shorts for vertical searching (e.g. car edit), or check For You
            &amp; History.
          </p>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 space-y-3 animate-pulse"
            >
              <div className="aspect-video rounded-xl bg-white/10" />
              <div className="h-4 w-3/4 rounded bg-white/10" />
              <div className="h-3 w-1/2 rounded bg-white/10" />
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <Tv className="w-7 h-7 text-slate-400 mx-auto" />
          <p className="text-xs sm:text-sm text-slate-300">
            No {mode === 'all' ? 'results' : mode} matched &ldquo;{query}
            &rdquo;. Try another query or browse For You.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {query ? `Results for "${query}"` : 'Search Results'} ·{' '}
              <span className="capitalize">{mode}</span>
            </span>
            <span className="font-mono tabular-nums">
              {results.length} found
            </span>
          </div>

          <div
            className={
              mode === 'channels'
                ? 'space-y-3'
                : mode === 'shorts'
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-3.5'
                : 'grid grid-cols-1 sm:grid-cols-2 gap-4'
            }
          >
            {results.map((item) =>
              renderResultCard(item, mode === 'shorts' || item.isShort)
            )}
          </div>
        </div>
      )}
    </div>
  );
};
