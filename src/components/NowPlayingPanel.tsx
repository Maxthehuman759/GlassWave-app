import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Pause,
  Play,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatSeconds } from '../data/starterMix';
import { PlaybackMode, Track } from '../types/media';

interface NowPlayingPanelProps {
  currentTrack: Track | null;
  mode: PlaybackMode;
  isPlaying: boolean;
  adBlockEnabled: boolean;
  sponsorBlockEnabled: boolean;
  elapsedSeconds: number;
  onModeChange: (mode: PlaybackMode) => void;
  onToggleAdBlock: () => void;
  onToggleSponsorBlock: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
}

export const NowPlayingPanel: React.FC<NowPlayingPanelProps> = ({
  currentTrack,
  mode,
  isPlaying,
  adBlockEnabled,
  sponsorBlockEnabled,
  elapsedSeconds,
  onModeChange,
  onToggleAdBlock,
  onToggleSponsorBlock,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [synthActive, setSynthActive] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  // Optional subtle Web Audio harmonic synth for Direct Audio mode
  useEffect(() => {
    const stopSynth = () => {
      oscNodesRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      oscNodesRef.current = [];
      if (gainNodeRef.current) {
        gainNodeRef.current.disconnect();
        gainNodeRef.current = null;
      }
      setSynthActive(false);
    };

    if (mode !== 'direct' || !isPlaying || !currentTrack || isMuted) {
      stopSynth();
      return;
    }

    // Play a gentle ambient chord pad in Direct Audio mode so users get crisp acoustic feedback
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.035;
      masterGain.connect(ctx.destination);
      gainNodeRef.current = masterGain;

      // Choose harmonic frequencies seeded by track title
      const seed = currentTrack.title.charCodeAt(0) % 5;
      const roots = [130.81, 146.83, 164.81, 174.61, 196.0];
      const base = roots[seed];
      const freqs = [base, base * 1.5, base * 2, base * 2.5];

      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.connect(masterGain);
        osc.start();
        return osc;
      });

      oscNodesRef.current = oscs;
      setSynthActive(true);
    } catch {
      // AudioContext blocked or unsupported
    }

    return () => {
      stopSynth();
    };
  }, [mode, isPlaying, currentTrack, isMuted]);

  const totalDuration = currentTrack?.durationSeconds || 0;
  const clampedElapsed = Math.min(elapsedSeconds, totalDuration || 0);

  const embedUrl =
    currentTrack?.youtubeId && (mode === 'nocookie' || mode === 'youtube')
      ? `https://${
          mode === 'nocookie' ? 'www.youtube-nocookie.com' : 'www.youtube.com'
        }/embed/${currentTrack.youtubeId}?autoplay=${
          isPlaying ? 1 : 0
        }&rel=0&modestbranding=1${isMuted ? '&mute=1' : ''}`
      : null;

  return (
    <aside className="glass-panel rounded-[26px] p-5 sm:p-7 flex flex-col justify-between gap-5">
      <div>
        {/* Header + Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-white">
            Now Playing
          </h2>

          <div
            role="group"
            aria-label="Playback stream mode"
            className="inline-flex items-center p-1 rounded-full bg-black/45 border border-white/10"
          >
            {(
              [
                { id: 'direct', label: 'Direct Audio' },
                { id: 'nocookie', label: 'NoCookie' },
                { id: 'youtube', label: 'Normal YT' },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(opt.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 text-white border border-sky-400/60'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* AdBlock & SponsorBlock Status Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleAdBlock}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              adBlockEnabled
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                : 'bg-white/5 border-white/15 text-slate-400'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AdBlock {adBlockEnabled ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSponsorBlock}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              sponsorBlockEnabled
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                : 'bg-white/5 border-white/15 text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>SponsorBlock {sponsorBlockEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>

        {/* Media Viewport */}
        <div className="mt-4 rounded-2xl bg-[#040711] border border-white/10 overflow-hidden aspect-16/10 flex items-center justify-center relative">
          {!currentTrack ? (
            <div className="px-6 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/15 flex items-center justify-center shadow-inner">
                <Disc3 className="w-8 h-8 text-slate-300" strokeWidth={1.5} />
              </div>
              <p className="text-xs sm:text-sm text-slate-300">
                Select any song or paste a playlist link to start streaming
              </p>
            </div>
          ) : embedUrl ? (
            <iframe
              key={`${currentTrack.id}-${mode}-${isPlaying ? 'play' : 'pause'}`}
              src={embedUrl}
              title={`${currentTrack.title} by ${currentTrack.artist}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full p-6 flex flex-col items-center justify-between bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.18),transparent_65%)]">
              <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>
                  {mode === 'direct'
                    ? synthActive
                      ? 'DIRECT AMBIENT SYNTH'
                      : 'DIRECT AUDIO DECK'
                    : 'STREAM READY'}
                </span>
                <span>{currentTrack.youtubeId ? `YT:${currentTrack.youtubeId}` : 'QUEUE'}</span>
              </div>

              <div className="flex flex-col items-center gap-3 my-auto">
                <div
                  className={`w-20 h-20 rounded-full bg-gradient-to-br from-sky-400/25 via-slate-800 to-slate-950 border border-sky-300/35 flex items-center justify-center shadow-[0_0_32px_rgba(56,189,248,0.2)] ${
                    isPlaying ? 'animate-[spin_9s_linear_infinite]' : ''
                  }`}
                >
                  <Disc3 className="w-10 h-10 text-sky-200" strokeWidth={1.4} />
                </div>

                {/* Reactive Waveform Bars */}
                <div className="flex items-end gap-1 h-7" aria-hidden="true">
                  {[0.4, 0.85, 0.6, 1, 0.5, 0.9, 0.45, 0.75, 0.55].map(
                    (h, idx) => (
                      <span
                        key={idx}
                        className={`w-1 rounded-full bg-sky-400/80 transition-all duration-300 ${
                          isPlaying ? 'opacity-95' : 'opacity-30'
                        }`}
                        style={{
                          height: isPlaying
                            ? `${Math.max(20, ((h * 100 + (elapsedSeconds * (idx + 2)) % 45) % 100))}%`
                            : '22%',
                        }}
                      />
                    )
                  )}
                </div>
              </div>

              <div className="text-center">
                <p className="text-xs text-slate-400">
                  Switch to <strong className="text-sky-300">NoCookie</strong> for full YouTube video playback
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transport & Scrubber */}
      <div className="space-y-3">
        <div>
          <div className="text-sm font-semibold text-white truncate">
            {currentTrack ? `${currentTrack.title} — ${currentTrack.artist}` : 'Nothing queued'}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            Zero redirects · {adBlockEnabled ? 'AdBlock' : 'Standard'} &amp;{' '}
            {sponsorBlockEnabled ? 'SponsorBlock' : 'Unfiltered'} ready
          </div>
        </div>

        {/* Progress Scrubber */}
        <div>
          <input
            type="range"
            aria-label="Track progress"
            min={0}
            max={totalDuration || 100}
            value={currentTrack ? clampedElapsed : 0}
            disabled={!currentTrack}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-700/70 rounded-full appearance-none cursor-pointer accent-sky-400 disabled:cursor-default"
          />
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
            <span>{formatSeconds(clampedElapsed)}</span>
            <span>{currentTrack ? currentTrack.duration : '0:00'}</span>
          </div>
        </div>

        {/* Transport Buttons */}
        <div className="pt-1 flex items-center justify-between gap-3">
          <button
            type="button"
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            onClick={() => setIsMuted((m) => !m)}
            className="glass-pill-btn p-2.5 rounded-full text-slate-200 cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-sky-300" />
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous track"
              onClick={onPrev}
              disabled={!currentTrack}
              className="glass-pill-btn p-2.5 rounded-full text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={onTogglePlay}
              className="w-11 h-11 rounded-full bg-[#0EA5E9] hover:bg-[#38BDF8] text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.4)] transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              aria-label="Next track"
              onClick={onNext}
              disabled={!currentTrack}
              className="glass-pill-btn p-2.5 rounded-full text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="w-9" aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
};
