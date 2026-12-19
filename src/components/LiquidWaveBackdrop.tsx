import React from 'react';
import cyberChillWallpaper from '../assets/images/cyber_waifu_chill_1797197903816.jpg';
import { AppearanceMode, BackgroundPresetId } from '../types/media';

interface LiquidWaveBackdropProps {
  animated: boolean;
  preset: BackgroundPresetId;
  customWallpaperUrl?: string;
  appearanceMode: AppearanceMode;
}

export const LiquidWaveBackdrop: React.FC<LiquidWaveBackdropProps> = ({
  animated,
  preset,
  customWallpaperUrl,
  appearanceMode,
}) => {
  const isLight = appearanceMode === 'light';

  if (preset === 'pure-black') {
    return (
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-0 pointer-events-none select-none ${
          isLight ? 'bg-slate-200' : 'bg-black'
        }`}
      />
    );
  }

  if (preset === 'custom' && customWallpaperUrl) {
    const isSolidColor =
      customWallpaperUrl.startsWith('#') ||
      customWallpaperUrl.startsWith('rgb');
    if (isSolidColor) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none select-none transition-colors duration-300"
          style={{ backgroundColor: customWallpaperUrl }}
        />
      );
    }
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#05090F] pointer-events-none select-none"
      >
        <img
          src={customWallpaperUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/25" />
      </div>
    );
  }

  if (preset === 'retro-outrun') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#0B0418] pointer-events-none select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #090314 0%, #1F0838 52%, #3B0764 56%, #070312 100%)',
          }}
        />
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="outrunSun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
          </defs>
          {/* Stars */}
          {Array.from({ length: 42 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 173) % 1600}
              cy={(i * 97) % 480}
              r={i % 3 === 0 ? 2 : 1.2}
              fill="#E0F2FE"
              opacity={0.7}
            />
          ))}
          {/* Synth Sun */}
          <circle cx="800" cy="430" r="165" fill="url(#outrunSun)" />
          {[400, 430, 460, 490, 520, 548].map((y, idx) => (
            <rect
              key={y}
              x="600"
              y={y}
              width="400"
              height={4 + idx * 3}
              fill="#19052E"
            />
          ))}
          {/* Perspective Horizon Grid */}
          <line x1="0" y1="560" x2="1600" y2="560" stroke="#F472B6" strokeWidth="2.5" />
          {[-700, -450, -250, -90, 90, 250, 450, 700].map((dx, i) => (
            <line
              key={i}
              x1={800 + dx * 0.15}
              y1="560"
              x2={800 + dx * 1.45}
              y2="1000"
              stroke="#22D3EE"
              strokeOpacity="0.65"
              strokeWidth="1.6"
            />
          ))}
          {[585, 620, 665, 725, 800, 895].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="1600"
              y2={y}
              stroke="#EC4899"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>
    );
  }

  if (preset === 'pixel-surfing') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#041C32] pointer-events-none select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #06283D 0%, #0E7490 45%, #06B6D4 72%, #041C32 100%)',
          }}
        />
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className={`absolute inset-0 w-full h-full ${
            animated ? 'animate-[pulse_10s_ease-in-out_infinite]' : ''
          }`}
        >
          <circle cx="1220" cy="230" r="110" fill="#FDE047" opacity="0.85" />
          <path
            d="M0,620 C240,510 420,730 740,590 C1050,450 1280,680 1600,540 L1600,1000 L0,1000 Z"
            fill="#0284C7"
            opacity="0.9"
          />
          <path
            d="M0,710 C320,620 560,810 880,670 C1180,540 1420,740 1600,660 L1600,1000 L0,1000 Z"
            fill="#0369A1"
          />
          <path
            d="M0,620 C240,510 420,730 740,590 C1050,450 1280,680 1600,540"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="10"
            strokeDasharray="18 10"
          />
        </svg>
      </div>
    );
  }

  if (preset === 'cyber-chill') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#0B091A] pointer-events-none select-none"
      >
        <img
          src={cyberChillWallpaper}
          alt=""
          className={`w-full h-full object-cover object-center transition-transform duration-1000 ${
            animated ? 'scale-[1.02]' : 'scale-100'
          }`}
        />
        <div
          className={`absolute inset-0 ${
            animated ? 'animate-[pulse_10s_ease-in-out_infinite]' : ''
          }`}
          style={{
            background:
              'radial-gradient(circle at 22% 45%, rgba(168,85,247,0.22), transparent 50%), radial-gradient(circle at 72% 38%, rgba(56,189,248,0.18), transparent 52%)',
          }}
        />
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className={`absolute inset-0 w-full h-full opacity-35 ${
            animated ? 'animate-[pulse_6s_ease-in-out_infinite]' : ''
          }`}
        >
          {Array.from({ length: 28 }, (_, i) => (
            <line
              key={`r-${i}`}
              x1={620 + ((i * 67) % 680)}
              y1={(i * 53) % 720}
              x2={604 + ((i * 67) % 680)}
              y2={((i * 53) % 720) + 65}
              stroke="#7DD3FC"
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
          ))}
        </svg>
        <div className="absolute inset-0 bg-black/15" />
      </div>
    );
  }

  if (preset === 'midnight-aurora') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#040717] pointer-events-none select-none"
        style={{
          background:
            'radial-gradient(ellipse at 20% 25%, rgba(56,189,248,0.48), transparent 55%), radial-gradient(ellipse at 78% 35%, rgba(99,102,241,0.52), transparent 55%), radial-gradient(ellipse at 50% 85%, rgba(16,185,129,0.28), transparent 60%), #040717',
        }}
      />
    );
  }

  if (preset === 'ocean-abyss') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#02121C] pointer-events-none select-none"
        style={{
          background:
            'radial-gradient(circle at 70% 25%, rgba(6,182,212,0.44), transparent 52%), radial-gradient(circle at 25% 75%, rgba(14,116,144,0.55), transparent 58%), #02121C',
        }}
      />
    );
  }

  if (preset === 'crimson-ember') {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden bg-[#120509] pointer-events-none select-none"
        style={{
          background:
            'radial-gradient(circle at 25% 30%, rgba(244,63,94,0.44), transparent 52%), radial-gradient(circle at 75% 70%, rgba(245,158,11,0.36), transparent 55%), #120509',
        }}
      />
    );
  }

  // Default: Prism Horizon — High-Contrast Dichroic Liquid-Glass Ribbons
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-0 overflow-hidden pointer-events-none select-none ${
        isLight ? 'bg-[#CBD5E1]' : 'bg-[#05090F]'
      }`}
    >
      <div
        className={`absolute -top-[18%] right-[4%] w-[68vw] h-[68vw] rounded-full opacity-55 blur-[110px] ${
          animated ? 'animate-[pulse_14s_ease-in-out_infinite]' : ''
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.42) 0%, rgba(14,116,144,0.35) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-[22%] right-[12%] w-[46vw] h-[46vw] rounded-full opacity-45 blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(212,154,98,0.38) 0%, rgba(161,110,63,0.22) 50%, transparent 75%)',
        }}
      />

      <svg
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 w-full h-full ${isLight ? 'opacity-75' : 'opacity-100'}`}
      >
        <defs>
          <linearGradient id="gwRibbonDeep" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#04080F" />
            <stop offset="28%" stopColor="#0B2E3E" />
            <stop offset="52%" stopColor="#165E76" />
            <stop offset="76%" stopColor="#3898B8" />
            <stop offset="100%" stopColor="#08131E" />
          </linearGradient>

          <linearGradient id="gwRibbonCyan" x1="10%" y1="90%" x2="95%" y2="10%">
            <stop offset="0%" stopColor="#06121C" stopOpacity="0.95" />
            <stop offset="26%" stopColor="#124E66" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#5EC4E6" stopOpacity="0.88" />
            <stop offset="62%" stopColor="#D7F2FC" stopOpacity="0.9" />
            <stop offset="78%" stopColor="#26738E" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#07111A" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="gwRibbonAmber" x1="0%" y1="80%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="#09131C" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#4F3C2B" stopOpacity="0.82" />
            <stop offset="56%" stopColor="#C88D55" stopOpacity="0.82" />
            <stop offset="72%" stopColor="#F1CFA5" stopOpacity="0.78" />
            <stop offset="88%" stopColor="#1E4B5E" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#050B12" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="gwRibbonSilver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#08141E" />
            <stop offset="34%" stopColor="#22576E" />
            <stop offset="52%" stopColor="#A6D5E8" />
            <stop offset="65%" stopColor="#E6F4FA" />
            <stop offset="82%" stopColor="#174254" />
            <stop offset="100%" stopColor="#04080E" />
          </linearGradient>

          <linearGradient id="gwSpecLine" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="28%" stopColor="#7DD3FC" stopOpacity="0.72" />
            <stop offset="54%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="78%" stopColor="#FDE68A" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <filter id="gwSoftShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#010306" floodOpacity="0.85" />
          </filter>
        </defs>

        <rect width="1600" height="1000" fill={isLight ? '#CBD5E1' : '#05090F'} />

        <path
          d="M -120,760 C 180,620 420,420 740,340 C 1060,260 1280,140 1720,-40 L 1720,480 C 1380,640 1080,760 720,860 C 420,940 140,1040 -120,1060 Z"
          fill="url(#gwRibbonDeep)"
          opacity="0.92"
        />

        <path
          d="M 420,1080 C 620,820 820,620 1080,460 C 1320,310 1490,190 1720,60 L 1720,240 C 1480,390 1280,520 1040,700 C 820,860 680,990 580,1080 Z"
          fill="url(#gwRibbonAmber)"
          filter="url(#gwSoftShadow)"
        />

        <path
          d="M -140,940 C 120,760 320,610 580,550 C 860,485 1020,270 1320,110 C 1480,25 1600,-30 1710,-70 L 1710,120 C 1540,210 1360,330 1120,520 C 860,725 600,820 260,960 C 120,1015 -20,1050 -140,1080 Z"
          fill="url(#gwRibbonCyan)"
          filter="url(#gwSoftShadow)"
        />

        <path
          d="M 120,1060 C 340,860 520,700 760,590 C 980,490 1180,300 1440,60 C 1520,-15 1610,-60 1690,-90 L 1690,15 C 1460,180 1240,390 990,560 C 760,715 540,870 310,1060 Z"
          fill="url(#gwRibbonSilver)"
          filter="url(#gwSoftShadow)"
          opacity="0.94"
        />

        <path
          d="M -100,190 C 160,110 420,180 680,120 C 920,65 1140,-40 1360,-90 L 1360,30 C 1100,120 860,210 560,250 C 280,285 60,260 -100,320 Z"
          fill="url(#gwRibbonDeep)"
          opacity="0.72"
        />

        <path
          d="M 880,1080 C 1060,860 1240,660 1460,510 C 1550,450 1640,400 1720,370 L 1720,740 C 1520,840 1340,950 1160,1080 Z"
          fill="url(#gwRibbonDeep)"
          filter="url(#gwSoftShadow)"
          opacity="0.88"
        />

        <path
          d="M -120,930 C 130,750 330,600 590,540 C 870,475 1030,260 1330,100 C 1490,15 1610,-40 1710,-75"
          fill="none"
          stroke="url(#gwSpecLine)"
          strokeWidth="3.2"
        />
        <path
          d="M 130,1055 C 350,855 530,695 770,585 C 990,485 1190,295 1450,55 C 1530,-18 1615,-62 1690,-90"
          fill="none"
          stroke="url(#gwSpecLine)"
          strokeWidth="2.8"
          opacity="0.92"
        />
        <path
          d="M 430,1075 C 630,815 830,615 1090,455 C 1330,305 1500,185 1720,55"
          fill="none"
          stroke="#FDE68A"
          strokeOpacity="0.45"
          strokeWidth="2.0"
        />
        <path
          d="M 890,1075 C 1070,855 1250,655 1470,505 C 1560,445 1645,395 1720,365"
          fill="none"
          stroke="#BAE6FD"
          strokeOpacity="0.52"
          strokeWidth="2.2"
        />
      </svg>
    </div>
  );
};
