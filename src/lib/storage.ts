import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

export interface StorageConfig {
  driver: 'local';
  baseDir: string;
  maxBytes: number;
  publicPrefix: string;
}

export function getStorageConfig(): StorageConfig {
  const configuredDir = process.env.STORAGE_DIR || './uploads';
  const baseDir = path.resolve(process.cwd(), configuredDir);
  const maxMb = Math.min(Math.max(Number(process.env.MAX_UPLOAD_MB) || 5, 1), 15);
  return {
    driver: 'local',
    baseDir,
    maxBytes: maxMb * 1024 * 1024,
    publicPrefix: '/uploads',
  };
}

export function detectImageMimeType(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

function extensionForMime(mime: 'image/jpeg' | 'image/png' | 'image/webp'): string {
  switch (mime) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
  }
}

export async function saveUploadedImage(buffer: Buffer): Promise<{ url: string; filename: string; mimeType: string; sizeBytes: number }> {
  const config = getStorageConfig();
  if (buffer.length === 0 || buffer.length > config.maxBytes) {
    throw new Error(`Image size must be between 1 byte and ${Math.round(config.maxBytes / (1024 * 1024))}MB.`);
  }

  const detectedMime = detectImageMimeType(buffer);
  if (!detectedMime) {
    throw new Error('Unsupported or invalid image file. Allowed formats: JPEG, PNG, WebP.');
  }

  await fs.mkdir(config.baseDir, { recursive: true });
  const ext = extensionForMime(detectedMime);
  const filename = `jem-${crypto.randomUUID()}${ext}`;
  const destination = path.resolve(config.baseDir, filename);

  if (!destination.startsWith(config.baseDir + path.sep)) {
    throw new Error('Invalid storage path.');
  }

  await fs.writeFile(destination, buffer);

  return {
    url: `${config.publicPrefix}/${filename}`,
    filename,
    mimeType: detectedMime,
    sizeBytes: buffer.length,
  };
}

export function resolveSafeUploadPath(filename: string): string | null {
  const config = getStorageConfig();
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return null;
  }
  const resolved = path.resolve(config.baseDir, filename);
  if (!resolved.startsWith(config.baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

export async function deleteUploadedImageIfManaged(url: string): Promise<void> {
  const config = getStorageConfig();
  if (!url.startsWith(`${config.publicPrefix}/`)) {
    return;
  }
  const filename = url.slice(config.publicPrefix.length + 1);
  const resolved = resolveSafeUploadPath(filename);
  if (!resolved) return;
  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore missing files on cleanup
  }
}
