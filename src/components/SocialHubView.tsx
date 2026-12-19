import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Globe,
  Heart,
  MessageSquare,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';

type SocialCategory =
  | 'all'
  | 'video'
  | 'communities'
  | 'chat'
  | 'shortform'
  | 'saved';

interface SocialPlatform {
  id: string;
  name: string;
  meta: string;
  category: Exclude<SocialCategory, 'all' | 'saved'>;
  description: string;
  url: string;
  accentClass: string;
  isCustom?: boolean;
}

interface CommunityNote {
  id: string;
  author: string;
  topic: 'Music' | 'Movies' | 'Gaming' | 'Chat';
  body: string;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
}

const DEFAULT_HUBS: SocialPlatform[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    meta: 'Video & Streams · Creator Feeds',
    category: 'video',
    description:
      'Subscriptions, creator premieres, live music streams, documentaries, and community posts in one place.',
    url: 'https://www.youtube.com',
    accentClass: 'text-rose-300',
  },
  {
    id: 'twitch',
    name: 'Twitch',
    meta: 'Video & Streams · Live Chat',
    category: 'video',
    description:
      'Watch live gaming, music production sessions, DJ sets, and hang out with creator communities.',
    url: 'https://www.twitch.tv',
    accentClass: 'text-violet-300',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    meta: 'Communities · Forums',
    category: 'communities',
    description:
      'Deep-dive subreddits for music discovery, film recommendations, retro gaming setups, and playlists.',
    url: 'https://www.reddit.com',
    accentClass: 'text-orange-300',
  },
  {
    id: 'letterboxd',
    name: 'Letterboxd',
    meta: 'Communities · Film Diary',
    category: 'communities',
    description:
      'Track watched movies, explore curated film lists, and read reviews from movie fans worldwide.',
    url: 'https://letterboxd.com',
    accentClass: 'text-emerald-300',
  },
  {
    id: 'discord',
    name: 'Discord',
    meta: 'Chat & Rooms · Voice',
    category: 'chat',
    description:
      'Join server hangouts, watch parties, study rooms, and music listening channels with friends.',
    url: 'https://discord.com/app',
    accentClass: 'text-indigo-300',
  },
  {
    id: 'bluesky',
    name: 'Bluesky',
    meta: 'Communities · Microblog',
    category: 'communities',
    description:
      'Open social feeds for artists, indie musicians, film buffs, and custom topic timelines.',
    url: 'https://bsky.app',
    accentClass: 'text-sky-300',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    meta: 'Short-Form · Vertical Clips',
    category: 'shortform',
    description:
      'Fast-paced music edits, film scenes, creator trends, and remix clips ready for quick browsing.',
    url: 'https://www.tiktok.com',
    accentClass: 'text-cyan-300',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    meta: 'Short-Form · Reels & Stories',
    category: 'shortform',
    description:
      'Follow artists, photographers, cinema accounts, and visual reels with your friend circle.',
    url: 'https://www.instagram.com',
    accentClass: 'text-pink-300',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    meta: 'Video & Streams · Indie Audio',
    category: 'video',
    description:
      'Discover bedroom producers, unreleased mixes, comments on waveforms, and underground electronic scenes.',
    url: 'https://soundcloud.com',
    accentClass: 'text-amber-300',
  },
  {
    id: 'x',
    name: 'X',
    meta: 'Short-Form · Live Updates',
    category: 'shortform',
    description:
      'Real-time release announcements, creator threads, sports highlights, and trending media chatter.',
    url: 'https://x.com',
    accentClass: 'text-slate-100',
  },
  {
    id: 'mastodon',
    name: 'Mastodon',
    meta: 'Chat & Rooms · Federated',
    category: 'chat',
    description:
      'Chronological, ad-free community instances focused on technology, art, cinema, and open culture.',
    url: 'https://mastodon.social',
    accentClass: 'text-purple-300',
  },
  {
    id: 'lastfm',
    name: 'Last.fm',
    meta: 'Communities · Music Stats',
    category: 'communities',
    description:
      'Log listening history, discover similar artists, and share weekly music charts with friends.',
    url: 'https://www.last.fm',
    accentClass: 'text-red-300',
  },
];

const SAVED_HUBS_KEY = 'glasswave_saved_social_v1';
const CUSTOM_HUBS_KEY = 'glasswave_custom_social_v1';
const NOTES_KEY = 'glasswave_social_notes_v1';

const CATEGORY_TABS: { id: SocialCategory; label: string }[] = [
  { id: 'all', label: 'All Hubs' },
  { id: 'video', label: 'Video & Streams' },
  { id: 'communities', label: 'Communities' },
  { id: 'chat', label: 'Chat & Rooms' },
  { id: 'shortform', label: 'Short-Form' },
];

