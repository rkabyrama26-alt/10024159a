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
