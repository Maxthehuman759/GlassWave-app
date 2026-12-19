import React, { useRef, useState } from 'react';
import {
  Droplets,
  Eye,
  Globe,
  Image as ImageIcon,
  Layers,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Type,
  Upload,
} from 'lucide-react';
import cyberChillWallpaper from '../assets/images/cyber_waifu_chill_1797197903816.jpg';
import { AppleLiquidGlassPlayground } from './AppleLiquidGlassPlayground';
import {
  AppSettings,
  BackgroundPresetId,
  DisguiseMode,
  FontSizeScale,
  FontStyleId,
  LiquidGlassConfig,
  PlaybackMode,
  SurfaceEngine,
} from '../types/media';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetAll: () => void;
  onTriggerBailCover: () => void;
}

export const DEFAULT_GLASS_CONFIG: LiquidGlassConfig = {
  blur: 11,
  refraction: 0.33,
  chromaticAberration: 0.05,
  edgeHighlight: 0.24,
  specular: 0.28,
  fresnel: 1.0,
  distortion: 0.0,
  cornerRadius: 26,
  bevelZ: 40,
  opacity: 0.44,
  saturation: 1.55,
  brightness: 0,
  shadowOpacity: 0.72,
  shadowSpread: 48,
  bevelMode: '0',
};

const QUICK_PRESETS: { name: string; config: Partial<LiquidGlassConfig> }[] = [
  {
    name: 'Apple Clear (0 Blur, 0.33 Refract, R40)',
    config: {
      blur: 0,
      refraction: 0.33,
      chromaticAberration: 0.05,
      edgeHighlight: 0.25,
      specular: 0.3,
      cornerRadius: 40,
      bevelZ: 40,
      opacity: 0.35,
    },
  },
  {
    name: 'Frosted Panel',
    config: {
      blur: 16,
      refraction: 0.18,
      chromaticAberration: 0.02,
      edgeHighlight: 0.22,
      specular: 0.25,
      cornerRadius: 26,
      opacity: 0.5,
    },
  },
  {
    name: 'Dark Glass',
    config: {
      blur: 12,
      refraction: 0.25,
      edgeHighlight: 0.18,
      specular: 0.18,
      opacity: 0.76,
      brightness: -0.15,
    },
  },
  {
    name: 'Button Mode',
    config: {
      blur: 8,
      refraction: 0.45,
      edgeHighlight: 0.45,
      specular: 0.5,
      cornerRadius: 22,
      opacity: 0.42,
    },
  },
  {
    name: 'Dome Magnifier',
    config: {
      blur: 2,
      refraction: 0.72,
      chromaticAberration: 0.12,
      distortion: 0.38,
      fresnel: 1.5,
      cornerRadius: 36,
      opacity: 0.32,
    },
  },
];

const BACKGROUND_PRESETS: {
  id: BackgroundPresetId;
  name: string;
  badge?: string;
  desc: string;
  swatch: string;
}[] = [
  {
    id: 'prism-horizon',
    name: 'Prism Horizon',
    desc: 'Default sweeping dichroic glass wave',
    swatch: 'from-cyan-700 via-slate-900 to-amber-700',
  },
  {
    id: 'pixel-surfing',
    name: 'Pixel Surfing',
    badge: 'Animated',
    desc: 'Animated 16-bit arcade wave with foam spray',
    swatch: 'from-sky-400 via-cyan-600 to-blue-900',
  },
  {
    id: 'retro-outrun',
    name: 'Retro Outrun',
    badge: 'Animated',
    desc: 'Animated 80s synthwave perspective grid & stars',
    swatch: 'from-fuchsia-600 via-purple-900 to-cyan-500',
  },
  {
    id: 'cyber-chill',
    name: 'Cyber Waifu Chill',
    badge: 'Animated',
    desc: 'Animated lo-fi anime girl with glowing neon, rain & skyline',
    swatch: 'from-indigo-600 via-purple-800 to-sky-500',
  },
  {
    id: 'pure-black',
    name: 'Pure Black',
    desc: 'Pitch-black OLED minimal canvas',
    swatch: 'from-black via-neutral-950 to-black',
  },
  {
    id: 'midnight-aurora',
    name: 'Midnight Aurora',
    desc: 'Vibrant cyan & indigo liquid mesh',
    swatch: 'from-sky-500 via-indigo-800 to-emerald-700',
  },
  {
    id: 'ocean-abyss',
    name: 'Ocean Abyss',
    desc: 'Deep teal & sapphire refraction gradient',
    swatch: 'from-teal-500 via-cyan-900 to-slate-950',
  },
  {
    id: 'crimson-ember',
    name: 'Crimson Ember',
    desc: 'Warm obsidian, rose & amber glow',
    swatch: 'from-rose-600 via-red-950 to-amber-600',
  },
  {
    id: 'custom',
    name: 'Custom Wallpaper',
    desc: 'Your own image URL or uploaded picture',
    swatch: 'from-slate-800 via-slate-900 to-slate-950',
  },
];

