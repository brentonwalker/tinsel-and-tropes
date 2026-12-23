import type { MovieLevers, MovieTreatment } from '@/lib/schemas';

export interface SavedPitch {
  id: string;
  savedAt: number;
  treatment: MovieTreatment;
  levers: MovieLevers;
  customPosterDataUrl?: string | null;
  greenlit?: boolean;
}

const DB_NAME = 'tinsel-and-tropes-vault';
const DB_VERSION = 1;
const STORE_NAME = 'pitches';

function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('savedAt', 'savedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open local pitch vault.'));
  });
}

/**
 * Returns all saved movie pitches from IndexedDB, sorted newest-first by `savedAt`.
 * Safely returns an empty array during SSR or when IndexedDB is unavailable.
 */
export async function listSavedPitches(): Promise<SavedPitch[]> {
  if (!isIndexedDbAvailable()) return [];

  const db = await openVaultDb();
  try {
    return await new Promise<SavedPitch[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = (request.result as SavedPitch[] | undefined) ?? [];
        items.sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
        resolve(items);
      };
      request.onerror = () =>
        reject(request.error ?? new Error('Failed to read saved pitches.'));
    });
  } finally {
    db.close();
  }
}

/**
 * Inserts or updates a SavedPitch record in IndexedDB.
 */
export async function savePitchToVault(pitch: SavedPitch): Promise<void> {
  if (!isIndexedDbAvailable()) return;

  const db = await openVaultDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(pitch);

      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to save pitch to vault.'));
      tx.onabort = () =>
        reject(tx.error ?? new Error('Vault save transaction was aborted.'));
    });
  } finally {
    db.close();
  }
}

/**
 * Deletes a SavedPitch from IndexedDB by its `id`.
 */
export async function deletePitchFromVault(id: string): Promise<void> {
  if (!isIndexedDbAvailable()) return;

  const db = await openVaultDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);

      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to delete pitch from vault.'));
      tx.onabort = () =>
        reject(tx.error ?? new Error('Vault delete transaction was aborted.'));
    });
  } finally {
    db.close();
  }
}

interface LoadedImageSource {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function loadImageSource(file: File | Blob): Promise<LoadedImageSource> {
  if (typeof window === 'undefined') {
    throw new Error('Image compression requires a browser environment.');
  }

  // Prefer createImageBitmap when available (fast & off-main-thread decode)
  if (typeof window.createImageBitmap === 'function') {
    try {
      const bitmap = await window.createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to HTMLImageElement fallback (e.g., SVG or older Safari)
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode image file.'));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      URL.revokeObjectURL(objectUrl);
      throw new Error('Image has invalid dimensions.');
    }

    return {
      source: img,
      width,
      height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Compresses an uploaded poster File or Blob into a compact WebP data URL
 * (falling back to JPEG if WebP encoding isn't supported) sized up to `maxWidth`
 * so custom Gemini/Nano Banana artwork stays lightweight (~150-250 KB) in IndexedDB.
 */
export async function compressImageFile(
  file: File | Blob,
  maxWidth = 840
): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('compressImageFile can only be called in the browser.');
  }

  const loaded = await loadImageSource(file);

  try {
    const scale = loaded.width > maxWidth ? maxWidth / loaded.width : 1;
    const targetWidth = Math.max(1, Math.round(loaded.width * scale));
    const targetHeight = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context for compression.');
    }

    // Fill deep pine base behind any transparent edges before JPEG/WebP encode
    ctx.fillStyle = '#18392B';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loaded.source, 0, 0, targetWidth, targetHeight);

    const webpDataUrl = canvas.toDataURL('image/webp', 0.82);
    if (webpDataUrl.startsWith('data:image/webp')) {
      return webpDataUrl;
    }

    // Graceful fallback for browsers without canvas WebP encoding
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    loaded.cleanup();
  }
}
