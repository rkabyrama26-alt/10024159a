import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SKETCHFAB_ALLOWED_UIDS,
  isValidSketchfabUid,
} from './src/game/sketchfabCatalog.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const CACHE_DIR = path.resolve(__dirname, '.sketchfab-cache');
const ALLOWED_UIDS = SKETCHFAB_ALLOWED_UIDS;

interface SketchfabDownloadResponse {
  glb?: { url?: string; size?: number };
  gltf?: { url?: string; size?: number };
}

const inFlightDownloads = new Map<string, Promise<Buffer>>();

function getSketchfabToken(): string {
  return (process.env.SKETCHFAB_API_TOKEN ?? '').trim();
}

async function fetchAndCacheSketchfabGlb(uid: string, token: string): Promise<Buffer> {
  const cachePath = path.join(CACHE_DIR, `${uid}.glb`);
  try {
    return await fs.readFile(cachePath);
  } catch {
    // Not cached yet; continue to download from Sketchfab API
  }

  const pending = inFlightDownloads.get(uid);
  if (pending) return pending;

  const task = (async (): Promise<Buffer> => {
    const metaRes = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json',
      },
    });
    if (!metaRes.ok) {
      const errText = await metaRes.text().catch(() => '');
      throw new Error(`Sketchfab API error ${metaRes.status}: ${errText.slice(0, 180)}`);
    }

    const payload = (await metaRes.json()) as SketchfabDownloadResponse;
    const glbUrl = payload.glb?.url;
    if (!glbUrl) {
      throw new Error(`Sketchfab model ${uid} has no direct GLB archive URL`);
    }

    const binRes = await fetch(glbUrl);
    if (!binRes.ok) {
      throw new Error(`Failed to fetch Sketchfab GLB binary (${binRes.status})`);
    }
    const arrayBuf = await binRes.arrayBuffer();
    const buf = Buffer.from(arrayBuf);

    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cachePath, buf);
    return buf;
  })();

  inFlightDownloads.set(uid, task);
  try {
    return await task;
  } finally {
    inFlightDownloads.delete(uid);
  }
}

let cachedTokenValidation: { token: string; valid: boolean; expiresAt: number } | null = null;