const FONT_STYLES: {
  id: FontStyleId;
  name: string;
  tag: string;
  desc: string;
  cssFamily: string;
}[] = [
  {
    id: 'jakarta',
    name: 'Plus Jakarta + Outfit',
    tag: 'Default Glass',
    desc: 'Clean frosted-glass geometry',
    cssFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'dmsans',
    name: 'DM Sans',
    tag: 'Minimal Sans',
    desc: 'Neutral studio clarity',
    cssFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'bricolage',
    name: 'Bricolage Grotesque',
    tag: 'Tech Display',
    desc: 'Sharp editorial angles',
    cssFamily: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'lexend',
    name: 'Lexend',
    tag: 'Readable Soft',
    desc: 'Effortless fast scanning',
    cssFamily: '"Lexend", ui-sans-serif, system-ui, sans-serif',
  },
  {
    id: 'merriweather',
    name: 'Merriweather',
    tag: 'Editorial Serif',
    desc: 'Classic academic study paper',
    cssFamily: '"Merriweather", Georgia, serif',
  },
  {
    id: 'jetbrains',
    name: 'JetBrains Mono',
    tag: 'Terminal Mono',
    desc: 'Precision code aesthetic',
    cssFamily: '"JetBrains Mono", ui-monospace, monospace',
  },
  {
    id: 'fredoka',
    name: 'Fredoka',
    tag: 'Rounded Play',
    desc: 'Friendly arcade curves',
    cssFamily: '"Fredoka", ui-sans-serif, system-ui, sans-serif',
  },
];

