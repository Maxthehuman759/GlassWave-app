import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Download,
  Play,
  Search,
  Volume2,
} from 'lucide-react';
import { CURATED_PLAYLISTS } from '../data/starterMix';
import { Playlist, Track } from '../types/media';

interface PlaylistQueuePanelProps {
  playlist: Playlist;
  currentTrackId: string | null;
  isPlaying: boolean;
  isSaved: boolean;
  onSelectTrack: (track: Track, index: number) => void;
  onPlayAll: () => void;
  onSavePlaylist: () => void;
  onDownloadTxt: () => void;
  onLoadPlaylist: (playlist: Playlist) => void;
}

export const PlaylistQueuePanel: React.FC<PlaylistQueuePanelProps> = ({
  playlist,
  currentTrackId,
  isPlaying,
  isSaved,
  onSelectTrack,
  onPlayAll,
  onSavePlaylist,
  onDownloadTxt,
  onLoadPlaylist,
}) => {
  const [filterText, setFilterText] = useState('');

  const filteredTracks = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return playlist.tracks.map((track, idx) => ({ track, idx }));
    return playlist.tracks
      .map((track, idx) => ({ track, idx }))
      .filter(
        ({ track }) =>
          track.title.toLowerCase().includes(q) ||
          track.artist.toLowerCase().includes(q)
      );
  }, [playlist.tracks, filterText]);

  return (
    <div className="space-y-5">
      {/* Main Starter / Active Queue Glass Card */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
              {playlist.name}
            </h1>
            <p className="mt-1 font-mono text-xs text-slate-300 tabular-nums">
              {playlist.tracks.length}{' '}
              {playlist.tracks.length === 1 ? 'track' : 'tracks'} ·
            </p>
            <p className="mt-1 text-xs text-slate-400 truncate max-w-md">
              {playlist.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSavePlaylist}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-sky-300" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5 text-slate-300" />
                  <span>Save Playlist</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDownloadTxt}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>.txt</span>
            </button>
          </div>
        </div>

        {/* Filter + Play All Row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter songs in this playlist..."
              aria-label="Filter songs in this playlist"
              className="glass-input w-full rounded-full pl-9 pr-3.5 py-2 text-xs text-white placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={onPlayAll}
            disabled={playlist.tracks.length === 0}
            className="glass-pill-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white hover:border-sky-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play All</span>
          </button>
        </div>

        {/* Tracklist Rows */}
        <div className="mt-4 divide-y divide-white/8">
          {filteredTracks.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No songs match &ldquo;{filterText}&rdquo;.
            </div>
          ) : (
            filteredTracks.map(({ track, idx }) => {
              const isActive = track.id === currentTrackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track, idx)}
                  className={`w-full text-left px-3 py-3 flex items-center justify-between gap-4 rounded-xl transition-colors duration-150 cursor-pointer group ${
                    isActive
                      ? 'bg-sky-500/15 border border-sky-400/35'
                      : 'hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-5 text-center font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {isActive && isPlaying ? (
                        <Volume2 className="w-3.5 h-3.5 text-sky-400 mx-auto" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          isActive ? 'text-sky-200' : 'text-white'
                        }`}
                      >
                        {track.title}
                      </div>
                      <div className="text-xs text-slate-400 truncate mt-0.5">
                        {track.artist}
                      </div>
                    </div>
                  </div>

                  <span className="font-mono text-xs text-slate-300 tabular-nums shrink-0">
                    {track.duration}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Curated Playlists Strip */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Curated Playlists
          </h2>
          <span className="text-xs text-slate-400">Instant 1-click mixes</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CURATED_PLAYLISTS.map((mix) => {
            const activeMix = mix.id === playlist.id;
            return (
              <button
                key={mix.id}
                type="button"
                onClick={() => onLoadPlaylist(mix)}
                className={`text-left p-3.5 rounded-2xl border transition-all duration-150 cursor-pointer ${
                  activeMix
                    ? 'bg-sky-500/15 border-sky-400/50'
                    : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="text-sm font-semibold text-white truncate">
                  {mix.name}
                </div>
                <div className="mt-1 text-xs text-slate-400 line-clamp-2">
                  {mix.subtitle}
                </div>
                <div className="mt-2 font-mono text-[11px] text-sky-300 tabular-nums">
                  {mix.tracks.length} tracks
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