async function isSketchfabTokenValid(token: string): Promise<boolean> {
  if (!token) return false;
  const now = Date.now();
  if (
    cachedTokenValidation &&
    cachedTokenValidation.token === token &&
    now < cachedTokenValidation.expiresAt
  ) {
    return cachedTokenValidation.valid;
  }

  try {
    const res = await fetch('https://api.sketchfab.com/v3/me', {
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(4000),
    });
    const valid = res.ok;
    cachedTokenValidation = {
      token,
      valid,
      expiresAt: now + (valid ? 5 * 60 * 1000 : 60 * 1000),
    };
    return valid;
  } catch {
    cachedTokenValidation = {
      token,
      valid: false,
      expiresAt: now + 30 * 1000,
    };
    return false;
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/sketchfab/status', async (_req, res) => {
    const token = getSketchfabToken();
    const valid = await isSketchfabTokenValid(token);
    res.json({
      enabled: valid,
      catalogCount: ALLOWED_UIDS.size,
      source: 'https://sketchfab.com',
    });
  });

  app.get('/api/sketchfab/model/:uid', async (req, res) => {
    const uid = String(req.params.uid ?? '').toLowerCase();
    if (!isValidSketchfabUid(uid)) {
      res.status(400).json({ error: 'Invalid or unapproved Sketchfab model UID' });
      return;
    }

    const token = getSketchfabToken();
    if (!token) {
      res.status(503).json({
        error: 'SKETCHFAB_API_TOKEN is not configured in environment variables',
      });
      return;
    }

    try {
      const glbBuffer = await fetchAndCacheSketchfabGlb(uid, token);
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(glbBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sketchfab download error';
      res.status(502).json({ error: msg });
    }
  });

  const FALLBACK_YT_VIDEOS = [
    {
      videoId: 'jfKfPfyJRdk',
      title: 'Lofi Hip Hop Radio - Beats to Relax/Study to',
      channel: 'Lofi Girl',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    },
    {
      videoId: '5qap5aO4i9A',
      title: 'Calm Ambient Instrumental Stream',
      channel: 'Lofi Radio',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg',
    },
    {
      videoId: 'b9EkMc79ZSU',
      title: 'Al Jazeera Arabic Live Broadcast - الجزيرة مباشر',
      channel: 'Al Jazeera',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/b9EkMc79ZSU/hqdefault.jpg',
    },
    {
      videoId: 'DWcJFNfaw9c',
      title: 'Peaceful Night Rain & City Ambience',
      channel: 'Ambient Sound',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/DWcJFNfaw9c/hqdefault.jpg',
    },
  ];

  function extractYtVideosFromHtml(html: string) {
    const results: Array<{
      videoId: string;
      title: string;
      channel: string;
      duration: string;
      thumbnail: string;
    }> = [];
    const seen = new Set<string>();
    const marker = 'var ytInitialData = ';
    const startIdx = html.indexOf(marker);
    if (startIdx >= 0) {
      const jsonStart = startIdx + marker.length;
      const endIdx = html.indexOf(';</script>', jsonStart);
      if (endIdx > jsonStart) {
        try {
          const data = JSON.parse(html.slice(jsonStart, endIdx));
          const stack: unknown[] = [data];
          while (stack.length > 0 && results.length < 14) {
            const node = stack.pop();
            if (!node || typeof node !== 'object') continue;
            if (Array.isArray(node)) {
              for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]);
              continue;
            }
            const obj = node as Record<string, unknown>;
            const vr = obj.videoRenderer as Record<string, unknown> | undefined;
            if (vr && typeof vr.videoId === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(vr.videoId)) {
              const id = vr.videoId;
              if (!seen.has(id)) {
                seen.add(id);
                const titleObj = vr.title as { runs?: Array<{ text?: string }>; simpleText?: string } | undefined;
                const title =
                  titleObj?.runs?.map((r) => r.text ?? '').join('') ||
                  titleObj?.simpleText ||
                  'YouTube Video';
                const ownerObj = vr.ownerText as { runs?: Array<{ text?: string }> } | undefined;
                const channel = ownerObj?.runs?.[0]?.text || 'YouTube';
                const lenObj = vr.lengthText as { simpleText?: string } | undefined;
                const duration = lenObj?.simpleText || 'LIVE';
                results.push({
                  videoId: id,
                  title: title.slice(0, 110),
                  channel: channel.slice(0, 60),
                  duration: duration.slice(0, 16),
                  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                });
              }
            } else {
              for (const val of Object.values(obj)) {
                if (val && typeof val === 'object') stack.push(val);
              }
            }
          }
        } catch {
          // Fall through to regex fallback
        }
      }
    }
    if (results.length === 0) {
      const regex = /"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,400}?"title":\{"runs":\[\{"text":"([^"]{2,120})"/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(html)) !== null && results.length < 12) {
        const id = match[1];
        if (seen.has(id)) continue;
        seen.add(id);
        results.push({
          videoId: id,
          title: match[2].replace(/\\u0026/g, '&'),
          channel: 'YouTube',
          duration: 'VIDEO',
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        });
      }
    }
    return results;
  }

  function isPrivateOrBlockedHost(hostname: string): boolean {
    const h = hostname.toLowerCase().trim();
    if (!h) return true;
    if (
      h === 'localhost' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      h === '[::1]' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      h.endsWith('.localhost')
    ) {
      return true;
    }
    const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
    if (ipv4) {
      const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
      if (a === 10 || a === 127 || a === 0) return true;
      if (a === 169 && b === 254) return true;
      if (a === 192 && b === 168) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
    }
    if (h.includes(':') && (h.startsWith('fe80') || h.startsWith('fc') || h.startsWith('fd'))) {
      return true;
    }
    return false;
  }

  function decodeHtmlEntities(input: string): string {
    return input
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
  }

  app.get('/api/yt-search', async (req, res) => {
    const rawQ = String(req.query.q ?? '').trim().slice(0, 120);
    const query = rawQ || 'اناشيد وطنية عراقية';
    try {
      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=ar`;
      const ytRes = await fetch(ytUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en;q=0.9',
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!ytRes.ok) {
        res.json({ items: FALLBACK_YT_VIDEOS, live: false });
        return;
      }
      const html = await ytRes.text();
      const items = extractYtVideosFromHtml(html);
      res.json({
        items: items.length > 0 ? items : FALLBACK_YT_VIDEOS,
        live: items.length > 0,
      });
    } catch {
      res.json({ items: FALLBACK_YT_VIDEOS, live: false });
    }
  });

  app.get('/api/browse', async (req, res) => {
    const rawUrl = String(req.query.url ?? '').trim().slice(0, 500);
    if (!rawUrl) {
      res.status(400).json({ error: 'Missing url parameter' });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl.startsWith('http://') || rawUrl.startsWith('https://') ? rawUrl : `https://${rawUrl}`);
    } catch {
      res.status(400).json({ error: 'Invalid URL' });
      return;
    }

    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || isPrivateOrBlockedHost(parsed.hostname)) {
      res.status(403).json({ error: 'Blocked URL target' });
      return;
    }

    try {
      const pageRes = await fetch(parsed.toString(), {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.9',
        },
        signal: AbortSignal.timeout(5500),
      });

      const xfo = (pageRes.headers.get('x-frame-options') ?? '').toLowerCase();
      const csp = (pageRes.headers.get('content-security-policy') ?? '').toLowerCase();
      const frameBlocked = Boolean(xfo) || csp.includes('frame-ancestors');
      const rawHtml = (await pageRes.text()).slice(0, 320_000);

      const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(rawHtml);
      const title = decodeHtmlEntities((titleMatch?.[1] ?? parsed.hostname).replace(/\s+/g, ' ').trim()).slice(0, 120);

      const cleanBody = rawHtml
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');

      const links: Array<{ label: string; href: string }> = [];
      const seenHref = new Set<string>();
      const linkRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let m: RegExpExecArray | null;
      while ((m = linkRegex.exec(cleanBody)) !== null && links.length < 18) {
        const label = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        if (label.length < 3 || label.length > 90) continue;
        try {
          const resolved = new URL(m[1], parsed.toString());
          if ((resolved.protocol === 'http:' || resolved.protocol === 'https:') && !isPrivateOrBlockedHost(resolved.hostname)) {
            const href = resolved.toString();
            if (!seenHref.has(href)) {
              seenHref.add(href);
              links.push({ label, href });
            }
          }
        } catch {
          // ignore malformed href
        }
      }

      const plainText = decodeHtmlEntities(
        cleanBody
          .replace(/<\/(p|div|h1|h2|h3|h4|li|tr)>/gi, '\n')
          .replace(/<[^>]+>/g, ' ')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{2,}/g, '\n')
          .trim(),
      ).slice(0, 4000);

      res.json({
        ok: pageRes.ok,
        status: pageRes.status,
        url: pageRes.url || parsed.toString(),
        title,
        excerpt: plainText,
        links,
        frameBlocked,
      });
    } catch {
      res.status(502).json({ error: 'Unable to fetch target page' });
    }
  });

  app.get('/api/web-search', async (req, res) => {
    const query = String(req.query.q ?? '').trim().slice(0, 120);
    if (!query) {
      res.json({ items: [] });
      return;
    }
    const isArabic = /[\u0600-\u06FF]/.test(query);
    const host = isArabic ? 'ar.wikipedia.org' : 'en.wikipedia.org';
    try {
      const apiUrl = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=10&utf8=1&format=json`;
      const r = await fetch(apiUrl, {
        headers: { 'User-Agent': 'SkyAegisPhoneBrowser/1.0' },
        signal: AbortSignal.timeout(4500),
      });
      if (!r.ok) {
        res.json({ items: [] });
        return;
      }
      const data = (await r.json()) as {
        query?: { search?: Array<{ title?: string; snippet?: string }> };
      };
      const items = (data.query?.search ?? []).map((item) => {
        const title = String(item.title ?? 'Article');
        const snippet = String(item.snippet ?? '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return {
          title,
          snippet,
          url: `https://${host}/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
        };
      });
      res.json({ items });
    } catch {
      res.json({ items: [] });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
