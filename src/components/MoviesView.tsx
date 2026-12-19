import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Film,
  Globe,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';

type MovieCategory =
  | 'all'
  | 'ad-supported'
  | 'public-domain'
  | 'library'
  | 'anime-docs'
  | 'saved';

interface MoviePlatform {
  id: string;
  name: string;
  badgeText: string;
  category: Exclude<MovieCategory, 'all' | 'saved'>;
  description: string;
  url: string;
  accentClass: string;
  isCustom?: boolean;
}

const DEFAULT_PLATFORMS: MoviePlatform[] = [
  {
    id: 'tubi',
    name: 'Tubi',
    badgeText: 'Free · Ad-Supported',
    category: 'ad-supported',
    description:
      'Large library of free movies, TV series, cult classics, and live channels with no subscription required.',
    url: 'https://tubitv.com',
    accentClass: 'text-amber-300',
  },
  {
    id: 'pluto-tv',
    name: 'Pluto TV',
    badgeText: 'Free · Live & On-Demand',
    category: 'ad-supported',
    description:
      'Hundreds of live cable-style channels plus free on-demand movies across action, comedy, horror, and drama.',
    url: 'https://pluto.tv',
    accentClass: 'text-yellow-300',
  },
  {
    id: 'plex',
    name: 'Plex Free Movies & TV',
    badgeText: 'Free · Ad-Supported',
    category: 'ad-supported',
    description:
      'Stream thousands of free on-demand titles and live TV channels directly in a clean web player.',
    url: 'https://watch.plex.tv',
    accentClass: 'text-amber-400',
  },
  {
    id: 'roku-channel',
    name: 'The Roku Channel',
    badgeText: 'Free · Ad-Supported',
    category: 'ad-supported',
    description:
      'Free movies, TV shows, live news, and Roku Originals available in any browser without a Roku device.',
    url: 'https://therokuchannel.roku.com',
    accentClass: 'text-violet-300',
  },
  {
    id: 'youtube-free',
    name: 'YouTube Free Movies',
    badgeText: 'Free · Ad-Supported',
    category: 'ad-supported',
    description:
      'Official full-length movies and documentaries streamed free with ads directly on YouTube.',
    url: 'https://www.youtube.com/feed/storefront?bp=kgEDCGQ%3D',
    accentClass: 'text-rose-300',
  },
  {
    id: 'crackle',
    name: 'Crackle',
    badgeText: 'Free · Ad-Supported',
    category: 'ad-supported',
    description:
      'Curated selection of classic Hollywood releases, indie films, action thrillers, and original series.',
    url: 'https://www.crackle.com',
    accentClass: 'text-orange-300',
  },
  {
    id: 'kanopy',
    name: 'Kanopy',
    badgeText: 'Free · Library Card',
    category: 'library',
    description:
      'Critically acclaimed cinema, A24 releases, indie documentaries, and Criterion classics via participating libraries.',
    url: 'https://www.kanopy.com',
    accentClass: 'text-sky-300',
  },
  {
    id: 'hoopla',
    name: 'Hoopla',
    badgeText: 'Free · Library Card',
    category: 'library',
    description:
      'Borrow movies, TV series, audiobooks, and comics instantly with no waitlists using a public library card.',
    url: 'https://www.hoopladigital.com',
    accentClass: 'text-cyan-300',
  },
  {
    id: 'archive-films',
    name: 'Internet Archive Films',
    badgeText: 'Free · Public Domain',
    category: 'public-domain',
    description:
      'Massive digital archive of public-domain feature films, vintage noir, sci-fi classics, and silent cinema.',
    url: 'https://archive.org/details/feature_films',
    accentClass: 'text-emerald-300',
  },
  {
    id: 'open-culture',
    name: 'Open Culture Movies',
    badgeText: 'Free · Public Domain',
    category: 'public-domain',
    description:
      'Hand-picked directory of free classic films, Hitchcock restorations, international cinema, and Oscar winners.',
    url: 'https://www.openculture.com/freemoviesonline',
    accentClass: 'text-teal-300',
  },
  {
    id: 'classic-cinema',
    name: 'Classic Cinema Online',
    badgeText: 'Free · Public Domain',
    category: 'public-domain',
    description:
      'Organized archive of golden-age westerns, mystery serials, film noir, and classic comedies ready to stream.',
    url: 'https://www.classiccinemaonline.com',
    accentClass: 'text-lime-300',
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll Free',
    badgeText: 'Free · Anime & Docs',
    category: 'anime-docs',
    description:
      'Official catalog of free ad-supported anime series and simulcast premieres across genres.',
    url: 'https://www.crunchyroll.com',
    accentClass: 'text-orange-400',
  },
  {
    id: 'retrocrush',
    name: 'RetroCrush',
    badgeText: 'Free · Anime & Docs',
    category: 'anime-docs',
    description:
      'Golden-age 80s and 90s anime series and cult-classic animated movies available to stream free.',
    url: 'https://www.retrocrush.tv',
    accentClass: 'text-pink-300',
  },
  {
    id: 'top-docs',
    name: 'Top Documentary Films',
    badgeText: 'Free · Anime & Docs',
    category: 'anime-docs',
    description:
      'Curated collection of full-length science, history, technology, nature, and culture documentaries.',
    url: 'https://topdocumentaryfilms.com',
    accentClass: 'text-sky-200',
  },
  {
    id: 'pbs-shows',
    name: 'PBS Documentaries',
    badgeText: 'Free · Anime & Docs',
    category: 'anime-docs',
    description:
      'Stream full episodes of NOVA, Frontline, American Experience, and independent film features.',
    url: 'https://www.pbs.org/shows/',
    accentClass: 'text-indigo-300',
  },
];

