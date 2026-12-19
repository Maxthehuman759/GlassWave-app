import React, { useMemo, useState } from 'react';
import { Play, Search } from 'lucide-react';
import {
  CONSOLE_PLATFORMS,
  ConsolePlatform,
  RETRO_GAMES,
  RetroGame,
} from '../data/gamesCatalog';
import { RetroGameDeckModal } from './RetroGameDeckModal';

export const GamesView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConsole, setSelectedConsole] = useState<'all' | ConsolePlatform>('all');
  const [activeGame, setActiveGame] = useState<RetroGame | null>(null);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RETRO_GAMES.filter((g) => {
      const matchesConsole =
        selectedConsole === 'all' || g.console === selectedConsole;
      if (!matchesConsole) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.console.toLowerCase().includes(q) ||
        g.genre.toLowerCase().includes(q) ||
        g.year.includes(q) ||
        g.description.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedConsole]);

  return (
    <div className="space-y-5">
      {/* Top Search & Console Generation Filter Bar */}
      <div className="glass-panel rounded-[24px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search across 100+ games, GameCube, N64, GBA, PS1..."
              aria-label="Search retro console games"
              className="glass-input w-full rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400"
            />
          </div>

          <div className="text-xs sm:text-sm text-slate-200 font-medium whitespace-nowrap shrink-0 tabular-nums">
            Showing {filteredGames.length} playable{' '}
            {filteredGames.length === 1 ? 'title' : 'titles'} · 9 Console Generations
          </div>
        </div>

        {/* Console Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedConsole('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedConsole === 'all'
                ? 'bg-sky-500/25 text-white border border-sky-400/60'
                : 'glass-pill-btn text-slate-300'
            }`}
          >
            All Consoles ({RETRO_GAMES.length})
          </button>

          {CONSOLE_PLATFORMS.map((consoleName) => {
            const active = selectedConsole === consoleName;
            return (
              <button
                key={consoleName}
                type="button"
                onClick={() => setSelectedConsole(consoleName)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/25 text-white border border-sky-400/60'
                    : 'glass-pill-btn text-slate-300'
                }`}
              >
                {consoleName}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Glassmorphic Retro Game Cards */}
      {filteredGames.length === 0 ? (
        <div className="glass-panel rounded-[24px] p-12 text-center space-y-3">
          <p className="text-base font-semibold text-white">
            No matching titles found
          </p>
          <p className="text-xs text-slate-400">
            Try clearing your filter or searching another console generation.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedConsole('all');
            }}
            className="glass-pill-btn px-4 py-2 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredGames.map((game) => (
            <article
              key={game.id}
              className="glass-panel rounded-[22px] p-5 flex flex-col justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div>
                {/* Console & Release Year Header */}
                <div className="flex items-start justify-between gap-2 text-xs">
                  <span
                    className="font-semibold leading-tight"
                    style={{ color: game.accentColor }}
                  >
                    {game.console}
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums shrink-0">
                    {game.year}
                  </span>
                </div>

                {/* Title */}
                <h3 className="mt-2.5 font-display text-base font-bold text-white leading-snug line-clamp-1">
                  {game.title}
                </h3>

                {/* Description */}
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85 line-clamp-2">
                  {game.description}
                </p>
              </div>

              {/* Footer Divider + Genre + Play Now */}
              <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-300 leading-tight line-clamp-2">
                  {game.genre}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveGame(game)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-500/45 hover:bg-indigo-500/70 border border-indigo-300/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Play Now</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <RetroGameDeckModal
        game={activeGame}
        onClose={() => setActiveGame(null)}
      />
    </div>
  );
};
