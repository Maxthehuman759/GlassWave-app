import React, { useRef, useState } from 'react';
import {
  FileText,
  Film,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SearchFilter } from '../types/media';

interface ConverterSearchBarProps {
  onConvertUrl: (url: string) => Promise<void>;
  onReloadQueue: () => void;
  onOpenViewTxt: () => void;
  onImportFile: (file: File) => void;
  onSearchYouTube: (query: string, filter: SearchFilter) => void;
  onOpenShorts: () => void;
  onOpenForYou: () => void;
  isConverting: boolean;
  isSearching: boolean;
}

export const ConverterSearchBar: React.FC<ConverterSearchBarProps> = ({
  onConvertUrl,
  onReloadQueue,
  onOpenViewTxt,
  onImportFile,
  onSearchYouTube,
  onOpenShorts,
  onOpenForYou,
  isConverting,
  isSearching,
}) => {
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState<SearchFilter>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleConvertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistUrl.trim() || isConverting) return;
    await onConvertUrl(playlistUrl.trim());
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearching) return;
    onSearchYouTube(searchQuery.trim(), searchFilter);
  };

  return (
    <section
      aria-label="Playlist converter and YouTube search"
      className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 mt-4"
    >
      <div className="glass-panel rounded-[26px] p-4 sm:p-5 grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        {/* Left: Playlist URL Converter & Exportify Tools */}
        <div className="xl:col-span-6 space-y-2.5">
          <form
            onSubmit={handleConvertSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="text"
              value={playlistUrl}
              onChange={(e) => setPlaylistUrl(e.target.value)}
              placeholder="Paste Spotify, YouTube, or .txt playlist URL to convert..."
              aria-label="Playlist URL to convert"
              className="glass-input flex-1 rounded-full px-4 py-2.5 text-sm text-white placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={isConverting}
              className="px-5 py-2.5 min-h-[42px] rounded-full text-sm font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_24px_rgba(14,165,233,0.38)]"
            >
              {isConverting ? 'Converting...' : 'Convert & Play'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onReloadQueue}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-300" />
              <span>Reload</span>
            </button>

            <button
              type="button"
              onClick={onOpenViewTxt}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-300" />
              <span>View .txt</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-slate-300" />
              <span>Exportify .csv/.txt</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportFile(file);
                  e.target.value = '';
                }
              }}
            />
          </div>
        </div>

        {/* Right: YouTube Search, Filter, Shorts & For You */}
        <div className="xl:col-span-6 space-y-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search YouTube videos, channels, or Shorts (e.g. car edit)..."
              aria-label="Search YouTube videos, channels, or Shorts"
              className="glass-input w-full rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="YouTube search scope"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value as SearchFilter)}
              className="glass-input rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-100 cursor-pointer"
            >
              <option value="all" className="bg-slate-900">
                All YouTube
              </option>
              <option value="videos" className="bg-slate-900">
                Videos
              </option>
              <option value="playlists" className="bg-slate-900">
                Playlists
              </option>
              <option value="channels" className="bg-slate-900">
                Channels
              </option>
              <option value="shorts" className="bg-slate-900">
                Shorts Only
              </option>
              <option value="music" className="bg-slate-900">
                Music &amp; Audio
              </option>
            </select>

            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim()) {
                  onSearchYouTube(searchQuery.trim(), searchFilter);
                } else {
                  onOpenForYou();
                }
              }}
              className="glass-pill-btn px-4 py-1.5 rounded-full text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>

            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim()) {
                  onSearchYouTube(searchQuery.trim(), 'shorts');
                } else {
                  onOpenShorts();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-sky-200 bg-sky-500/15 border border-sky-400/40 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 text-sky-300" />
              <span>Shorts</span>
            </button>

            <button
              type="button"
              onClick={onOpenForYou}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              <span>For You</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
