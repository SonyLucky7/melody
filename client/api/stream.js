import pg from 'pg';

const { Pool } = pg;

let pool = null;
const songMetaCache = new Map();
const tgUrlCache = new Map();
const fileBotAffinity = new Map();
let catalogLoadedAt = 0;
let catalogLoadPromise = null;

function getPool() {
  if (pool) return pool;
  const rawUrl = (process.env.DATABASE_URL || '').trim();
  if (!rawUrl) return null;
  const sanitized = rawUrl.split('?')[0];
  pool = new Pool({
    connectionString: sanitized,
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 15000,
    connectionTimeoutMillis: 8000,
    allowExitOnIdle: true,
  });
  pool.on('error', () => {});
  return pool;
}

function getBotTokens() {
  const raw = process.env.TELEGRAM_BOT_TOKENS || process.env.TELEGRAM_BOT_TOKEN || '';
  return raw
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function corsHeaders(extra = {}) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET,HEAD,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,x-device-id,x-device-token,Range',
    'Access-Control-Expose-Headers': 'Content-Range,Content-Length,Accept-Ranges,Content-Type,X-Melody-Storage,X-Melody-Url-Cache',
    ...extra,
  };
}

function jsonResp(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}

async function ensureCatalogCached(db) {
  if (catalogLoadedAt > Date.now() - 5 * 60 * 1000 && songMetaCache.size > 0) return;
  if (catalogLoadPromise) return await catalogLoadPromise;

  const tokens = getBotTokens();
  catalogLoadPromise = db
    .query(
      'SELECT id, file_size_bytes, telegram_file_id, r2_url, r2_key, tg_file_path, tg_bot_index, tg_path_expires_at FROM songs'
    )
    .then((r) => {
      const now = Date.now();
      const metaExp = now + 5 * 60 * 1000;
      for (const row of r.rows) {
        songMetaCache.set(row.id, { ...row, expiresAt: metaExp });
        if (
          row.tg_bot_index !== null &&
          row.tg_bot_index !== undefined &&
          row.tg_bot_index >= 0 &&
          row.tg_bot_index < tokens.length
        ) {
          fileBotAffinity.set(row.telegram_file_id, Number(row.tg_bot_index));
          if (row.tg_file_path && row.tg_path_expires_at) {
            const pathExp = new Date(row.tg_path_expires_at).getTime();
            if (pathExp > now + 60 * 1000) {
              tgUrlCache.set(row.telegram_file_id, {
                downloadUrl: `https://api.telegram.org/file/bot${tokens[Number(row.tg_bot_index)]}/${row.tg_file_path}`,
                expiresAt: pathExp,
              });
            }
          }
        }
      }
      catalogLoadedAt = Date.now();
    })
    .catch(() => {})
    .finally(() => {
      catalogLoadPromise = null;
    });

  return await catalogLoadPromise;
}

async function resolveTelegramUrl(fileId, songId = null, awaitDbSave = false) {
  const cached = tgUrlCache.get(fileId);
  if (cached && cached.expiresAt > Date.now()) return cached.downloadUrl;

  const tokens = getBotTokens();
  if (tokens.length === 0) throw new Error('TELEGRAM_BOT_TOKENS not configured');

  const persistPath = (idx, filePath) => {
    if (!songId) return Promise.resolve();
    const db = getPool();
    if (!db) return Promise.resolve();
    const cachedSong = songMetaCache.get(songId);
    if (cachedSong) {
      cachedSong.tg_file_path = filePath;
      cachedSong.tg_bot_index = idx;
      cachedSong.tg_path_expires_at = new Date(Date.now() + 50 * 60 * 1000).toISOString();
    }
    return db
      .query(
        `UPDATE songs SET tg_file_path = $1, tg_bot_index = $2, tg_path_expires_at = NOW() + INTERVAL '50 minutes' WHERE id = $3`,
        [filePath, idx, songId]
      )
      .catch(() => {});
  };

  const tryBot = async (idx) => {
    const token = tokens[idx];
    const resp = await fetch(
      `https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`,
      { signal: AbortSignal.timeout(10000) }
    );
    const data = await resp.json();
    if (data && data.ok && data.result && data.result.file_path) {
      const filePath = data.result.file_path;
      const downloadUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;
      fileBotAffinity.set(fileId, idx);
      tgUrlCache.set(fileId, { downloadUrl, expiresAt: Date.now() + 50 * 60 * 1000 });
      const savePromise = persistPath(idx, filePath);
      if (awaitDbSave) await savePromise;
      return downloadUrl;
    }
    throw new Error(data?.description || 'getFile failed');
  };

  const aff = fileBotAffinity.get(fileId);
  if (aff !== undefined && aff < tokens.length) {
    try {
      return await tryBot(aff);
    } catch {
      fileBotAffinity.delete(fileId);
    }
  }

  return await Promise.any(tokens.map((_, idx) => tryBot(idx)));
}

