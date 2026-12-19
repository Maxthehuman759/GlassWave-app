import { Playlist, SearchResult, Track } from '../types/media';

export const STARTER_TRACKS: Track[] = [
  {
    id: 'gw-1',
    title: 'Get Lucky',
    artist: 'Daft Punk',
    duration: '4:08',
    durationSeconds: 248,
    youtubeId: '5NV6Rdv1a3I',
    youtubeQuery: 'Daft Punk Get Lucky official audio',
  },
  {
    id: 'gw-2',
    title: 'Midnight City',
    artist: 'M83',
    duration: '4:03',
    durationSeconds: 243,
    youtubeId: 'dX3k_QDnzHE',
    youtubeQuery: 'M83 Midnight City official',
  },
  {
    id: 'gw-3',
    title: 'Resonance',
    artist: 'HOME',
    duration: '3:32',
    durationSeconds: 212,
    youtubeId: '8GW6sLrK40k',
    youtubeQuery: 'HOME Resonance synthwave',
  },
  {
    id: 'gw-4',
    title: 'Instant Crush',
    artist: 'Daft Punk ft. Julian Casablancas',
    duration: '5:37',
    durationSeconds: 337,
    youtubeId: 'a5uQMwRMHcs',
    youtubeQuery: 'Daft Punk Instant Crush',
  },
  {
    id: 'gw-5',
    title: 'Nightcall',
    artist: 'Kavinsky',
    duration: '4:18',
    durationSeconds: 258,
    youtubeId: 'MV_3Dpw-BRY',
    youtubeQuery: 'Kavinsky Nightcall',
  },
];

export const STARTER_PLAYLIST: Playlist = {
  id: 'glasswave-starter',
  name: 'GlassWave Starter Queue',
  subtitle: 'Instant zero-login starter mix · Paste any Spotify, YouTube, or .txt link above to load',
  tracks: STARTER_TRACKS,
};

export const CURATED_PLAYLISTS: Playlist[] = [
  {
    id: 'curated-night-drive',
    name: 'Liquid Horizon · Night Drive',
    subtitle: 'Outrun, French touch & analog synth staples',
    tracks: [
      STARTER_TRACKS[4],
      STARTER_TRACKS[2],
      {
        id: 'nd-3',
        title: 'Turbo Killer',
        artist: 'Carpenter Brut',
        duration: '3:28',
        durationSeconds: 208,
        youtubeId: 'er416Ad3R1g',
      },
      {
        id: 'nd-4',
        title: 'Tech Noir',
        artist: 'GUNSHIP',
        duration: '4:57',
        durationSeconds: 297,
        youtubeId: '-nC5TBv3sfU',
      },
      {
        id: 'nd-5',
        title: 'Running in the Night',
        artist: 'FM-84 ft. Ollie Wride',
        duration: '4:30',
        durationSeconds: 270,
        youtubeId: 'Bv7-3A7a7C0',
      },
    ],
  },
  {
    id: 'curated-electronic-focus',
    name: 'Refraction · Deep Focus Electronics',
    subtitle: 'Minimal modular arpeggios & ambient house',
    tracks: [
      {
        id: 'rf-1',
        title: 'Veridis Quo',
        artist: 'Daft Punk',
        duration: '5:45',
        durationSeconds: 345,
        youtubeId: 'yydNF8tuVmU',
      },
      {
        id: 'rf-2',
        title: 'Kiara',
        artist: 'Bonobo',
        duration: '3:50',
        durationSeconds: 230,
        youtubeId: 'L-kyRh7N-kE',
      },
      {
        id: 'rf-3',
        title: 'Everything In Its Right Place',
        artist: 'Radiohead',
        duration: '4:11',
        durationSeconds: 251,
        youtubeId: 'NUnXxh5U25Y',
      },
      {
        id: 'rf-4',
        title: 'Open Eye Signal',
        artist: 'Jon Hopkins',
        duration: '7:48',
        durationSeconds: 468,
        youtubeId: 'Q04ILDXe3QE',
      },
    ],
  },
  {
    id: 'curated-cinema-edits',
    name: 'Velocity · Afterhours Edits',
    subtitle: 'Phonk, darkwave & high-contrast nocturnal cuts',
    tracks: [
      {
        id: 've-1',
        title: 'After Dark',
        artist: 'Mr.Kitty',
        duration: '4:17',
        durationSeconds: 257,
        youtubeId: 'sVx1mJDeUjY',
      },
      {
        id: 've-2',
        title: 'Memory Reboot',
        artist: 'VØJ & Narvent',
        duration: '3:32',
        durationSeconds: 212,
        youtubeId: 'wL8DVHuWI7Y',
      },
      {
        id: 've-3',
        title: 'Genesis',
        artist: 'Justice',
        duration: '3:54',
        durationSeconds: 234,
        youtubeId: 'VKzWLUQizz8',
      },
      {
        id: 've-4',
        title: 'Sunset',
        artist: 'The Midnight',
        duration: '4:35',
        durationSeconds: 275,
        youtubeId: 'be12BC5p9-c',
      },
    ],
  },
];