const SAVED_KEY = 'glasswave_saved_movies_v1';
const CUSTOM_KEY = 'glasswave_custom_movies_v1';

interface MoviesViewProps {
  adBlockEnabled: boolean;
  onToggleAdBlock: () => void;
  onOpenInBrowser: (url: string) => void;
}

const FILTER_TABS: { id: MovieCategory; label: string }[] = [
  { id: 'all', label: 'All Sites' },
  { id: 'ad-supported', label: 'Free Ad-Supported' },
  { id: 'public-domain', label: 'Public Domain' },
  { id: 'library', label: 'Library Card' },
  { id: 'anime-docs', label: 'Anime & Docs' },
];

export const MoviesView: React.FC<MoviesViewProps> = ({
  adBlockEnabled,
  onToggleAdBlock,
  onOpenInBrowser,
}) => {
  const [category, setCategory] = useState<MovieCategory>('all');
  const [filterText, setFilterText] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [customPlatforms, setCustomPlatforms] = useState<MoviePlatform[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [addingOpen, setAddingOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] =
    useState<Exclude<MovieCategory, 'all' | 'saved'>>('ad-supported');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(customPlatforms));
    } catch {
      // ignore quota errors
    }
  }, [customPlatforms]);

  const allPlatforms = useMemo(
    () => [...customPlatforms, ...DEFAULT_PLATFORMS],
    [customPlatforms]
  );

  const visiblePlatforms = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return allPlatforms.filter((p) => {
      if (category === 'saved' && !savedIds.includes(p.id)) return false;
      if (category !== 'all' && category !== 'saved' && p.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.badgeText.toLowerCase().includes(q)
      );
    });
  }, [allPlatforms, category, filterText, savedIds]);

  const toggleSaved = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddPlatform = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    let url = newUrl.trim();
    if (!name || !url) {
      setFormError('Enter both a platform name and URL.');
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    try {
      new URL(url);
    } catch {
      setFormError('Please enter a valid web address.');
      return;
    }

    const badgeMap: Record<Exclude<MovieCategory, 'all' | 'saved'>, string> = {
      'ad-supported': 'Free · Ad-Supported',
      'public-domain': 'Free · Public Domain',
      library: 'Free · Library Card',
      'anime-docs': 'Free · Anime & Docs',
    };

    const entry: MoviePlatform = {
      id: `custom-${Date.now()}`,
      name,
      badgeText: badgeMap[newCategory],
      category: newCategory,
      description: newDesc.trim() || 'Saved custom streaming link.',
      url,
      accentClass: 'text-sky-300',
      isCustom: true,
    };

    setCustomPlatforms((prev) => [entry, ...prev]);
    setSavedIds((prev) => [entry.id, ...prev]);
    setNewName('');
    setNewUrl('');
    setNewDesc('');
    setFormError(null);
    setAddingOpen(false);
  };

  const handleRemoveCustom = (id: string) => {
    setCustomPlatforms((prev) => prev.filter((p) => p.id !== id));
    setSavedIds((prev) => prev.filter((s) => s !== id));
  };

  return (
    <div className="glass-panel rounded-[26px] p-5 sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center shrink-0">
            <Film className="w-5 h-5 text-sky-300" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
              Free &amp; Legal Movies
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Official free streaming platforms, public-domain film archives,
              and library cinema services.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAdBlock}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              adBlockEnabled
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AdBlock: {adBlockEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <div className="relative flex-1 sm:flex-none sm:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter movie platforms..."
              aria-label="Filter movie platforms"
              className="glass-input w-full rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setAddingOpen((o) => !o)}
            className="glass-pill-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {addingOpen ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 text-sky-300" />
                <span>Add Site</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optional Add Custom Site Drawer */}
      {addingOpen && (
        <form
          onSubmit={handleAddPlatform}
          className="rounded-2xl bg-black/35 border border-white/10 p-4 space-y-3"
        >
          <div className="text-xs font-semibold text-white">
            Pin a movie or streaming site
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Platform name"
              className="glass-input rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://example.com"
              className="glass-input rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(
                  e.target.value as Exclude<MovieCategory, 'all' | 'saved'>
                )
              }
              aria-label="Platform category"
              className="glass-input rounded-xl px-3 py-2 text-xs text-slate-100 cursor-pointer"
            >
              <option value="ad-supported" className="bg-slate-900">
                Free Ad-Supported
              </option>
              <option value="public-domain" className="bg-slate-900">
                Public Domain
              </option>
              <option value="library" className="bg-slate-900">
                Library Card
              </option>
              <option value="anime-docs" className="bg-slate-900">
                Anime &amp; Docs
              </option>
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short note or description (optional)"
              className="glass-input flex-1 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Save Platform
            </button>
          </div>
          {formError && (
            <p className="text-xs text-amber-300" role="alert">
              {formError}
            </p>
          )}
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Movie platform categories"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-white border border-sky-400/60 shadow-[0_0_12px_rgba(56,189,248,0.18)]'
                    : 'bg-white/[0.05] text-slate-300 border border-white/10 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            setCategory((prev) => (prev === 'saved' ? 'all' : 'saved'))
          }
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
            category === 'saved'
              ? 'bg-sky-500/20 text-sky-200 border border-sky-400/60'
              : 'bg-white/[0.05] text-slate-200 border border-white/10 hover:bg-white/10'
          }`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${
              category === 'saved' ? 'fill-current text-sky-300' : 'text-slate-300'
            }`}
          />
          <span>Saved ({savedIds.length})</span>
        </button>
      </div>

      {/* Platform Grid */}
      {visiblePlatforms.length === 0 ? (
        <div className="py-12 px-4 text-center space-y-2">
          <Film className="w-7 h-7 text-slate-400 mx-auto" />
          <p className="text-sm font-medium text-white">
            {category === 'saved'
              ? 'No saved platforms yet'
              : 'No platforms match your filter'}
          </p>
          <p className="text-xs text-slate-400">
            {category === 'saved'
              ? 'Click the bookmark icon on any card to keep it handy here.'
              : 'Try clearing the search box or switching categories.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setFilterText('');
            }}
            className="glass-pill-btn mt-2 px-4 py-1.5 rounded-full text-xs font-medium text-sky-200 cursor-pointer"
          >
            Show All Sites
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {visiblePlatforms.map((platform) => {
            const isSaved = savedIds.includes(platform.id);
            return (
              <article
                key={platform.id}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex flex-col justify-between gap-4 hover:border-sky-400/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={`font-display text-sm sm:text-[15px] font-bold truncate ${platform.accentClass}`}
                      >
                        {platform.name}
                      </h3>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {platform.badgeText}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {platform.isCustom && (
                        <button
                          type="button"
                          aria-label={`Remove ${platform.name}`}
                          onClick={() => handleRemoveCustom(platform.id)}
                          className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-slate-400 hover:text-red-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={
                          isSaved
                            ? `Remove ${platform.name} from saved`
                            : `Save ${platform.name}`
                        }
                        onClick={() => toggleSaved(platform.id)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                            : 'bg-white/[0.05] border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">
                    {platform.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenInBrowser(platform.url)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-sky-100 bg-sky-500/18 border border-sky-400/45 hover:bg-sky-500/28 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span>Open in Browser</span>
                  </button>

                  <a
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-100 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-300" />
                    <span>Visit</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
