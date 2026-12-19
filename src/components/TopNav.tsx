import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { AppearanceMode, NavTab } from '../types/media';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  appearanceMode?: AppearanceMode;
  onToggleAppearance?: () => void;
}

const TABS: { id: NavTab; label: string }[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'search', label: 'Search' },
  { id: 'games', label: 'Games' },
  { id: 'movies', label: 'Movies' },
  { id: 'browser', label: 'Browser' },
  { id: 'social', label: 'Social Hub' },
  { id: 'ai', label: 'AI' },
  { id: 'library', label: 'Library' },
  { id: 'settings', label: 'Settings' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  appearanceMode = 'dark',
  onToggleAppearance,
}) => {
  return (
    <header className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-4">
      <div className="glass-panel rounded-full px-5 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 rounded-md"
        >
          GlassWave
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-0.5 sm:gap-1 mx-auto"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-sky-400/18 text-white border border-sky-400/60 shadow-[0_0_18px_rgba(56,189,248,0.22)]'
                    : 'text-slate-300 hover:text-white border border-transparent hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {onToggleAppearance ? (
          <button
            type="button"
            onClick={onToggleAppearance}
            aria-label={`Switch to ${appearanceMode === 'dark' ? 'light' : 'dark'} mode`}
            className="glass-pill-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {appearanceMode === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-sky-300" />
                <span>Dark</span>
              </>
            )}
          </button>
        ) : (
          <div className="hidden lg:block w-[76px] shrink-0" aria-hidden="true" />
        )}
      </div>
    </header>
  );
};
