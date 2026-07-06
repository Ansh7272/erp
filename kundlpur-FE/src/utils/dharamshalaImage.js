import { backendUrl } from '../config/config';

/**
 * Stored filename/path from API (may be bare filename, full path, or absolute URL).
 */
export function getDharamshalaStoredImageName(row) {
  if (!row || typeof row !== 'object') return '';
  const v =
    row.image1 ??
    row.Image1 ??
    row.image ??
    row.dharamshala_img ??
    row.dharamshalaImage ??
    '';
  return v != null && v !== '' ? String(v).trim() : '';
}

/**
 * Public URL for an uploaded image served under backendUrl.
 */
export function resolveUploadImageUrl(filename) {
  if (filename == null || filename === '') return '';
  const s = String(filename).trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  const base = backendUrl.replace(/\/+$/, '');
  let path = s.replace(/^\/+/, '');
  // Some legacy rows store "public/uploads/..." — strip to match express.static("/uploads", ...).
  if (/^public\/uploads\//i.test(path)) {
    path = path.replace(/^public\/uploads\//i, '');
  }
  if (/^uploads\//i.test(path)) {
    return `${base}/${path}`;
  }
  // Multer/express-fileupload saves under public/uploads/<date>/file (see imageupload.js); not uploads/images/.
  return `${base}/uploads/${path}`;
}

/** API may return a bare array or { data: [...] } */
export function normalizeApiArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}