export const FOR_YOU_FEED: SearchResult[] = [
  {
    id: '5NV6Rdv1a3I',
    title: 'Daft Punk - Get Lucky (Official Audio) ft. Pharrell Williams, Nile Rodgers',
    channel: 'Daft Punk',
    duration: '4:08',
    views: '412M views',
    isShort: false,
    thumbnail: 'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg',
  },
  {
    id: 'dX3k_QDnzHE',
    title: 'M83 — Midnight City (Official Video)',
    channel: 'M83',
    duration: '4:03',
    views: '390M views',
    isShort: false,
    thumbnail: 'https://i.ytimg.com/vi/dX3k_QDnzHE/hqdefault.jpg',
  },
  {
    id: '8GW6sLrK40k',
    title: 'HOME - Resonance',
    channel: 'Electronic Gems',
    duration: '3:32',
    views: '74M views',
    isShort: false,
    thumbnail: 'https://i.ytimg.com/vi/8GW6sLrK40k/hqdefault.jpg',
  },
  {
    id: 'MV_3Dpw-BRY',
    title: 'Kavinsky - Nightcall (Drive Original Movie Soundtrack)',
    channel: 'Kavinsky',
    duration: '4:18',
    views: '385M views',
    isShort: false,
    thumbnail: 'https://i.ytimg.com/vi/MV_3Dpw-BRY/hqdefault.jpg',
  },
  {
    id: 'sVx1mJDeUjY',
    title: 'Mr.Kitty - After Dark',
    channel: 'Mr.Kitty',
    duration: '4:17',
    views: '220M views',
    isShort: false,
    thumbnail: 'https://i.ytimg.com/vi/sVx1mJDeUjY/hqdefault.jpg',
  },
  {
    id: 'wL8DVHuWI7Y',
    title: 'VØJ, Narvent - Memory Reboot (4K Music Video)',
    channel: 'Narvent',
    duration: '3:32',
    views: '88M views',
    isShort: false,
    thumbnail: 'https://i.ytimg.com/vi/wL8DVHuWI7Y/hqdefault.jpg',
  },
];

export function parseDurationToSeconds(dur: string): number {
  const parts = dur.split(':').map((n) => Number(n.trim()));
  if (parts.length === 2 && !parts.some(Number.isNaN)) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 210;
}

export function formatSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function parseTextOrCsvToTracks(content: string): Track[] {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  // Detect Exportify CSV header
  const firstLower = lines[0].toLowerCase();
  if (
    firstLower.includes('track name') &&
    (firstLower.includes('artist name') || firstLower.includes('spotify'))
  ) {
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const titleIdx = headers.findIndex((h) => h.includes('track name'));
    const artistIdx = headers.findIndex((h) => h.includes('artist name'));
    const durIdx = headers.findIndex((h) => h.includes('duration'));

    return lines.slice(1).flatMap((line, i) => {
      const cols = parseCsvLine(line);
      const title = cols[titleIdx]?.trim();
      const artist = cols[artistIdx]?.trim() || 'Unknown Artist';
      if (!title) return [];
      const ms = durIdx >= 0 ? Number(cols[durIdx]) : 0;
      const secs = ms > 1000 ? Math.round(ms / 1000) : 215;
      return [
        {
          id: `csv-${Date.now()}-${i}`,
          title,
          artist,
          duration: formatSeconds(secs),
          durationSeconds: secs,
          youtubeQuery: `${artist} ${title} audio`,
        },
      ];
    });
  }

  // Plain .txt list: "Artist - Title" or "Title - Artist (m:ss)" or YouTube links
  return lines.map((line, i) => {
    const ytMatch = line.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (ytMatch) {
      return {
        id: `txt-${Date.now()}-${i}`,
        title: `YouTube Track ${i + 1}`,
        artist: ytMatch[1],
        duration: '3:30',
        durationSeconds: 210,
        youtubeId: ytMatch[1],
      };
    }

    const durMatch = line.match(/\((\d+:\d{2})\)$/);
    const duration = durMatch ? durMatch[1] : '3:35';
    const clean = durMatch ? line.replace(/\(\d+:\d{2}\)$/, '').trim() : line;
    const stripped = clean.replace(/^\d+[.)]\s*/, '');
    const sep = stripped.includes(' — ')
      ? ' — '
      : stripped.includes(' - ')
      ? ' - '
      : null;

    if (sep) {
      const [first, ...rest] = stripped.split(sep);
      return {
        id: `txt-${Date.now()}-${i}`,
        title: rest.join(sep).trim() || first.trim(),
        artist: first.trim(),
        duration,
        durationSeconds: parseDurationToSeconds(duration),
        youtubeQuery: `${first.trim()} ${rest.join(sep).trim()}`,
      };
    }

    return {
      id: `txt-${Date.now()}-${i}`,
      title: stripped,
      artist: 'Imported Track',
      duration,
      durationSeconds: parseDurationToSeconds(duration),
      youtubeQuery: stripped,
    };
  });
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}
