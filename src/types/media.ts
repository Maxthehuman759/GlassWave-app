export type NavTab =
  | 'discover'
  | 'search'
  | 'games'
  | 'movies'
  | 'browser'
  | 'social'
  | 'ai'
  | 'library'
  | 'settings';

export type PlaybackMode = 'direct' | 'nocookie' | 'youtube';

export type SearchFilter =
  | 'all'
  | 'videos'
  | 'playlists'
  | 'channels'
  | 'shorts'
  | 'music';

export type AppearanceMode = 'dark' | 'light';

export type SurfaceEngine = 'liquid' | 'matte' | 'css';

export type FontSizeScale = 'compact' | 'default' | 'large';

export type FontStyleId =
  | 'jakarta'
  | 'dmsans'
  | 'bricolage'
  | 'lexend'
  | 'merriweather'
  | 'jetbrains'
  | 'fredoka';

export type BackgroundPresetId =
  | 'prism-horizon'
  | 'pixel-surfing'
  | 'retro-outrun'
  | 'cyber-chill'
  | 'pure-black'
  | 'midnight-aurora'
  | 'ocean-abyss'
  | 'crimson-ember'
  | 'custom';

export type DisguiseMode = 'off' | 'classroom' | 'newtab' | 'custom';

export interface LiquidGlassConfig {
  blur: number; // 0..32 px
  refraction: number; // 0..1
  chromaticAberration: number; // 0..0.25
  edgeHighlight: number; // 0..1
  specular: number; // 0..1
  fresnel: number; // 0..2
  distortion: number; // 0..1
  cornerRadius: number; // 8..44 px
  bevelZ: number; // 0..60
  opacity: number; // 0.15..1
  saturation: number; // 0..2
  brightness: number; // -0.4..0.4
  shadowOpacity: number; // 0..1
  shadowSpread: number; // 0..40 px
  bevelMode: '0' | '1' | '2' | '3';
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  durationSeconds: number;
  youtubeId?: string;
  youtubeQuery?: string;
}

export interface Playlist {
  id: string;
  name: string;
  subtitle: string;
  tracks: Track[];
  createdAt?: string;
}

export type ChannelTab = 'videos' | 'shorts' | 'playlists';

export interface SearchResult {
  id: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  isShort: boolean;
  thumbnail: string;
  kind?: 'video' | 'short' | 'playlist' | 'channel';
  description?: string;
  handle?: string;
}

export interface ChannelDetails {
  id: string;
  title: string;
  handle?: string;
  subscribers?: string;
  description?: string;
  avatar: string;
  banner?: string;
  tab: ChannelTab;
  items: SearchResult[];
}

export interface AppSettings {
  defaultMode: PlaybackMode;
  adBlockEnabled: boolean;
  sponsorBlockEnabled: boolean;
  autoplayNext: boolean;
  ambientWaves: boolean;
  appearanceMode: AppearanceMode;
  surfaceEngine: SurfaceEngine;
  glassConfig: LiquidGlassConfig;
  backgroundPreset: BackgroundPresetId;
  customWallpaperUrl: string;
  fontStyle: FontStyleId;
  fontSize: FontSizeScale;
  disguiseMode: DisguiseMode;
  cloakOnBailOnly: boolean;
  customDisguiseTitle: string;
  customDisguiseUrl: string;
}
