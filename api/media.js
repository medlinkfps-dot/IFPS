// Vercel Serverless Function to securely stream media files from private Vercel Blob store
// Provides global edge CDN caching and public access to images and documents.

import { get } from '@vercel/blob';
import { setCorsHeaders } from './_auth_util.js';

const STORE_HOSTNAME = 'a53ipjjute4ixwxy.private.blob.vercel-storage.com';
const STORE_BASE_URL = `https://${STORE_HOSTNAME}/`;

const MIME_MAP = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  json: 'application/json',
  txt: 'text/plain',
};

function resolveSafeBlobUrl(rawPath) {
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.includes('\0') || trimmed.includes('\\')) {
    return { error: 'Invalid pathname parameter', status: 400 };
  }

  let targetUrl;
  if (/^https?:\/\//i.test(trimmed)) {
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { error: 'Invalid media URL', status: 400 };
    }
    if (parsed.protocol !== 'https:' || parsed.hostname !== STORE_HOSTNAME) {
      return { error: 'Forbidden media host', status: 403 };
    }
    targetUrl = parsed;
  } else {
    const cleaned = trimmed.replace(/^\/+/, '');
    if (cleaned.split('/').some((seg) => seg === '..' || seg === '.')) {
      return { error: 'Invalid pathname traversal', status: 400 };
    }
    targetUrl = new URL(cleaned, STORE_BASE_URL);
    if (targetUrl.hostname !== STORE_HOSTNAME) {
      return { error: 'Invalid media target', status: 400 };
    }
  }

  const normalizedPathname = decodeURIComponent(targetUrl.pathname).replace(/^\/+/, '').toLowerCase();
  if (
    normalizedPathname === 'ifps_store.json' ||
    normalizedPathname.startsWith('ifps_store') ||
    normalizedPathname.endsWith('.json')
  ) {
    return { error: 'Access to this resource is forbidden', status: 403 };
  }

  return { url: targetUrl.toString() };
}

export default async function handler(req, res) {
  // CORS & Security headers
  setCorsHeaders(req, res, 'GET, HEAD, OPTIONS', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rawPath = req.query.pathname || req.query.path || req.query.file;
  if (!rawPath || typeof rawPath !== 'string') {
    return res.status(400).json({ error: 'Missing pathname parameter' });
  }

  const resolved = resolveSafeBlobUrl(rawPath);
  if (resolved.error) {
    return res.status(resolved.status).json({ error: resolved.error });
  }
  const cleanPath = resolved.url;

  const token = 
    process.env.BLOB_READ_WRITE_TOKEN || 
    'vercel_blob_rw_A53IpJjUTe4iXwXY_DtqKr9S6wORYyr3M0gPMm78SJ26WTE';

  try {
    const blobResult = await get(cleanPath, {
      token,
      access: 'private',
    });

    if (!blobResult || !blobResult.stream) {
      return res.status(404).json({ error: 'Media file not found' });
    }

    // Determine content type
    let contentType = blobResult.headers?.get?.('content-type');
    if (!contentType || contentType === 'application/octet-stream') {
      const ext = new URL(cleanPath).pathname.split('.').pop()?.toLowerCase() || '';
      contentType = MIME_MAP[ext] || 'application/octet-stream';
    }

    const buffer = Buffer.from(await new Response(blobResult.stream).arrayBuffer());

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', buffer.length);
    if (contentType === 'image/svg+xml') {
      res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox");
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, stale-while-revalidate=86400, immutable');
    res.setHeader('CDN-Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Vercel-CDN-Cache-Control', 'public, max-age=31536000, immutable');

    return res.status(200).send(buffer);
  } catch (err) {
    console.error('Error streaming media file:', err);
    return res.status(500).json({ error: 'Error streaming media file', details: err.message });
  }
}
