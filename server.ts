import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '2mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface SearchVideoResult {
  id: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  isShort: boolean;
  thumbnail: string;
  kind: 'video' | 'short' | 'playlist' | 'channel';
  description?: string;
  handle?: string;
}

function extractYtInitialData(html: string): unknown | null {
  const markers = ['var ytInitialData = ', 'window["ytInitialData"] = '];
  for (const marker of markers) {
    const startIdx = html.indexOf(marker);
    if (startIdx === -1) continue;
    const jsonStart = startIdx + marker.length;
    const endIdx = html.indexOf(';</script>', jsonStart);
    if (endIdx === -1) continue;
    try {
      return JSON.parse(html.slice(jsonStart, endIdx));
    } catch {
      // try next marker
    }
  }
  return null;
}

function walkForVideos(
  node: unknown,
  results: SearchVideoResult[],
  filter: string
) {
  if (!node || typeof node !== 'object' || results.length >= 18) return;
  if (Array.isArray(node)) {
    for (const item of node) walkForVideos(item, results, filter);
    return;
  }

  const obj = node as Record<string, unknown>;
  const isShortMode = filter === 'shorts';

  if (
    (filter === 'all' || filter === 'videos' || filter === 'music' || filter === 'shorts') &&
    obj.videoRenderer &&
    typeof obj.videoRenderer === 'object'
  ) {
    const v = obj.videoRenderer as Record<string, any>;
    const id = v.videoId;
    const title = v.title?.runs?.map((r: any) => r.text).join('') || '';
    const channel =
      v.ownerText?.runs?.[0]?.text ||
      v.longBylineText?.runs?.[0]?.text ||
      'YouTube';
    const duration = v.lengthText?.simpleText || (isShortMode ? '0:45' : '3:42');
    const views = v.shortViewCountText?.simpleText || '';
    const thumbnail = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

    if (id && title && !results.some((r) => r.id === id)) {
      results.push({
        id,
        title,
        channel,
        duration,
        views,
        isShort: isShortMode || duration.startsWith('0:'),
        thumbnail,
        kind: isShortMode || duration.startsWith('0:') ? 'short' : 'video',
      });
    }
  }

  if (
    (filter === 'all' || filter === 'shorts') &&
    obj.reelItemRenderer &&
    typeof obj.reelItemRenderer === 'object'
  ) {
    const r = obj.reelItemRenderer as Record<string, any>;
    const id = r.videoId;
    const title = r.headline?.simpleText || 'YouTube Short';
    const views = r.viewCountText?.simpleText || '';
    if (id && !results.some((x) => x.id === id)) {
      results.push({
        id,
        title,
        channel: 'YouTube Shorts',
        duration: '0:58',
        views,
        isShort: true,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        kind: 'short',
      });
    }
  }

  if (
    (filter === 'all' || filter === 'playlists') &&
    obj.playlistRenderer &&
    typeof obj.playlistRenderer === 'object'
  ) {
    const p = obj.playlistRenderer as Record<string, any>;
    const id = p.playlistId;
    const title = p.title?.simpleText || '';
    const channel = p.shortBylineText?.runs?.[0]?.text || 'YouTube Playlist';
    const count = p.videoCount ? `${p.videoCount} videos` : 'Playlist';
    const thumb =
      p.thumbnails?.[0]?.thumbnails?.[0]?.url ||
      'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg';
    if (id && title && !results.some((x) => x.id === id)) {
      results.push({
        id,
        title,
        channel,
        duration: count,
        views: 'Playlist',
        isShort: false,
        thumbnail: thumb,
        kind: 'playlist',
      });
    }
  }

  if (
    (filter === 'all' || filter === 'channels') &&
    obj.channelRenderer &&
    typeof obj.channelRenderer === 'object'
  ) {
    const c = obj.channelRenderer as Record<string, any>;
    const id = c.channelId;
    const title = c.title?.simpleText || '';
    const subText = c.subscriberCountText?.simpleText || '';
    const videoCount = c.videoCountText?.simpleText || '';
    const views =
      videoCount && subText
        ? `${subText} · ${videoCount}`
        : subText || videoCount || 'Channel';
    const description =
      c.descriptionSnippet?.runs?.map((r: any) => r.text).join('') || '';
    const handle =
      c.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl || '';
    let thumb = c.thumbnail?.thumbnails?.slice(-1)[0]?.url || c.thumbnail?.thumbnails?.[0]?.url || '';
    if (thumb.startsWith('//')) thumb = `https:${thumb}`;
    if (id && title && !results.some((x) => x.id === id)) {
      results.push({
        id,
        title,
        channel: title,
        duration: 'Channel',
        views,
        isShort: false,
        thumbnail: thumb || 'https://i.ytimg.com/vi/dX3k_QDnzHE/hqdefault.jpg',
        kind: 'channel',
        description,
        handle,
      });
    }
  }

  for (const key of Object.keys(obj)) {
    walkForVideos(obj[key], results, filter);
  }
}

