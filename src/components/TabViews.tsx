import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  ExternalLink,
  Gamepad2,
  Globe,
  Play,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { parseDurationToSeconds } from '../data/starterMix';
import { Playlist, Track } from '../types/media';

/* -------------------------------------------------------------------------- */
/* AI Curator View (Powered by Gemini via /api/ai/curate)                     */
/* -------------------------------------------------------------------------- */

interface AiCuratorViewProps {
  onLoadGeneratedPlaylist: (playlist: Playlist) => void;
}

const AI_PRESETS = [
  'Midnight highway synthwave & dark French electro',
  'Rainy Tokyo lo-fi jazz & ambient focus beats',
  'High-energy cinema car edit phonk & bass',
  'Sunset coastal indie electronic & chill house',
];

export const AiCuratorView: React.FC<AiCuratorViewProps> = ({
  onLoadGeneratedPlaylist,
}) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<Playlist | null>(null);

  const handleCurate = async (textToSend?: string) => {
    const query = (textToSend ?? prompt).trim();
    if (!query || loading) return;
    if (textToSend) setPrompt(textToSend);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/curate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: query, count: 6 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to curate playlist.');
      }

      const tracks: Track[] = (data.tracks || []).map((t: any, idx: number) => ({
        id: `ai-${Date.now()}-${idx}`,
        title: t.title,
        artist: t.artist,
        duration: t.duration || '3:40',
        durationSeconds: parseDurationToSeconds(t.duration || '3:40'),
        youtubeQuery: t.youtubeQuery || `${t.artist} ${t.title}`,
      }));

      setGenerated({
        id: `ai-mix-${Date.now()}`,
        name: data.playlistName || 'AI Curated Mix',
        subtitle: data.subtitle || 'Curated by GlassWave AI DJ',
        tracks,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate mix.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-[26px] p-6 sm:p-8 space-y-6">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
          <Wand2 className="w-4 h-4" />
          <span>GlassWave AI DJ</span>
        </div>
        <h2 className="mt-1.5 font-display text-2xl font-bold text-white">
          Generate custom playlists from any mood or scene
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Describe an atmosphere, film scene, or genre blend to build a playable queue instantly.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCurate();
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. Late night rain drive with analog synths and M83 vibes..."
          className="glass-input flex-1 rounded-full px-5 py-3 text-sm text-white placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loading ? 'Curating Mix...' : 'Curate Playlist'}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {AI_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => handleCurate(preset)}
            className="glass-pill-btn px-3.5 py-1.5 rounded-full text-xs text-slate-200 cursor-pointer"
          >
            {preset}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-500/15 border border-red-400/40 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      {generated && (
        <div className="p-5 rounded-2xl bg-white/[0.04] border border-sky-400/35 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {generated.name}
              </h3>
              <p className="text-xs text-slate-400">{generated.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => onLoadGeneratedPlaylist(generated)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Load Into Queue &amp; Play</span>
            </button>
          </div>

          <div className="divide-y divide-white/8">
            {generated.tracks.map((t, idx) => (
              <div
                key={t.id}
                className="py-2.5 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-slate-500 tabular-nums">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-white">
                      {t.title}
                    </div>
                    <div className="text-slate-400">{t.artist}</div>
                  </div>
                </div>
                <span className="font-mono text-slate-300 tabular-nums">
                  {t.duration}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Games View (Playable Neon 2048 Glass)                                      */
/* -------------------------------------------------------------------------- */

export const GamesView: React.FC = () => {
  const [board, setBoard] = useState<number[]>(() => spawnTile(spawnTile(Array(16).fill(0))));
  const [score, setScore] = useState(0);

  function spawnTile(grid: number[]): number[] {
    const empty = grid.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
    if (empty.length === 0) return grid;
    const pick = empty[Math.floor(Math.random() * empty.length)];
    const next = [...grid];
    next[pick] = Math.random() < 0.85 ? 2 : 4;
    return next;
  }

  const move = (dir: 'left' | 'right' | 'up' | 'down') => {
    let gained = 0;
    const size = 4;
    const next = [...board];
    const slideRow = (row: number[]) => {
      const nonZero = row.filter((v) => v !== 0);
      const merged: number[] = [];
      for (let i = 0; i < nonZero.length; i++) {
        if (nonZero[i] === nonZero[i + 1]) {
          const val = nonZero[i] * 2;
          merged.push(val);
          gained += val;
          i++;
        } else {
          merged.push(nonZero[i]);
        }
      }
      while (merged.length < size) merged.push(0);
      return merged;
    };

    let changed = false;
    for (let r = 0; r < size; r++) {
      const line: number[] = [];
      for (let c = 0; c < size; c++) {
        const idx =
          dir === 'left'
            ? r * 4 + c
            : dir === 'right'
            ? r * 4 + (3 - c)
            : dir === 'up'
            ? c * 4 + r
            : (3 - c) * 4 + r;
        line.push(next[idx]);
      }
      const slid = slideRow(line);
      for (let c = 0; c < size; c++) {
        const idx =
          dir === 'left'
            ? r * 4 + c
            : dir === 'right'
            ? r * 4 + (3 - c)
            : dir === 'up'
            ? c * 4 + r
            : (3 - c) * 4 + r;
        if (next[idx] !== slid[c]) changed = true;
        next[idx] = slid[c];
      }
    }

    if (changed) {
      setBoard(spawnTile(next));
      setScore((s) => s + gained);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        move('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        move('right');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        move('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        move('down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const resetGame = () => {
    setBoard(spawnTile(spawnTile(Array(16).fill(0))));
    setScore(0);
  };

  return (
    <div className="glass-panel rounded-[26px] p-6 sm:p-8 flex flex-col items-center gap-6">
      <div className="w-full max-w-md flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
            <Gamepad2 className="w-4 h-4" />
            <span>GlassWave Arcade</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            2048 Prism
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-1.5 rounded-xl bg-white/5 border border-white/10 text-right">
            <div className="text-[10px] text-slate-400">SCORE</div>
            <div className="font-mono text-sm font-bold text-white tabular-nums">
              {score}
            </div>
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="glass-pill-btn px-3.5 py-2 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            New Game
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-black/50 border border-white/15 w-full max-w-md aspect-square">
        {board.map((val, idx) => (
          <div
            key={idx}
            className={`rounded-xl flex items-center justify-center font-mono text-xl font-bold tabular-nums border transition-all ${
              val === 0
                ? 'bg-white/[0.03] border-white/5 text-transparent'
                : val >= 128
                ? 'bg-sky-400/35 border-sky-300/60 text-white shadow-[0_0_20px_rgba(56,189,248,0.28)]'
                : 'bg-sky-500/15 border-sky-400/30 text-sky-100'
            }`}
          >
            {val || ''}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {(['left', 'up', 'down', 'right'] as const).map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => move(dir)}
            className="glass-pill-btn px-4 py-2 rounded-full text-xs font-medium text-slate-200 capitalize cursor-pointer"
          >
            {dir}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Browser View                                                               */
/* -------------------------------------------------------------------------- */

interface BrowserViewProps {
  externalUrl?: string;
}

export const BrowserView: React.FC<BrowserViewProps> = ({ externalUrl }) => {
  const defaultUrl = 'https://en.wikipedia.org/wiki/Synthwave';
  const [urlInput, setUrlInput] = useState(externalUrl || defaultUrl);
  const [activeUrl, setActiveUrl] = useState(externalUrl || defaultUrl);

  useEffect(() => {
    if (externalUrl) {
      setUrlInput(externalUrl);
      setActiveUrl(externalUrl);
    }
  }, [externalUrl]);

  const BOOKMARKS = [
    { label: 'Internet Archive Films', url: 'https://archive.org/details/feature_films' },
    { label: 'Open Culture Movies', url: 'https://www.openculture.com/freemoviesonline' },
    { label: 'Exportify (Spotify CSV)', url: 'https://exportify.net' },
    { label: 'Wikipedia · Synthwave', url: 'https://en.wikipedia.org/wiki/Synthwave' },
  ];

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let target = urlInput.trim();
    if (!target) return;
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    setUrlInput(target);
    setActiveUrl(target);
  };

  return (
    <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
          <Globe className="w-4 h-4 text-sky-300" />
          <span>GlassWave Reader Browser</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {BOOKMARKS.map((b) => (
            <button
              key={b.url}
              type="button"
              onClick={() => {
                setUrlInput(b.url);
                setActiveUrl(b.url);
              }}
              className="glass-pill-btn px-3 py-1 rounded-full text-xs text-slate-200 cursor-pointer whitespace-nowrap"
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleNavigate} className="flex gap-2.5">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="glass-input flex-1 rounded-full px-4 py-2 text-xs sm:text-sm text-white"
        />
        <button
          type="submit"
          className="px-5 py-2 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer whitespace-nowrap"
        >
          Go
        </button>
        <a
          href={activeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-pill-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs text-slate-200 whitespace-nowrap"
        >
          <span>External</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </form>

      <p className="text-[11px] text-slate-400">
        Some sites restrict embedded viewing in browsers. If a frame stays
        blank, use <span className="text-slate-200">External</span> to open it
        in a new tab.
      </p>

      <div className="rounded-2xl overflow-hidden border border-white/15 bg-white h-[480px]">
        <iframe
          src={activeUrl}
          title="GlassWave Embedded Browser"
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Library View                                                               */
/* -------------------------------------------------------------------------- */

interface LibraryViewProps {
  savedPlaylists: Playlist[];
  onLoadPlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (id: string) => void;
  onImportRawText: (name: string, content: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  savedPlaylists,
  onLoadPlaylist,
  onDeletePlaylist,
  onImportRawText,
}) => {
  const [pasteName, setPasteName] = useState('Imported Mix');
  const [pasteBody, setPasteBody] = useState('');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 glass-panel rounded-[26px] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookmarkCheck className="w-5 h-5 text-sky-300" />
          <h2 className="font-display text-xl font-bold text-white">
            Saved Playlists ({savedPlaylists.length})
          </h2>
        </div>

        {savedPlaylists.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            No saved playlists yet. Click &ldquo;Save Playlist&rdquo; in Discover to pin any queue here.
          </p>
        ) : (
          <div className="space-y-3">
            {savedPlaylists.map((pl) => (
              <div
                key={pl.id}
                className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    {pl.name}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                    {pl.tracks.length} tracks · {pl.subtitle}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadPlaylist(pl)}
                    className="px-4 py-2 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${pl.name}`}
                    onClick={() => onDeletePlaylist(pl.id)}
                    className="glass-pill-btn p-2 rounded-full text-slate-300 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-5 glass-panel rounded-[26px] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-white">
          Paste .txt or Exportify .csv
        </h3>
        <input
          type="text"
          value={pasteName}
          onChange={(e) => setPasteName(e.target.value)}
          placeholder="Playlist title"
          className="glass-input w-full rounded-full px-4 py-2 text-sm text-white"
        />
        <textarea
          rows={6}
          value={pasteBody}
          onChange={(e) => setPasteBody(e.target.value)}
          placeholder={'Daft Punk - Get Lucky\nM83 - Midnight City\nKavinsky - Nightcall'}
          className="glass-input w-full rounded-2xl p-4 text-xs font-mono text-white placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={() => {
            if (!pasteBody.trim()) return;
            onImportRawText(pasteName.trim() || 'Imported Mix', pasteBody);
            setPasteBody('');
          }}
          className="w-full py-2.5 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer"
        >
          Parse &amp; Load Queue
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* View .txt Modal                                                            */
/* -------------------------------------------------------------------------- */

interface ViewTxtModalProps {
  playlist: Playlist;
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
}

export const ViewTxtModal: React.FC<ViewTxtModalProps> = ({
  playlist,
  isOpen,
  onClose,
  onDownload,
}) => {
  if (!isOpen) return null;

  const txtContent = playlist.tracks
    .map((t, i) => `${i + 1}. ${t.artist} - ${t.title} (${t.duration})`)
    .join('\n');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Playlist text view"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-[24px] w-full max-w-lg p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">
            {playlist.name} (.txt)
          </h3>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <pre className="glass-input rounded-2xl p-4 font-mono text-xs text-sky-100 whitespace-pre-wrap max-h-72 overflow-y-auto">
          {txtContent}
        </pre>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(txtContent)}
            className="glass-pill-btn px-4 py-2 rounded-full text-xs font-medium text-white cursor-pointer"
          >
            Copy Text
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="px-4 py-2 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer"
          >
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};