const DISGUISE_OPTIONS: {
  id: DisguiseMode;
  title: string;
  desc: string;
  targetUrl: string;
}[] = [
  {
    id: 'off',
    title: 'Off (GlassWave)',
    desc: 'Standard GlassWave tab title & icon',
    targetUrl: 'GlassWave Media Hub',
  },
  {
    id: 'classroom',
    title: 'Google Classroom',
    desc: 'Looks like Home - Classroom with full class cards',
    targetUrl: 'https://classroom.google.com/',
  },
  {
    id: 'newtab',
    title: 'Google New Tab',
    desc: 'Looks like a fresh Chrome New Tab page',
    targetUrl: 'https://www.google.com/',
  },
  {
    id: 'custom',
    title: 'Custom Site / Disguise',
    desc: 'Your own tab title, icon, and safe URL',
    targetUrl: 'Custom Safe Cover',
  },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAll,
  onTriggerBailCover,
}) => {
  const [draftGlass, setDraftGlass] = useState<LiquidGlassConfig>(
    settings.glassConfig
  );
  const [appliedBanner, setAppliedBanner] = useState(false);
  const wallpaperInputRef = useRef<HTMLInputElement | null>(null);
  const colorInputRef = useRef<HTMLInputElement | null>(null);

  const updateGlassField = <K extends keyof LiquidGlassConfig>(
    key: K,
    val: LiquidGlassConfig[K]
  ) => {
    const next = { ...draftGlass, [key]: val };
    setDraftGlass(next);
    onUpdateSettings({ ...settings, glassConfig: next });
  };

  const applyPreset = (partial: Partial<LiquidGlassConfig>) => {
    const next = { ...draftGlass, ...partial };
    setDraftGlass(next);
    onUpdateSettings({ ...settings, glassConfig: next });
  };

  const handleSurfaceEngineChange = (engine: SurfaceEngine) => {
    let nextGlass = { ...draftGlass };
    if (engine === 'liquid') {
      nextGlass = { ...nextGlass, blur: 11, opacity: 0.44, edgeHighlight: 0.24 };
    } else if (engine === 'matte') {
      nextGlass = { ...nextGlass, blur: 24, opacity: 0.72, edgeHighlight: 0.14 };
    } else {
      nextGlass = { ...nextGlass, blur: 0, opacity: 0.88, edgeHighlight: 0.12 };
    }
    setDraftGlass(nextGlass);
    onUpdateSettings({
      ...settings,
      surfaceEngine: engine,
      glassConfig: nextGlass,
    });
  };

  const handleUploadWallpaper = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateSettings({
        ...settings,
        backgroundPreset: 'custom',
        customWallpaperUrl: String(reader.result || ''),
      });
    };
    reader.readAsDataURL(file);
  };

  const activeTargetUrl =
    settings.disguiseMode === 'custom'
      ? settings.customDisguiseUrl || 'https://docs.google.com/'
      : DISGUISE_OPTIONS.find((d) => d.id === settings.disguiseMode)?.targetUrl ||
        'https://classroom.google.com/';

  return (
    <div className="space-y-5">
      {/* Section 1: Settings & Disguiser + Appearance + Surface Engine + Liquid Glass Playground */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-display text-xl sm:text-2xl font-bold text-white">
              <SlidersHorizontal className="w-5 h-5 text-sky-400" />
              <span>Settings &amp; Disguiser</span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl">
              Customize Dark/Light theme, Liquid Glass vs Matte Glass vs True CSS, backgrounds, typography, tab cloaking, and Bail escape.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftGlass(DEFAULT_GLASS_CONFIG);
              onResetAll();
            }}
            className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Appearance Mode */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">
              Appearance Mode
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Dark mode is default; switch to Light mode anytime for bright rooms.
            </div>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-black/45 border border-white/15 self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, appearanceMode: 'dark' })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                settings.appearanceMode === 'dark'
                  ? 'bg-[#0EA5E9] text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark (Default)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, appearanceMode: 'light' })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                settings.appearanceMode === 'light'
                  ? 'bg-[#0EA5E9] text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
          </div>
        </div>

        {/* Surface Engine */}
        <div className="pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <Droplets className="w-4 h-4 text-sky-400" />
              <span>Surface Engine (Liquid Glass vs Matte Glass vs True CSS)</span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Choose refractive Liquid Glass, frosted Matte Glass, or zero-blur flat True CSS cards.
            </div>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-black/45 border border-white/15 self-start md:self-auto">
            {(
              [
                { id: 'liquid', label: 'Liquid Glass', icon: Droplets },
                { id: 'matte', label: 'Matte Glass', icon: Layers },
                { id: 'css', label: 'True CSS', icon: Sparkles },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = settings.surfaceEngine === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSurfaceEngineChange(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0EA5E9] text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Liquid Glass Playground */}
        <div className="pt-4 border-t border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <Droplets className="w-4 h-4 text-sky-400" />
                <span>Liquid Glass Interactive Playground</span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                WebGL multi-pass shader pipeline with live refraction, chromatic aberration, and bevel tuning. Drag the panel below!
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({ ...settings, glassConfig: draftGlass });
                  setAppliedBanner(true);
                  window.setTimeout(() => setAppliedBanner(false), 1600);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer whitespace-nowrap"
              >
                {appliedBanner ? 'Applied!' : 'Apply to Entire App'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraftGlass(DEFAULT_GLASS_CONFIG);
                  onUpdateSettings({
                    ...settings,
                    glassConfig: DEFAULT_GLASS_CONFIG,
                  });
                }}
                className="glass-pill-btn inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-medium text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 mr-1">Quick Presets:</span>
            {QUICK_PRESETS.map((preset) => {
              const isMatch =
                preset.config.blur === draftGlass.blur &&
                preset.config.refraction === draftGlass.refraction &&
                (preset.config.cornerRadius === undefined ||
                  preset.config.cornerRadius === draftGlass.cornerRadius);
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset.config)}
                  className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                    isMatch
                      ? 'bg-sky-500/20 border-sky-400/70 text-sky-100'
                      : 'glass-pill-btn text-slate-200 hover:border-sky-400/60'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          {/* Real-Time WebGL Apple Liquid Glass Optical Stage */}
          <AppleLiquidGlassPlayground
            config={draftGlass}
            backgroundPreset={settings.backgroundPreset}
            customWallpaperUrl={settings.customWallpaperUrl}
          />

          {/* 15-Parameter Tuning Grid matching screenshot 1 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              {
                label: 'Blur Amount',
                val: `${draftGlass.blur}`,
                min: 0,
                max: 32,
                step: 1,
                key: 'blur' as const,
              },
              {
                label: 'Refraction',
                val: draftGlass.refraction.toFixed(2),
                min: 0,
                max: 1,
                step: 0.01,
                key: 'refraction' as const,
              },
              {
                label: 'Chrom. Aberration',
                val: draftGlass.chromaticAberration.toFixed(2),
                min: 0,
                max: 0.25,
                step: 0.01,
                key: 'chromaticAberration' as const,
              },
              {
                label: 'Edge Highlight',
                val: draftGlass.edgeHighlight.toFixed(2),
                min: 0,
                max: 1,
                step: 0.01,
                key: 'edgeHighlight' as const,
              },
              {
                label: 'Specular',
                val: draftGlass.specular.toFixed(2),
                min: 0,
                max: 1,
                step: 0.01,
                key: 'specular' as const,
              },
              {
                label: 'Fresnel',
                val: draftGlass.fresnel.toFixed(1),
                min: 0,
                max: 2,
                step: 0.1,
                key: 'fresnel' as const,
              },
              {
                label: 'Distortion',
                val: draftGlass.distortion.toFixed(2),
                min: 0,
                max: 1,
                step: 0.01,
                key: 'distortion' as const,
              },
              {
                label: 'Corner Radius',
                val: `${draftGlass.cornerRadius}px`,
                min: 8,
                max: 44,
                step: 1,
                key: 'cornerRadius' as const,
              },
              {
                label: 'Z-Radius (Bevel)',
                val: `${draftGlass.bevelZ}`,
                min: 0,
                max: 60,
                step: 1,
                key: 'bevelZ' as const,
              },
              {
                label: 'Opacity',
                val: draftGlass.opacity.toFixed(2),
                min: 0.15,
                max: 1,
                step: 0.01,
                key: 'opacity' as const,
              },
              {
                label: 'Saturation',
                val: draftGlass.saturation.toFixed(2),
                min: 0.5,
                max: 2,
                step: 0.05,
                key: 'saturation' as const,
              },
              {
                label: 'Brightness',
                val: draftGlass.brightness.toFixed(2),
                min: -0.4,
                max: 0.4,
                step: 0.02,
                key: 'brightness' as const,
              },
              {
                label: 'Shadow Opacity',
                val: draftGlass.shadowOpacity.toFixed(2),
                min: 0,
                max: 1,
                step: 0.05,
                key: 'shadowOpacity' as const,
              },
              {
                label: 'Shadow Spread',
                val: `${draftGlass.shadowSpread}px`,
                min: 0,
                max: 64,
                step: 1,
                key: 'shadowSpread' as const,
              },
            ].map((item) => (
              <div
                key={item.key}
                className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300 truncate">{item.label}</span>
                  <span className="font-mono text-sky-300 tabular-nums shrink-0">
                    {item.val}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={item.label}
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={draftGlass[item.key]}
                  onChange={(e) =>
                    updateGlassField(item.key, Number(e.target.value))
                  }
                  className="w-full h-1.5 bg-slate-700/80 rounded-full appearance-none cursor-pointer accent-sky-400"
                />
              </div>
            ))}

            {/* 15th slot: Bevel Mode Dropdown */}
            <div className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-300">Bevel Mode</span>
                <span className="font-mono text-sky-300">
                  Mode ({draftGlass.bevelMode})
                </span>
              </div>
              <select
                aria-label="Bevel mode"
                value={draftGlass.bevelMode}
                onChange={(e) =>
                  updateGlassField(
                    'bevelMode',
                    e.target.value as LiquidGlassConfig['bevelMode']
                  )
                }
                className="glass-input w-full rounded-lg px-2.5 py-1 text-xs text-white cursor-pointer"
              >
                <option value="0" className="bg-slate-900">
                  0: Biconvex
                </option>
                <option value="1" className="bg-slate-900">
                  1: Concave
                </option>
                <option value="2" className="bg-slate-900">
                  2: Flat Rim
                </option>
                <option value="3" className="bg-slate-900">
                  3: Prism Edge
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Backgrounds & Custom Wallpaper */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-5">
        <div>
          <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
            <ImageIcon className="w-4 h-4 text-sky-400" />
            <span>Backgrounds &amp; Custom Wallpaper</span>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Pick a built-in background (including Pure Black) or upload/paste your own custom wallpaper.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BACKGROUND_PRESETS.map((bg) => {
            const active = settings.backgroundPreset === bg.id;
            const customIsColor =
              settings.customWallpaperUrl.startsWith('#') ||
              settings.customWallpaperUrl.startsWith('rgb');
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, backgroundPreset: bg.id })
                }
                className={`text-left p-3.5 rounded-2xl border flex items-center gap-3.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/70'
                    : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${bg.swatch} border border-white/20 shrink-0 overflow-hidden relative flex items-center justify-center`}
                  style={
                    bg.id === 'custom' && customIsColor
                      ? { background: settings.customWallpaperUrl }
                      : undefined
                  }
                >
                  {bg.id === 'cyber-chill' && (
                    <img
                      src={cyberChillWallpaper}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                  {bg.id === 'custom' &&
                    settings.customWallpaperUrl &&
                    !customIsColor && (
                      <img
                        src={settings.customWallpaperUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  {bg.id === 'prism-horizon' && (
                    <svg viewBox="0 0 44 44" className="w-full h-full">
                      <rect width="44" height="44" fill="#06121C" />
                      <path
                        d="M-4,36 C8,22 18,22 30,10 C36,4 42,2 48,0 L48,18 C36,24 24,34 10,44 Z"
                        fill="#38BDF8"
                        opacity="0.75"
                      />
                      <path
                        d="M6,44 C18,30 28,20 44,12 L44,24 C32,32 22,38 14,44 Z"
                        fill="#FDE68A"
                        opacity="0.55"
                      />
                    </svg>
                  )}
                  {bg.id === 'pixel-surfing' && (
                    <svg viewBox="0 0 44 44" className="w-full h-full">
                      <rect width="44" height="44" fill="#06B6D4" />
                      <circle cx="32" cy="11" r="5" fill="#FDE047" />
                      <path
                        d="M0,26 C10,20 18,32 28,24 C36,18 40,26 44,22 L44,44 L0,44 Z"
                        fill="#0284C7"
                      />
                      <path
                        d="M0,26 C10,20 18,32 28,24 C36,18 40,26 44,22"
                        fill="none"
                        stroke="#E0F2FE"
                        strokeWidth="2.5"
                      />
                    </svg>
                  )}
                  {bg.id === 'retro-outrun' && (
                    <svg viewBox="0 0 44 44" className="w-full h-full">
                      <rect width="44" height="44" fill="#180630" />
                      <circle cx="22" cy="18" r="9" fill="#F43F5E" />
                      <line x1="0" y1="26" x2="44" y2="26" stroke="#22D3EE" strokeWidth="1.5" />
                      <line x1="22" y1="26" x2="4" y2="44" stroke="#EC4899" strokeWidth="1.2" />
                      <line x1="22" y1="26" x2="40" y2="44" stroke="#EC4899" strokeWidth="1.2" />
                    </svg>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <span className="truncate">{bg.name}</span>
                    {bg.badge && (
                      <span className="text-[11px] font-normal text-sky-300 shrink-0">
                        · {bg.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                    {bg.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Background Image URL, Upload & Color Picker Bar */}
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="gw-custom-wallpaper-url"
              className="text-xs font-medium text-slate-200"
            >
              Custom Background Image URL
            </label>
            {settings.backgroundPreset === 'custom' &&
              settings.customWallpaperUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      backgroundPreset: 'cyber-chill',
                      customWallpaperUrl: '',
                    })
                  }
                  className="text-[11px] text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  Clear custom
                </button>
              )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="gw-custom-wallpaper-url"
              type="text"
              value={
                settings.customWallpaperUrl.startsWith('#') ||
                settings.customWallpaperUrl.startsWith('data:')
                  ? ''
                  : settings.customWallpaperUrl
              }
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  backgroundPreset: e.target.value.trim()
                    ? 'custom'
                    : settings.backgroundPreset,
                  customWallpaperUrl: e.target.value,
                })
              }
              placeholder="Paste any https:// image or wallpaper URL..."
              className="glass-input flex-1 rounded-full px-4 py-2 text-xs text-white placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={() => wallpaperInputRef.current?.click()}
              className="glass-pill-btn inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Image</span>
            </button>
            <button
              type="button"
              onClick={() => colorInputRef.current?.click()}
              className="glass-pill-btn inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span
                className="w-3.5 h-3.5 rounded border border-white/40 shrink-0"
                style={{
                  backgroundColor: settings.customWallpaperUrl.startsWith('#')
                    ? settings.customWallpaperUrl
                    : '#090D16',
                }}
              />
              <span>Color</span>
            </button>
            <input
              ref={wallpaperInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadWallpaper(file);
              }}
            />
            <input
              ref={colorInputRef}
              type="color"
              aria-label="Pick custom background color"
              value={
                settings.customWallpaperUrl.startsWith('#')
                  ? settings.customWallpaperUrl
                  : '#090D16'
              }
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  backgroundPreset: 'custom',
                  customWallpaperUrl: e.target.value,
                })
              }
              className="sr-only"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Font Style & Size */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
              <Type className="w-4 h-4 text-sky-400" />
              <span>Font Style &amp; Size</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Changes UI headings, playlist rows, and controls across the whole app immediately.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-black/45 border border-white/15 self-start sm:self-auto">
            {(['compact', 'default', 'large'] as FontSizeScale[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, fontSize: sz })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  settings.fontSize === sz
                    ? 'bg-sky-500/25 text-white border border-sky-400/50'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FONT_STYLES.map((font) => {
            const active = settings.fontStyle === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, fontStyle: font.id })
                }
                style={{ fontFamily: font.cssFamily }}
                className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/70'
                    : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white truncate">
                    {font.name}
                  </span>
                  <span className="text-[11px] font-medium text-sky-300 shrink-0">
                    {font.tag}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-400">{font.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 4: Tab Disguiser & Safe Cover */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
              <Globe className="w-4 h-4 text-sky-400" />
              <span>Tab Disguiser &amp; Safe Cover</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Disguise your browser tab and Bail screen as Google Classroom, Chrome New Tab, or your own custom site.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  cloakOnBailOnly: !settings.cloakOnBailOnly,
                })
              }
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-slate-200 cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5 text-sky-300" />
              <span>
                {settings.cloakOnBailOnly ? 'Cloak on Bail Only' : 'Always Cloak Tab'}
              </span>
            </button>

            <button
              type="button"
              onClick={onTriggerBailCover}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-950 bg-[#0EA5E9] hover:bg-[#38BDF8] cursor-pointer whitespace-nowrap"
            >
              Test Bail Cover
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DISGUISE_OPTIONS.map((opt) => {
            const active = settings.disguiseMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, disguiseMode: opt.id })
                }
                className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/70'
                    : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                <div className="text-xs font-bold text-white">{opt.title}</div>
                <div className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white">
              Custom Safe Site &amp; Disguise Details
            </span>
            <span className="font-mono text-sky-300 truncate">
              Active Safe Target: {activeTargetUrl}
            </span>
          </div>

          {settings.disguiseMode === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <input
                type="text"
                value={settings.customDisguiseTitle}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    customDisguiseTitle: e.target.value,
                  })
                }
                placeholder="Tab Title (e.g. Unit 4 Biology Notes)"
                className="glass-input rounded-full px-4 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={settings.customDisguiseUrl}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    customDisguiseUrl: e.target.value,
                  })
                }
                placeholder="Safe URL (e.g. https://docs.google.com/)"
                className="glass-input rounded-full px-4 py-2 text-xs text-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* Section 5: Stream & Filter Defaults */}
      <div className="glass-panel rounded-[26px] p-5 sm:p-7 space-y-4">
        <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
          <ShieldCheck className="w-4 h-4 text-sky-400" />
          <span>Stream &amp; Filter Defaults</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'direct', label: 'Direct Audio' },
              { id: 'nocookie', label: 'NoCookie YT' },
              { id: 'youtube', label: 'Normal YT' },
            ] as { id: PlaybackMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, defaultMode: opt.id })
              }
              className={`py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                settings.defaultMode === opt.id
                  ? 'bg-sky-500/25 border-sky-400 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(
            [
              { key: 'adBlockEnabled', label: 'AdBlock Filter' },
              { key: 'sponsorBlockEnabled', label: 'SponsorBlock Ready' },
              { key: 'autoplayNext', label: 'Autoplay Next Track' },
            ] as const
          ).map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"
            >
              <span className="text-xs font-medium text-white">
                {item.label}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings[item.key]}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    [item.key]: !settings[item.key],
                  })
                }
                className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                  settings[item.key]
                    ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                    : 'bg-white/5 border-white/15 text-slate-400'
                }`}
              >
                {settings[item.key] ? 'On' : 'Off'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