app.get('/api/youtube/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const filter = String(req.query.filter || 'all');

  if (!q) {
    return res.status(400).json({ error: 'Search query is required.' });
  }

  const searchTerm =
    filter === 'shorts'
      ? `${q} #shorts`
      : filter === 'music'
      ? `${q} official audio`
      : q;

  const spParam =
    filter === 'videos'
      ? '&sp=EgIQAQ%253D%253D'
      : filter === 'channels'
      ? '&sp=EgIQAg%253D%253D'
      : filter === 'playlists'
      ? '&sp=EgIQAw%253D%253D'
      : '';

  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      searchTerm
    )}${spParam}&hl=en&gl=US`;
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Upstream search returned an error.' });
    }

    const html = await response.text();
    const initialData = extractYtInitialData(html);
    const results: SearchVideoResult[] = [];
    if (initialData) {
      walkForVideos(initialData, results, filter);
    }

    return res.json({ query: q, filter, results });
  } catch (err) {
    console.error('YouTube search error:', err);
    return res.status(502).json({
      error: 'Unable to reach YouTube search from this environment.',
      results: [],
    });
  }
});

function walkForChannelItems(
  node: unknown,
  items: SearchVideoResult[],
  tab: string,
  channelName: string
) {
  if (!node || typeof node !== 'object' || items.length >= 24) return;
  if (Array.isArray(node)) {
    for (const item of node) walkForChannelItems(item, items, tab, channelName);
    return;
  }

  const obj = node as Record<string, any>;

  if (tab === 'videos' || tab === 'shorts') {
    const v = obj.videoRenderer || obj.gridVideoRenderer;
    if (v && typeof v === 'object' && v.videoId) {
      const id = v.videoId;
      const title =
        v.title?.runs?.map((r: any) => r.text).join('') ||
        v.title?.simpleText ||
        '';
      const duration =
        v.lengthText?.simpleText ||
        v.thumbnailOverlays?.find((o: any) => o.thumbnailOverlayTimeStatusRenderer)
          ?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText ||
        (tab === 'shorts' ? '0:45' : '3:30');
      const views = v.shortViewCountText?.simpleText || v.viewCountText?.simpleText || '';
      if (id && title && !items.some((x) => x.id === id)) {
        items.push({
          id,
          title,
          channel: channelName,
          duration,
          views,
          isShort: tab === 'shorts',
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          kind: tab === 'shorts' ? 'short' : 'video',
        });
      }
    }

    if (obj.shortsLockupViewModel && typeof obj.shortsLockupViewModel === 'object') {
      const s = obj.shortsLockupViewModel;
      const id = s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
      const title =
        s.overlayMetadata?.primaryText?.content ||
        s.accessibilityText?.split(',')[0] ||
        'YouTube Short';
      const views = s.overlayMetadata?.secondaryText?.content || '';
      if (id && !items.some((x) => x.id === id)) {
        items.push({
          id,
          title,
          channel: channelName,
          duration: '0:55',
          views,
          isShort: true,
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          kind: 'short',
        });
      }
    }

    if (obj.reelItemRenderer && typeof obj.reelItemRenderer === 'object') {
      const r = obj.reelItemRenderer;
      const id = r.videoId;
      const title = r.headline?.simpleText || 'YouTube Short';
      const views = r.viewCountText?.simpleText || '';
      if (id && !items.some((x) => x.id === id)) {
        items.push({
          id,
          title,
          channel: channelName,
          duration: '0:55',
          views,
          isShort: true,
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          kind: 'short',
        });
      }
    }
  }

  if (tab === 'playlists') {
    const p = obj.gridPlaylistRenderer || obj.playlistRenderer;
    if (p && typeof p === 'object' && p.playlistId) {
      const id = p.playlistId;
      const title =
        p.title?.runs?.map((r: any) => r.text).join('') ||
        p.title?.simpleText ||
        'Playlist';
      const count =
        p.videoCountText?.runs?.map((r: any) => r.text).join('') ||
        (p.videoCount ? `${p.videoCount} videos` : 'Playlist');
      let thumb =
        p.thumbnail?.thumbnails?.slice(-1)[0]?.url ||
        p.thumbnails?.[0]?.thumbnails?.slice(-1)[0]?.url ||
        'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg';
      if (thumb.startsWith('//')) thumb = `https:${thumb}`;
      if (id && !items.some((x) => x.id === id)) {
        items.push({
          id,
          title,
          channel: channelName,
          duration: count,
          views: 'Playlist',
          isShort: false,
          thumbnail: thumb,
          kind: 'playlist',
        });
      }
    }

    if (obj.lockupViewModel && typeof obj.lockupViewModel === 'object') {
      const l = obj.lockupViewModel;
      const id =
        l.contentId ||
        l.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint?.playlistId;
      const title = l.metadata?.lockupMetadataViewModel?.title?.content || '';
      if (id && title && l.contentType === 'LOCKUP_CONTENT_TYPE_PLAYLIST' && !items.some((x) => x.id === id)) {
        const thumb =
          l.contentImage?.collectionThumbnailViewModel?.primaryThumbnail?.thumbnailViewModel?.image?.sources?.[0]?.url ||
          'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg';
        items.push({
          id,
          title,
          channel: channelName,
          duration: 'Playlist',
          views: 'Playlist',
          isShort: false,
          thumbnail: thumb,
          kind: 'playlist',
        });
      }
    }
  }

  for (const key of Object.keys(obj)) {
    walkForChannelItems(obj[key], items, tab, channelName);
  }
}

app.get('/api/youtube/channel', async (req, res) => {
  const id = String(req.query.id || '').trim();
  const handle = String(req.query.handle || '').trim();
  const rawTab = String(req.query.tab || 'videos').toLowerCase();
  const tab = rawTab === 'shorts' || rawTab === 'playlists' ? rawTab : 'videos';

  if (!id && !handle) {
    return res.status(400).json({ error: 'Channel ID or handle is required.' });
  }

  let baseUrl = '';
  if (handle && (handle.startsWith('/@') || handle.startsWith('@'))) {
    const cleanHandle = handle.startsWith('/') ? handle.slice(1) : handle;
    baseUrl = `https://www.youtube.com/${cleanHandle}`;
  } else if (id) {
    baseUrl = `https://www.youtube.com/channel/${encodeURIComponent(id)}`;
  } else {
    baseUrl = `https://www.youtube.com/${handle.replace(/^\/+/, '')}`;
  }

  try {
    const response = await fetch(`${baseUrl}/${tab}?hl=en&gl=US`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(9000),
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Unable to load YouTube channel.' });
    }

    const html = await response.text();
    const initialData = extractYtInitialData(html) as Record<string, any> | null;

    if (!initialData) {
      return res.status(502).json({ error: 'Channel layout could not be parsed.' });
    }

    const meta = initialData.metadata?.channelMetadataRenderer || {};
    const c4 = initialData.header?.c4TabbedHeaderRenderer || {};
    const pageHdr =
      initialData.header?.pageHeaderRenderer?.content?.pageHeaderViewModel || {};

    const title =
      meta.title ||
      c4.title ||
      pageHdr.title?.dynamicTextViewModel?.text?.content ||
      'YouTube Channel';

    const description =
      meta.description ||
      pageHdr.description?.descriptionPreviewViewModel?.description?.content ||
      '';

    const avatar =
      meta.avatar?.thumbnails?.slice(-1)[0]?.url ||
      c4.avatar?.thumbnails?.slice(-1)[0]?.url ||
      pageHdr.image?.decoratedAvatarViewModel?.avatar?.avatarViewModel?.image?.sources?.slice(-1)[0]?.url ||
      'https://i.ytimg.com/vi/dX3k_QDnzHE/hqdefault.jpg';

    const banner =
      c4.banner?.thumbnails?.slice(-1)[0]?.url ||
      pageHdr.banner?.imageBannerViewModel?.image?.sources?.slice(-1)[0]?.url ||
      '';

    const metaRows =
      pageHdr.metadata?.contentMetadataViewModel?.metadataRows || [];
    const metaTexts = metaRows
      .flatMap((r: any) => (r.metadataParts || []).map((p: any) => p.text?.content))
      .filter(Boolean);

    const subscribers =
      c4.subscriberCountText?.simpleText ||
      metaTexts.find((t: string) => /subscriber/i.test(t)) ||
      '';

    const resolvedHandle =
      c4.channelHandleText?.simpleText ||
      metaTexts.find((t: string) => t.startsWith('@')) ||
      (handle ? (handle.startsWith('/') ? handle.slice(1) : handle) : '');

    const items: SearchVideoResult[] = [];
    walkForChannelItems(initialData, items, tab, title);

    return res.json({
      id: meta.externalId || id,
      title,
      handle: resolvedHandle,
      subscribers,
      description,
      avatar,
      banner,
      tab,
      items,
    });
  } catch (err) {
    console.error('YouTube channel fetch error:', err);
    return res.status(502).json({ error: 'Unable to fetch channel right now.' });
  }
});

