import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RetroGame } from '../data/gamesCatalog';

interface RetroGameDeckModalProps {
  game: RetroGame | null;
  onClose: () => void;
}

export const RetroGameDeckModal: React.FC<RetroGameDeckModalProps> = ({
  game,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const romInputRef = useRef<HTMLInputElement | null>(null);

  const [score, setScore] = useState(0);
  const [hudStat, setHudStat] = useState('READY');
  const [crtEnabled, setCrtEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [restartToken, setRestartToken] = useState(0);
  const [romFile, setRomFile] = useState<{ name: string; url: string } | null>(
    null
  );

  useEffect(() => {
    setRomFile(null);
    setScore(0);
    setHudStat('READY');
    setRestartToken(0);
  }, [game?.id]);

  useEffect(() => {
    if (!game) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)
      ) {
        e.preventDefault();
      }
      keysRef.current.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [game, onClose]);

  const playBeep = (freq: number, dur = 0.07, type: OscillatorType = 'square') => {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // audio unavailable
    }
  };

  // Interactive Genre-Matched Retro Canvas Engine
  useEffect(() => {
    if (!game || romFile) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 420;
    let raf = 0;
    let frame = 0;
    let localScore = 0;

    // Shared mutable states for each engine
    // 1. Racing state
    let carX = 0; // -1..1
    let speed = 0;
    let trackOffset = 0;
    let curve = 0;
    const rivals = [
      { z: 0.3, x: -0.45, color: '#F43F5E' },
      { z: 0.65, x: 0.35, color: '#F59E0B' },
      { z: 0.9, x: -0.1, color: '#10B981' },
    ];

    // 2. Platformer state
    let px = 120;
    let py = 300;
    let pvy = 0;
    let onGround = false;
    let worldScroll = 0;
    const platforms = [
      { x: 0, y: 360, w: 460 },
      { x: 520, y: 320, w: 240 },
      { x: 810, y: 270, w: 220 },
      { x: 1090, y: 340, w: 320 },
      { x: 1470, y: 290, w: 220 },
    ];
    const coins = Array.from({ length: 18 }, (_, i) => ({
      x: 200 + i * 95,
      y: 200 + ((i * 47) % 120),
      taken: false,
    }));

    // 3. Shooter / Fighter / Adventure state
    let shipX = W / 2;
    let shipY = H - 68;
    let hp = 100;
    const bullets: { x: number; y: number; vx: number; vy: number }[] = [];
    const enemies: { x: number; y: number; vx: number; vy: number; hp: number }[] = [];
    let lastShot = 0;

    // 4. Tetris / Puzzle state
    const COLS = 10;
    const ROWS = 18;
    const grid: (string | null)[][] = Array.from({ length: ROWS }, () =>
      Array(COLS).fill(null)
    );
    const SHAPES = [
      { m: [[1, 1, 1, 1]], c: '#38BDF8' },
      {
        m: [
          [1, 1],
          [1, 1],
        ],
        c: '#FACC15',
      },
      {
        m: [
          [0, 1, 0],
          [1, 1, 1],
        ],
        c: '#A855F7',
      },
      {
        m: [
          [1, 0, 0],
          [1, 1, 1],
        ],
        c: '#3B82F6',
      },
      {
        m: [
          [0, 1, 1],
          [1, 1, 0],
        ],
        c: '#10B981',
      },
    ];
    let piece = {
      ...SHAPES[Math.floor(Math.random() * SHAPES.length)],
      x: 3,
      y: 0,
    };
    let dropTick = 0;
    let moveCooldown = 0;

    const collides = (m: number[][], ox: number, oy: number) => {
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const nx = ox + c;
          const ny = oy + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && grid[ny][nx]) return true;
        }
      }
      return false;
    };

    const rotateMatrix = (m: number[][]) =>
      m[0].map((_, idx) => m.map((row) => row[idx]).reverse());

    // Fighter state
    let f1x = 200;
    let f1y = 300;
    let f1vy = 0;
    let f1Pct = 0;
    let f2x = 500;
    let f2y = 300;
    let f2vy = 0;
    let f2Pct = 0;
    let f1Punch = 0;

    const loop = () => {
      frame++;
      const keys = keysRef.current;
      const left = keys.has('arrowleft') || keys.has('a');
      const right = keys.has('arrowright') || keys.has('d');
      const up = keys.has('arrowup') || keys.has('w');
      const down = keys.has('arrowdown') || keys.has('s');
      const action = keys.has(' ') || keys.has('enter') || keys.has('z');

      // Clear
      ctx.fillStyle = '#050914';
      ctx.fillRect(0, 0, W, H);

      if (game.engine === 'racing') {
        if (up) speed = Math.min(1.0, speed + 0.025);
        else speed = Math.max(0.18, speed - 0.01);
        if (left) carX = Math.max(-1.25, carX - 0.045);
        if (right) carX = Math.min(1.25, carX + 0.045);
        if (action && speed < 1.2) {
          speed = 1.15;
          if (frame % 15 === 0) playBeep(520, 0.05);
        }

        trackOffset += speed * 14;
        curve = Math.sin(trackOffset * 0.008) * 90;

        // Sky & Horizon
        const sky = ctx.createLinearGradient(0, 0, 0, H / 2);
        sky.addColorStop(0, '#09142B');
        sky.addColorStop(1, '#164E63');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H / 2);

        // Sun / Horizon accent
        ctx.fillStyle = game.accentColor;
        ctx.beginPath();
        ctx.arc(W / 2 + curve * 0.3, H / 2 - 28, 42, 0, Math.PI * 2);
        ctx.fill();

        // Ground stripes (Mode 7 water/road illusion)
        for (let y = H / 2; y < H; y += 6) {
          const p = (y - H / 2) / (H / 2);
          const stripe = Math.floor(p * 12 + trackOffset * 0.12) % 2 === 0;
          const isWater = game.id.includes('wave');
          ctx.fillStyle = isWater
            ? stripe
              ? '#0369A1'
              : '#075985'
            : stripe
            ? '#0F172A'
            : '#1E293B';
          ctx.fillRect(0, y, W, 6);

          const roadW = 80 + p * 440;
          const roadCenter = W / 2 + curve * (1 - p) - carX * p * 120;
          ctx.fillStyle = isWater
            ? stripe
              ? '#0284C7'
              : '#0EA5E9'
            : stripe
            ? '#334155'
            : '#475569';
          ctx.fillRect(roadCenter - roadW / 2, y, roadW, 6);

          ctx.fillStyle = stripe ? '#F43F5E' : '#F8FAFC';
          ctx.fillRect(roadCenter - roadW / 2 - 8, y, 8, 6);
          ctx.fillRect(roadCenter + roadW / 2, y, 8, 6);
        }

        // Rivals
        rivals.forEach((r) => {
          r.z -= speed * 0.012;
          if (r.z <= 0.05) {
            r.z = 1.0;
            r.x = (Math.random() - 0.5) * 1.1;
            localScore += 100;
            setScore(localScore);
            playBeep(660, 0.06);
          }
          const scale = 1 - r.z;
          const ry = H / 2 + scale * (H / 2 - 20);
          const rx = W / 2 + r.x * scale * 220 + curve * r.z - carX * scale * 120;
          const rw = 16 + scale * 46;
          ctx.fillStyle = r.color;
          ctx.fillRect(rx - rw / 2, ry - rw * 0.6, rw, rw * 0.6);
        });

        // Player Kart / Jet Ski
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(W / 2 - 34, H - 72, 68, 34);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(W / 2 - 18, H - 84, 36, 16);

        if (frame % 10 === 0) {
          localScore += Math.round(speed * 10);
          setScore(localScore);
          setHudStat(`${Math.round(speed * 210)} KM/H`);
        }
      } else if (game.engine === 'platformer') {
        if (left) px -= 4.5;
        if (right) px += 4.5;
        if ((up || action) && onGround) {
          pvy = -12.5;
          onGround = false;
          playBeep(540, 0.08, 'triangle');
        }
        pvy += 0.58;
        py += pvy;
        onGround = false;

        if (px > W * 0.55) {
          worldScroll += px - W * 0.55;
          px = W * 0.55;
        }
        if (px < 40) px = 40;

        // Sky grid
        ctx.fillStyle = '#0B1730';
        ctx.fillRect(0, 0, W, H);

        // Platforms loop infinitely
        platforms.forEach((pl) => {
          const sx = ((pl.x - worldScroll) % 1750 + 1750) % 1750 - 200;
          ctx.fillStyle = '#0EA5E9';
          ctx.fillRect(sx, pl.y, pl.w, 14);
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(sx, pl.y + 14, pl.w, H - pl.y);

          if (
            px + 14 > sx &&
            px - 14 < sx + pl.w &&
            py + 18 >= pl.y &&
            py + 18 <= pl.y + 18 &&
            pvy >= 0
          ) {
            py = pl.y - 18;
            pvy = 0;
            onGround = true;
          }
        });

        if (py > H + 40) {
          py = 120;
          pvy = 0;
          playBeep(180, 0.14);
        }

        // Collectible Coins / Rings
        coins.forEach((c) => {
          const cx = ((c.x - worldScroll) % 1750 + 1750) % 1750 - 100;
          if (!c.taken && Math.hypot(px - cx, py - c.y) < 26) {
            c.taken = true;
            localScore += 150;
            setScore(localScore);
            playBeep(880, 0.06, 'sine');
          }
          if (!c.taken) {
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.arc(cx, c.y, 9, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Player sprite
        ctx.fillStyle = game.accentColor;
        ctx.fillRect(px - 14, py - 18, 28, 36);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px - 6, py - 12, 12, 8);
        setHudStat(`DIST ${Math.floor(worldScroll / 10)}M`);
      } else if (game.engine === 'shooter') {
        if (left) shipX = Math.max(28, shipX - 5.5);
        if (right) shipX = Math.min(W - 28, shipX + 5.5);
        if (up) shipY = Math.max(60, shipY - 4.5);
        if (down) shipY = Math.min(H - 36, shipY + 4.5);

        if ((action || frame % 16 === 0) && frame - lastShot > 9) {
          bullets.push({ x: shipX, y: shipY - 18, vx: 0, vy: -10 });
          lastShot = frame;
          if (action) playBeep(740, 0.04);
        }

        if (frame % 32 === 0) {
          enemies.push({
            x: 40 + Math.random() * (W - 80),
            y: -20,
            vx: (Math.random() - 0.5) * 2.2,
            vy: 2.2 + Math.random() * 1.5,
            hp: 1,
          });
        }

        // Starfield
        ctx.fillStyle = '#38BDF8';
        for (let i = 0; i < 36; i++) {
          const sx = (i * 97) % W;
          const sy = ((i * 53 + frame * (2 + (i % 3))) % H);
          ctx.fillRect(sx, sy, 2, 2);
        }

        // Bullets
        ctx.fillStyle = '#7DD3FC';
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.y += b.vy;
          ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
          if (b.y < -20) bullets.splice(i, 1);
        }

        // Enemies
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          en.x += en.vx;
          en.y += en.vy;
          ctx.fillStyle = '#F43F5E';
          ctx.beginPath();
          ctx.moveTo(en.x, en.y + 14);
          ctx.lineTo(en.x - 16, en.y - 12);
          ctx.lineTo(en.x + 16, en.y - 12);
          ctx.closePath();
          ctx.fill();

          for (let j = bullets.length - 1; j >= 0; j--) {
            if (Math.hypot(bullets[j].x - en.x, bullets[j].y - en.y) < 20) {
              bullets.splice(j, 1);
              enemies.splice(i, 1);
              localScore += 100;
              setScore(localScore);
              playBeep(320, 0.06);
              break;
            }
          }
          if (en && Math.hypot(en.x - shipX, en.y - shipY) < 24) {
            enemies.splice(i, 1);
            hp = Math.max(0, hp - 20);
            playBeep(140, 0.12);
            if (hp === 0) {
              hp = 100;
              localScore = 0;
              setScore(0);
            }
          } else if (en && en.y > H + 30) {
            enemies.splice(i, 1);
          }
        }

        // Arwing / Hero Ship
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(shipX, shipY - 18);
        ctx.lineTo(shipX - 18, shipY + 14);
        ctx.lineTo(shipX, shipY + 6);
        ctx.lineTo(shipX + 18, shipY + 14);
        ctx.closePath();
        ctx.fill();
        setHudStat(`SHIELD ${hp}%`);
      } else if (game.engine === 'puzzle') {
        moveCooldown = Math.max(0, moveCooldown - 1);
        if (moveCooldown === 0) {
          if (left && !collides(piece.m, piece.x - 1, piece.y)) {
            piece.x--;
            moveCooldown = 7;
          } else if (right && !collides(piece.m, piece.x + 1, piece.y)) {
            piece.x++;
            moveCooldown = 7;
          } else if (up || action) {
            const rot = rotateMatrix(piece.m);
            if (!collides(rot, piece.x, piece.y)) {
              piece.m = rot;
              playBeep(620, 0.04);
              moveCooldown = 11;
            }
          }
        }

        dropTick++;
        const speedLimit = down ? 4 : 26;
        if (dropTick >= speedLimit) {
          dropTick = 0;
          if (!collides(piece.m, piece.x, piece.y + 1)) {
            piece.y++;
          } else {
            piece.m.forEach((row, r) =>
              row.forEach((v, c) => {
                if (v && piece.y + r >= 0) {
                  grid[piece.y + r][piece.x + c] = piece.c;
                }
              })
            );
            // Clear completed lines
            let cleared = 0;
            for (let r = ROWS - 1; r >= 0; r--) {
              if (grid[r].every(Boolean)) {
                grid.splice(r, 1);
                grid.unshift(Array(COLS).fill(null));
                cleared++;
                r++;
              }
            }
            if (cleared > 0) {
              localScore += cleared * 250;
              setScore(localScore);
              playBeep(820, 0.1);
            }
            piece = {
              ...SHAPES[Math.floor(Math.random() * SHAPES.length)],
              x: 3,
              y: 0,
            };
            if (collides(piece.m, piece.x, piece.y)) {
              for (let r = 0; r < ROWS; r++) grid[r].fill(null);
              localScore = 0;
              setScore(0);
            }
          }
        }

        const cell = 20;
        const ox = (W - COLS * cell) / 2;
        const oy = 30;
        ctx.strokeStyle = '#1E293B';
        ctx.strokeRect(ox - 2, oy - 2, COLS * cell + 4, ROWS * cell + 4);

        grid.forEach((row, r) =>
          row.forEach((col, c) => {
            if (col) {
              ctx.fillStyle = col;
              ctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
            }
          })
        );
        piece.m.forEach((row, r) =>
          row.forEach((v, c) => {
            if (v) {
              ctx.fillStyle = piece.c;
              ctx.fillRect(
                ox + (piece.x + c) * cell + 1,
                oy + (piece.y + r) * cell + 1,
                cell - 2,
                cell - 2
              );
            }
          })
        );
        setHudStat(`LINES ACTIVE`);
      } else if (game.engine === 'fighter') {
        if (left) f1x = Math.max(80, f1x - 5);
        if (right) f1x = Math.min(W - 80, f1x + 5);
        if (up && f1y >= 300) f1vy = -12;
        if (action && f1Punch === 0) {
          f1Punch = 14;
          playBeep(440, 0.05);
          if (Math.abs(f1x - f2x) < 68 && Math.abs(f1y - f2y) < 55) {
            f2Pct += 18;
            f2x += f1x < f2x ? 45 : -45;
            localScore += 120;
            setScore(localScore);
            playBeep(220, 0.09);
          }
        }
        f1Punch = Math.max(0, f1Punch - 1);
        f1vy += 0.6;
        f1y = Math.min(300, f1y + f1vy);

        // Simple rival AI
        if (Math.abs(f2x - f1x) > 58) f2x += f2x > f1x ? -2.2 : 2.2;
        f2vy += 0.6;
        f2y = Math.min(300, f2y + f2vy);
        if (frame % 70 === 0 && Math.abs(f2x - f1x) < 64) {
          f1Pct += 10;
        }
        if (f2Pct >= 100) {
          f2Pct = 0;
          f2x = 500;
          localScore += 500;
          setScore(localScore);
          playBeep(900, 0.14);
        }

        // Stage platform
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(70, 336, W - 140, 22);
        ctx.fillStyle = game.accentColor;
        ctx.fillRect(70, 336, W - 140, 4);

        // Fighters
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(f1x - 16, f1y - 12, 32, 48);
        if (f1Punch > 6) {
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(f1x + (f1x < f2x ? 16 : -40), f1y, 24, 14);
        }
        ctx.fillStyle = '#F43F5E';
        ctx.fillRect(f2x - 16, f2y - 12, 32, 48);

        setHudStat(`P1 ${f1Pct}% · CPU ${f2Pct}%`);
      } else {
        // Adventure / RPG Top-Down Explorer
        if (left) shipX = Math.max(36, shipX - 4);
        if (right) shipX = Math.min(W - 36, shipX + 4);
        if (up) shipY = Math.max(36, shipY - 4);
        if (down) shipY = Math.min(H - 36, shipY + 4);

        if (frame % 48 === 0 && enemies.length < 6) {
          enemies.push({
            x: 60 + Math.random() * (W - 120),
            y: 60 + Math.random() * (H - 120),
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            hp: 1,
          });
        }

        // Dungeon floor tiles
        ctx.strokeStyle = '#0F172A';
        for (let gx = 0; gx < W; gx += 48) {
          for (let gy = 0; gy < H; gy += 48) {
            ctx.strokeRect(gx, gy, 48, 48);
          }
        }

        // Orbs / Slimes
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          e.x = Math.max(30, Math.min(W - 30, e.x + e.vx));
          e.y = Math.max(30, Math.min(H - 30, e.y + e.vy));
          ctx.fillStyle = '#10B981';
          ctx.beginPath();
          ctx.arc(e.x, e.y, 12, 0, Math.PI * 2);
          ctx.fill();

          if (Math.hypot(shipX - e.x, shipY - e.y) < (action ? 46 : 24)) {
            enemies.splice(i, 1);
            localScore += 100;
            setScore(localScore);
            playBeep(700, 0.06, 'sine');
          }
        }

        // Hero + Sword Sweep
        if (action) {
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(shipX, shipY, 34, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(shipX - 13, shipY - 13, 26, 26);
        setHudStat('QUEST ACTIVE');
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game, romFile, restartToken, soundEnabled]);

  if (!game) return null;

  const triggerVirtualKey = (key: string, pressed: boolean) => {
    if (pressed) keysRef.current.add(key);
    else keysRef.current.delete(key);
  };

  const handleLoadRom = (file: File) => {
    const url = URL.createObjectURL(file);
    setRomFile({ name: file.name, url });
  };

  const ejsHtml = romFile
    ? `<!doctype html><html><body style="margin:0;background:#000;overflow:hidden;"><div id="game" style="width:100vw;height:100vh;"></div><script>EJS_player="#game";EJS_core="${game.ejsCore}";EJS_gameUrl="${romFile.url}";EJS_pathtodata="https://cdn.emulatorjs.org/stable/data/";</script><script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script></body></html>`
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Play ${game.title}`}
      onClick={onClose}
    >
      <div
        className={`glass-panel rounded-[26px] w-full flex flex-col overflow-hidden transition-all ${
          isFullscreen ? 'max-w-[96vw] h-[92vh]' : 'max-w-4xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Deck Header */}
        <div className="px-5 py-4 border-b border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-sky-300">
              {game.console} · {game.year} · {game.genre}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              {game.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => romInputRef.current?.click()}
              className="glass-pill-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-sky-200 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{romFile ? romFile.name : 'Load Own ROM'}</span>
            </button>
            <input
              ref={romInputRef}
              type="file"
              accept=".nes,.sfc,.smc,.gba,.gb,.gbc,.n64,.z64,.v64,.bin,.cue,.iso,.chd,.zip"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLoadRom(f);
              }}
            />

            <button
              type="button"
              onClick={() => setCrtEnabled((c) => !c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                crtEnabled
                  ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                  : 'glass-pill-btn text-slate-300'
              }`}
            >
              CRT {crtEnabled ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              aria-label="Toggle retro audio"
              onClick={() => setSoundEnabled((s) => !s)}
              className="glass-pill-btn p-2 rounded-full text-slate-200 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              aria-label="Restart game"
              onClick={() => {
                setScore(0);
                setRestartToken((r) => r + 1);
              }}
              className="glass-pill-btn p-2 rounded-full text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              aria-label="Toggle fullscreen"
              onClick={() => setIsFullscreen((f) => !f)}
              className="glass-pill-btn p-2 rounded-full text-slate-200 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              aria-label="Close game deck"
              onClick={onClose}
              className="glass-pill-btn p-2 rounded-full text-slate-200 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Game Screen */}
        <div className="relative bg-black flex-1 flex items-center justify-center overflow-hidden min-h-[340px]">
          {romFile ? (
            <iframe
              srcDoc={ejsHtml}
              title={`Emulator for ${game.title}`}
              className="w-full h-[460px] border-0"
              allow="gamepad; autoplay; fullscreen"
            />
          ) : (
            <>
              <canvas
                ref={canvasRef}
                width={720}
                height={420}
                className="w-full h-auto max-h-[480px] object-contain block"
              />

              {/* Live Score & Telemetry Overlay */}
              <div className="absolute top-3 left-4 right-4 flex items-center justify-between pointer-events-none font-mono text-xs text-sky-200">
                <span className="px-2.5 py-1 rounded bg-black/65 border border-white/10 tabular-nums">
                  SCORE {score.toString().padStart(6, '0')}
                </span>
                <span className="px-2.5 py-1 rounded bg-black/65 border border-white/10">
                  {hudStat}
                </span>
              </div>

              {crtEnabled && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none opacity-25"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, rgba(0,0,0,0.6) 0px, rgba(0,0,0,0.6) 1px, transparent 1px, transparent 3px)',
                  }}
                />
              )}
            </>
          )}
        </div>

        {/* Controls Footer */}
        <div className="px-5 py-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 bg-black/40">
          <div className="text-xs text-slate-300">
            <span className="font-mono text-sky-300">Controls:</span> Arrow Keys / WASD to move · Space / Z for Action
          </div>

          {!romFile && (
            <div className="flex items-center gap-2 select-none">
              {(
                [
                  { label: '←', key: 'arrowleft' },
                  { label: '↑', key: 'arrowup' },
                  { label: '↓', key: 'arrowdown' },
                  { label: '→', key: 'arrowright' },
                  { label: 'Action', key: ' ' },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onMouseDown={() => triggerVirtualKey(btn.key, true)}
                  onMouseUp={() => triggerVirtualKey(btn.key, false)}
                  onMouseLeave={() => triggerVirtualKey(btn.key, false)}
                  onTouchStart={() => triggerVirtualKey(btn.key, true)}
                  onTouchEnd={() => triggerVirtualKey(btn.key, false)}
                  className="glass-pill-btn px-3 py-1.5 rounded-lg font-mono text-xs text-white active:bg-sky-500/40 cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