interface SocialHubViewProps {
  onOpenInBrowser: (url: string) => void;
}

export const SocialHubView: React.FC<SocialHubViewProps> = ({
  onOpenInBrowser,
}) => {
  const [category, setCategory] = useState<SocialCategory>('all');
  const [filterText, setFilterText] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_HUBS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [customHubs, setCustomHubs] = useState<SocialPlatform[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_HUBS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [notes, setNotes] = useState<CommunityNote[]>(() => {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Add link form
  const [addingLink, setAddingLink] = useState(false);
  const [linkName, setLinkName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [linkCategory, setLinkCategory] =
    useState<Exclude<SocialCategory, 'all' | 'saved'>>('communities');
  const [linkError, setLinkError] = useState<string | null>(null);

  // Quick note form
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteTopic, setNoteTopic] = useState<CommunityNote['topic']>('Music');
  const [noteBody, setNoteBody] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_HUBS_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_HUBS_KEY, JSON.stringify(customHubs));
    } catch {
      // ignore storage errors
    }
  }, [customHubs]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  const allHubs = useMemo(
    () => [...customHubs, ...DEFAULT_HUBS],
    [customHubs]
  );

  const visibleHubs = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return allHubs.filter((hub) => {
      if (category === 'saved' && !savedIds.includes(hub.id)) return false;
      if (category !== 'all' && category !== 'saved' && hub.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        hub.name.toLowerCase().includes(q) ||
        hub.description.toLowerCase().includes(q) ||
        hub.meta.toLowerCase().includes(q)
      );
    });
  }, [allHubs, category, filterText, savedIds]);

  const toggleSaved = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    const name = linkName.trim();
    let url = linkUrl.trim();
    if (!name || !url) {
      setLinkError('Enter both a name and URL.');
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    try {
      new URL(url);
    } catch {
      setLinkError('Please enter a valid web address.');
      return;
    }

    const metaMap: Record<Exclude<SocialCategory, 'all' | 'saved'>, string> = {
      video: 'Video & Streams · Saved Link',
      communities: 'Communities · Saved Link',
      chat: 'Chat & Rooms · Saved Link',
      shortform: 'Short-Form · Saved Link',
    };

    const entry: SocialPlatform = {
      id: `custom-hub-${Date.now()}`,
      name,
      meta: metaMap[linkCategory],
      category: linkCategory,
      description: linkDesc.trim() || 'Custom pinned social or community link.',
      url,
      accentClass: 'text-sky-300',
      isCustom: true,
    };

    setCustomHubs((prev) => [entry, ...prev]);
    setSavedIds((prev) => [entry.id, ...prev]);
    setLinkName('');
    setLinkUrl('');
    setLinkDesc('');
    setLinkError(null);
    setAddingLink(false);
  };

  const handlePostNote = (e: React.FormEvent) => {
    e.preventDefault();
    const body = noteBody.trim();
    if (!body) return;
    const entry: CommunityNote = {
      id: `note-${Date.now()}`,
      author: noteAuthor.trim() || 'You',
      topic: noteTopic,
      body,
      createdAt: new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      }),
      likes: 0,
      likedByMe: false,
    };
    setNotes((prev) => [entry, ...prev]);
    setNoteBody('');
  };

  const handleToggleLike = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== id) return n;
        const liked = !n.likedByMe;
        return {
          ...n,
          likedByMe: liked,
          likes: Math.max(0, n.likes + (liked ? 1 : -1)),
        };
      })
    );
  };

  return (
    <div className="space-y-5">
      {/* Main Social Hub Directory Panel */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                Social Hub
              </h2>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                Jump into video streams, creator communities, and chat rooms—or
                pin your own links locally.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:flex-none sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter social hubs..."
                aria-label="Filter social hubs"
                className="glass-input w-full rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-400"
              />
            </div>

            <button
              type="button"
              onClick={() => setAddingLink((v) => !v)}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {addingLink ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 text-sky-300" />
                  <span>Add Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Add Custom Hub Form */}
        {addingLink && (
          <form
            onSubmit={handleAddLink}
            className="rounded-2xl bg-black/35 border border-white/10 p-4 space-y-3"
          >
            <div className="text-xs font-semibold text-white">
              Pin a social profile, server, or forum
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
                placeholder="Hub or community name"
                className="glass-input rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
              />
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="glass-input rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
              />
              <select
                value={linkCategory}
                onChange={(e) =>
                  setLinkCategory(
                    e.target.value as Exclude<SocialCategory, 'all' | 'saved'>
                  )
                }
                aria-label="Social hub category"
                className="glass-input rounded-xl px-3 py-2 text-xs text-slate-100 cursor-pointer"
              >
                <option value="communities" className="bg-slate-900">
                  Communities
                </option>
                <option value="video" className="bg-slate-900">
                  Video &amp; Streams
                </option>
                <option value="chat" className="bg-slate-900">
                  Chat &amp; Rooms
                </option>
                <option value="shortform" className="bg-slate-900">
                  Short-Form
                </option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={linkDesc}
                onChange={(e) => setLinkDesc(e.target.value)}
                placeholder="Short description (optional)"
                className="glass-input flex-1 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Hub
              </button>
            </div>
            {linkError && (
              <p className="text-xs text-amber-300" role="alert">
                {linkError}
              </p>
            )}
          </form>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Social hub categories"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_TABS.map((tab) => {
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

        {/* Hubs Grid */}
        {visibleHubs.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <Users className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-white">
              {category === 'saved'
                ? 'No saved social hubs yet'
                : 'No hubs match your filter'}
            </p>
            <p className="text-xs text-slate-400">
              {category === 'saved'
                ? 'Bookmark any platform card to pin it in your Saved view.'
                : 'Try a different search term or show all hubs.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setFilterText('');
              }}
              className="glass-pill-btn mt-2 px-4 py-1.5 rounded-full text-xs font-medium text-sky-200 cursor-pointer"
            >
              Show All Hubs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {visibleHubs.map((hub) => {
              const isSaved = savedIds.includes(hub.id);
              return (
                <article
                  key={hub.id}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex flex-col justify-between gap-4 hover:border-sky-400/40 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3
                          className={`font-display text-sm sm:text-[15px] font-bold truncate ${hub.accentClass}`}
                        >
                          {hub.name}
                        </h3>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {hub.meta}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {hub.isCustom && (
                          <button
                            type="button"
                            aria-label={`Remove ${hub.name}`}
                            onClick={() => {
                              setCustomHubs((prev) =>
                                prev.filter((item) => item.id !== hub.id)
                              );
                              setSavedIds((prev) =>
                                prev.filter((id) => id !== hub.id)
                              );
                            }}
                            className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-slate-400 hover:text-red-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={
                            isSaved
                              ? `Remove ${hub.name} from saved`
                              : `Save ${hub.name}`
                          }
                          onClick={() => toggleSaved(hub.id)}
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

                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {hub.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenInBrowser(hub.url)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-sky-100 bg-sky-500/18 border border-sky-400/45 hover:bg-sky-500/28 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                      <span>Open in Browser</span>
                    </button>

                    <a
                      href={hub.url}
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

      {/* Personal Status & Recommendations Board (Local Zero-Login) */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4 text-sky-300" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Watchlist &amp; Listening Notes
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Jot down movies to watch, tracks to share, or links to revisit.
              Saved privately on this device.
            </p>
          </div>
        </div>

        <form onSubmit={handlePostNote} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={noteAuthor}
              onChange={(e) => setNoteAuthor(e.target.value)}
              placeholder="Display name (optional)"
              className="glass-input sm:w-44 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <select
              value={noteTopic}
              onChange={(e) =>
                setNoteTopic(e.target.value as CommunityNote['topic'])
              }
              aria-label="Note topic"
              className="glass-input sm:w-32 rounded-xl px-3 py-2 text-xs text-slate-100 cursor-pointer"
            >
              <option value="Music" className="bg-slate-900">
                Music
              </option>
              <option value="Movies" className="bg-slate-900">
                Movies
              </option>
              <option value="Gaming" className="bg-slate-900">
                Gaming
              </option>
              <option value="Chat" className="bg-slate-900">
                Chat
              </option>
            </select>
            <input
              type="text"
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Drop a movie rec, album note, or hangout link..."
              className="glass-input flex-1 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>
          </div>
        </form>

        {notes.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No notes posted yet. Add your first movie pick or track note above.
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {notes.map((note) => (
              <div
                key={note.id}
                className="py-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-white">
                      {note.author}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{note.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{note.createdAt}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 break-words">
                    {note.body}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={note.likedByMe ? 'Unlike note' : 'Like note'}
                    onClick={() => handleToggleLike(note.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs tabular-nums transition-colors cursor-pointer ${
                      note.likedByMe
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Heart
                      className={`w-3 h-3 ${
                        note.likedByMe ? 'fill-current' : ''
                      }`}
                    />
                    <span>{note.likes}</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() =>
                      setNotes((prev) => prev.filter((n) => n.id !== note.id))
                    }
                    className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-slate-400 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