app.post('/api/playlist/convert', async (req, res) => {
  const input = String(req.body?.input || '').trim();
  if (!input) {
    return res.status(400).json({ error: 'Please paste a playlist URL or tracklist.' });
  }

  // 1. Direct YouTube video URL
  const ytVideoMatch = input.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
  );
  const ytListMatch = input.match(/[?&]list=([A-Za-z0-9_-]+)/);

  if (ytVideoMatch && !ytListMatch) {
    const videoId = ytVideoMatch[1];
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (oembedRes.ok) {
        const meta = (await oembedRes.json()) as { title?: string; author_name?: string };
        return res.json({
          name: meta.title || 'Converted YouTube Track',
          subtitle: 'Converted from YouTube URL',
          tracks: [
            {
              id: `yt-${videoId}`,
              title: meta.title || `YouTube Video (${videoId})`,
              artist: meta.author_name || 'YouTube',
              duration: '3:45',
              youtubeId: videoId,
            },
          ],
        });
      }
    } catch {
      // fall through to bare ID response
    }
    return res.json({
      name: 'Converted YouTube Track',
      subtitle: 'Direct YouTube ID playback ready',
      tracks: [
        {
          id: `yt-${videoId}`,
          title: `YouTube Track (${videoId})`,
          artist: 'YouTube Stream',
          duration: '3:45',
          youtubeId: videoId,
        },
      ],
    });
  }

  // 2. YouTube playlist URL
  if (ytListMatch) {
    const listId = ytListMatch[1];
    try {
      const plRes = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}`, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (plRes.ok) {
        const html = await plRes.text();
        const data = extractYtInitialData(html) as Record<string, any> | null;
        const tracks: Array<{
          id: string;
          title: string;
          artist: string;
          duration: string;
          youtubeId: string;
        }> = [];
        const walkPlaylist = (node: unknown) => {
          if (!node || typeof node !== 'object' || tracks.length >= 40) return;
          if (Array.isArray(node)) {
            node.forEach(walkPlaylist);
            return;
          }
          const obj = node as Record<string, any>;
          if (obj.playlistVideoRenderer) {
            const p = obj.playlistVideoRenderer;
            const id = p.videoId;
            const title = p.title?.runs?.map((r: any) => r.text).join('') || '';
            const artist = p.shortBylineText?.runs?.[0]?.text || 'YouTube';
            const duration = p.lengthText?.simpleText || '3:30';
            if (id && title && !tracks.some((t) => t.youtubeId === id)) {
              tracks.push({ id: `yt-${id}`, title, artist, duration, youtubeId: id });
            }
          }
          for (const k of Object.keys(obj)) walkPlaylist(obj[k]);
        };
        if (data) walkPlaylist(data);
        const titleMatch = html.match(/<title>(.*?) - YouTube<\/title>/);
        if (tracks.length > 0) {
          return res.json({
            name: titleMatch ? titleMatch[1] : 'YouTube Playlist',
            subtitle: `${tracks.length} tracks converted from YouTube playlist`,
            tracks,
          });
        }
      }
    } catch (err) {
      console.error('Playlist scrape error:', err);
    }
  }

  // 3. Remote .txt playlist URL
  if (/^https?:\/\/.+\.txt(\?.*)?$/i.test(input)) {
    try {
      const txtRes = await fetch(input, { signal: AbortSignal.timeout(6000) });
      if (txtRes.ok) {
        const text = await txtRes.text();
        return res.json({ rawText: text });
      }
    } catch {
      return res.status(502).json({ error: 'Unable to fetch remote .txt playlist.' });
    }
  }

  // 4. Spotify URL metadata extraction (OpenGraph / embed page)
  if (/open\.spotify\.com\//i.test(input)) {
    try {
      const spRes = await fetch(input, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
        signal: AbortSignal.timeout(7000),
      });
      if (spRes.ok) {
        const html = await spRes.text();
        const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/i);
        const descMatch = html.match(/<meta property="og:description" content="([^"]+)"/i);
        const tracks: Array<{
          id: string;
          title: string;
          artist: string;
          duration: string;
          youtubeId?: string;
        }> = [];

        // Extract track links/aria labels if present
        const trackRegex = /name="music:song" content="https:\/\/open\.spotify\.com\/track\/([^"]+)"/gi;
        const songMatches = [...html.matchAll(trackRegex)];
        if (songMatches.length > 0) {
          for (let i = 0; i < Math.min(songMatches.length, 15); i++) {
            tracks.push({
              id: `sp-${songMatches[i][1]}`,
              title: `Spotify Track ${i + 1} (${songMatches[i][1].slice(0, 6)})`,
              artist: titleMatch?.[1] || 'Spotify Import',
              duration: '3:35',
            });
          }
        }

        if (tracks.length === 0 && titleMatch) {
          tracks.push({
            id: `sp-${Date.now()}`,
            title: titleMatch[1],
            artist: descMatch?.[1]?.split('·')?.[0]?.trim() || 'Spotify',
            duration: '3:40',
          });
        }

        if (tracks.length > 0) {
          return res.json({
            name: titleMatch?.[1] || 'Spotify Playlist',
            subtitle: descMatch?.[1] || 'Converted from Spotify link · Use Exportify .csv/.txt for full offline tracklists',
            tracks,
          });
        }
      }
    } catch (err) {
      console.error('Spotify metadata error:', err);
    }
    return res.status(422).json({
      error:
        'Spotify blocked direct scraping in this environment. Export your playlist via Exportify .csv/.txt and upload it directly!',
    });
  }

  return res.status(400).json({
    error: 'Unrecognized link format. Paste a YouTube video/playlist URL, a .txt tracklist, or upload an Exportify .csv/.txt file.',
  });
});

app.post('/api/ai/curate', async (req, res) => {
  const prompt = String(req.body?.prompt || '').trim();
  const trackCount = Math.min(Math.max(Number(req.body?.count) || 6, 3), 12);

  if (!prompt) {
    return res.status(400).json({ error: 'Describe a vibe, genre, or artists to curate a mix.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured in Settings > Secrets.',
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Curate a ${trackCount}-track music playlist for the request: "${prompt}". Return real, well-known songs with accurate durations in m:ss format and concise search queries for YouTube playback.`,
      config: {
        systemInstruction:
          'You are GlassWave AI DJ, a specialist in synthwave, electronic, indie, cinematic edits, and atmospheric music curation. Always return real songs by real artists.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            playlistName: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            tracks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  artist: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  youtubeQuery: { type: Type.STRING },
                },
                required: ['title', 'artist', 'duration', 'youtubeQuery'],
              },
            },
          },
          required: ['playlistName', 'subtitle', 'tracks'],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'AI playlist generation failed.';
    console.error('Gemini API error:', err);
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GlassWave server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