async function handleStreamRequest(request) {
  const db = getPool();
  if (!db) return jsonResp(503, { error: 'DB_NOT_CONFIGURED' });

  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '');
  const isHead = request.method === 'HEAD';

  // 1. Batch prewarm: /api/stream/prewarm?ids=1,2,3
  if (pathname === '/api/stream/prewarm' || pathname === '/stream/prewarm') {
    const idsParam = (url.searchParams.get('ids') || '').trim();
    const ids = Array.from(
      new Set(
        idsParam
          .split(',')
          .map((x) => parseInt(x.trim(), 10))
          .filter((n) => Number.isFinite(n) && n > 0)
      )
    ).slice(0, 12);

    if (ids.length === 0) return jsonResp(200, { success: true, warmed: 0 });
    await ensureCatalogCached(db);

    let warmed = 0;
    await Promise.all(
      ids.map(async (id) => {
        const s = songMetaCache.get(id);
        if (!s || s.r2_url || !s.telegram_file_id) return;
        const cached = tgUrlCache.get(s.telegram_file_id);
        if (cached && cached.expiresAt > Date.now() + 5 * 60 * 1000) {
          warmed++;
          return;
        }
        try {
          await resolveTelegramUrl(s.telegram_file_id, id, true);
          warmed++;
        } catch {}
      })
    );
    return jsonResp(200, { success: true, requested: ids.length, warmed });
  }

  // 2. Single prewarm: /api/stream/:id/prewarm
  let m = pathname.match(/^\/(?:api\/)?stream\/(\d+)\/prewarm$/);
  if (m) {
    const id = parseInt(m[1], 10);
    await ensureCatalogCached(db);
    const s = songMetaCache.get(id);
    if (s?.r2_url) return jsonResp(200, { success: true, songId: id, storage: 'cloudflare-r2' });
    if (s?.telegram_file_id) {
      await resolveTelegramUrl(s.telegram_file_id, id, true).catch(() => {});
    }
    return jsonResp(200, { success: true, songId: id, storage: 'telegram-pool' });
  }

  // 3. True Full-Length Zero-Buffer Audio Stream: /api/stream/:id
  m = pathname.match(/^\/(?:api\/)?stream\/(\d+)$/);
  if (!m) return jsonResp(404, { error: 'NOT_FOUND', message: `Route ${pathname} not found.` });

  const songId = parseInt(m[1], 10);
  const forceTelegram = url.searchParams.get('source') === 'telegram';

  let song = songMetaCache.get(songId);
  if (!song || song.expiresAt <= Date.now()) {
    await ensureCatalogCached(db);
    song = songMetaCache.get(songId);
    if (!song) {
      const r = await db.query(
        'SELECT id, file_size_bytes, telegram_file_id, r2_url, r2_key, tg_file_path, tg_bot_index, tg_path_expires_at FROM songs WHERE id = $1',
        [songId]
      );
      if (r.rows.length === 0) return jsonResp(404, { error: 'SONG_NOT_FOUND', message: 'Song not found.' });
      song = { ...r.rows[0], expiresAt: Date.now() + 5 * 60 * 1000 };
      songMetaCache.set(songId, song);
    }
  }

  // Fast Path 1: Cloudflare R2 Global Edge (302 direct redirect -> 0ms seek, unlimited ₹0 bandwidth)
  const r2PublicBase = (process.env.R2_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  const effectiveR2Url =
    song.r2_url && /^https?:\/\//i.test(song.r2_url)
      ? song.r2_url.trim()
      : song.r2_key && r2PublicBase
        ? `${r2PublicBase}/${String(song.r2_key).replace(/^\/+/, '')}`
        : '';

  if (effectiveR2Url && !forceTelegram) {
    return new Response(null, {
      status: 302,
      headers: corsHeaders({
        Location: effectiveR2Url,
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        'X-Melody-Storage': 'cloudflare-r2',
      }),
    });
  }

  const totalBytes = parseInt(song.file_size_bytes || '0', 10);
  const reqRange = request.headers.get('range');

  // Fast Path 2: Instant 0ms HEAD response for ExoPlayer & Chrome probes
  if (isHead && totalBytes > 0) {
    if (reqRange) {
      const rm = /^bytes=(\d+)-(\d*)$/.exec(reqRange.trim());
      const start = rm ? Math.max(0, parseInt(rm[1], 10) || 0) : 0;
      const end = rm && rm[2] ? Math.min(parseInt(rm[2], 10), totalBytes - 1) : totalBytes - 1;
      return new Response(null, {
        status: 206,
        headers: corsHeaders({
          'Content-Type': 'audio/mpeg',
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${start}-${end}/${totalBytes}`,
          'Content-Length': String(Math.max(0, end - start + 1)),
          'Cache-Control': 'public, max-age=86400, s-maxage=86400, immutable',
          'X-Melody-Storage': 'telegram-stream',
        }),
      });
    }
    return new Response(null, {
      status: 200,
      headers: corsHeaders({
        'Content-Type': 'audio/mpeg',
        'Accept-Ranges': 'bytes',
        'Content-Length': String(totalBytes),
        'Cache-Control': 'public, max-age=86400, s-maxage=86400, immutable',
        'X-Melody-Storage': 'telegram-stream',
      }),
    });
  }

  // Fast Path 3: True Web ReadableStream passthrough from Telegram CDN!
  // Streams the COMPLETE full-length MP3 byte-by-byte with ZERO buffering and ZERO artificial 384KB/1.5MB truncation,
  // so ExoPlayer & Chrome NEVER hit premature EOF or auto-skip mid-song!
  const fetchUpstream = async (attempt) => {
    const wasCached = Boolean(tgUrlCache.get(song.telegram_file_id)?.expiresAt > Date.now());
    const downloadUrl = await resolveTelegramUrl(song.telegram_file_id, songId, false);

    const upstreamHeaders = { 'User-Agent': 'MelodyStream/1.2.9' };
    if (reqRange) upstreamHeaders.Range = reqRange.trim();

    const tgRes = await fetch(downloadUrl, {
      method: isHead ? 'HEAD' : 'GET',
      headers: upstreamHeaders,
      signal: AbortSignal.timeout(25000),
    });

    if (tgRes.status >= 400) {
      try {
        await tgRes.body?.cancel();
      } catch {}
      if (attempt === 0) {
        tgUrlCache.delete(song.telegram_file_id);
        song.tg_file_path = null;
        return await fetchUpstream(1);
      }
      return jsonResp(502, { error: 'UPSTREAM_STREAM_ERROR', message: `Audio CDN returned ${tgRes.status}` });
    }

    const outHeaders = corsHeaders({
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400, immutable',
      'X-Accel-Buffering': 'no',
      'X-Melody-Storage': 'telegram-stream',
      'X-Melody-Url-Cache': wasCached ? 'hit' : 'miss',
    });

    const cr = tgRes.headers.get('content-range');
    const cl = tgRes.headers.get('content-length');
    if (cr) outHeaders['Content-Range'] = cr;
    if (cl) outHeaders['Content-Length'] = cl;

    return new Response(isHead ? null : tgRes.body, {
      status: tgRes.status,
      headers: outHeaders,
    });
  };

  try {
    return await fetchUpstream(0);
  } catch (err) {
    return jsonResp(502, { error: 'STREAM_ERROR', message: err?.message || 'Audio stream unavailable.' });
  }
}

export async function GET(request) {
  return handleStreamRequest(request);
}

export async function HEAD(request) {
  return handleStreamRequest(request);
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
