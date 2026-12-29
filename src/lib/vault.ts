import {
  SeasonPackIdSchema,
  type MovieLevers,
  type MovieTreatment,
  type SeasonPackId,
} from '@/lib/schemas';

export interface SavedPitch {
  id: string;
  savedAt: number;
  seasonPackId?: SeasonPackId;
  treatment: MovieTreatment;
  levers: MovieLevers;
  customPosterDataUrl?: string | null;
  greenlit?: boolean;
}

export class VaultQuotaError extends Error {
  constructor(message?: string) {
    super(
      message ??
        'Your browser storage is full. Delete a few older pitches from the Saved Vault, or save without a large custom poster image.'
    );
    this.name = 'VaultQuotaError';
  }
}

const DB_NAME = 'tinsel-and-tropes-vault';
const DB_VERSION = 1;
const STORE_NAME = 'pitches';

/**
 * In-memory fallback used automatically when IndexedDB is unavailable or
 * blocked (e.g., Safari Private Browsing, restricted webviews, or SSR).
 */
const memoryVault = new Map<string, SavedPitch>();
let forceMemoryFallback = false;

export function isUsingMemoryVault(): boolean {
  return forceMemoryFallback || !isIndexedDbAvailable();
}

function isIndexedDbAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return typeof window.indexedDB !== 'undefined' && window.indexedDB !== null;
  } catch {
    return false;
  }
}

function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; code?: number; message?: string };
  if (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED'
  ) {
    return true;
  }
  if (err.code === 22 || err.code === 1014) {
    return true;
  }
  if (
    typeof err.message === 'string' &&
    /quota|storage.*full|disk.*full/i.test(err.message)
  ) {
    return true;
  }
  return false;
}

function resolveValidSeasonPackId(
  ...candidates: unknown[]
): SeasonPackId {
  for (const candidate of candidates) {
    const parsed = SeasonPackIdSchema.safeParse(candidate);
    if (parsed.success) {
      return parsed.data;
    }
  }
  return 'christmas';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates and normalizes a raw IndexedDB record so corrupt or partial
 * entries are skipped safely instead of crashing vault load.
 */
function sanitizeSavedPitch(raw: unknown): SavedPitch | null {
  if (!isRecord(raw)) return null;

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id) return null;

  const treatment = raw.treatment;
  if (!isRecord(treatment)) return null;
  if (
    typeof treatment.id !== 'string' ||
    !treatment.id.trim() ||
    typeof treatment.title !== 'string' ||
    !treatment.title.trim() ||
    typeof treatment.townName !== 'string' ||
    !isRecord(treatment.acts) ||
    !Array.isArray(treatment.characters) ||
    treatment.characters.length < 2 ||
    !Array.isArray(treatment.standoutScenes) ||
    !isRecord(treatment.coldReadScript) ||
    !Array.isArray(treatment.bingoCard)
  ) {
    return null;
  }

  const levers = raw.levers;
  if (!isRecord(levers)) return null;

  const savedAt =
    typeof raw.savedAt === 'number' && Number.isFinite(raw.savedAt)
      ? raw.savedAt
      : 0;

  const seasonPackId = resolveValidSeasonPackId(
    raw.seasonPackId,
    treatment.seasonPackId,
    levers.seasonPackId
  );

  const customPosterDataUrl =
    typeof raw.customPosterDataUrl === 'string' &&
    raw.customPosterDataUrl.startsWith('data:image/')
      ? raw.customPosterDataUrl
      : null;

  const normalizedTreatment = {
    ...(treatment as unknown as MovieTreatment),
    seasonPackId,
  };

  const normalizedLevers = {
    ...(levers as unknown as MovieLevers),
    seasonPackId,
  };

  return {
    id,
    savedAt,
    seasonPackId,
    treatment: normalizedTreatment,
    levers: normalizedLevers,
    customPosterDataUrl,
    ...(raw.greenlit === true ? { greenlit: true } : {}),
  };
}

function listFromMemoryVault(): SavedPitch[] {
  return Array.from(memoryVault.values()).sort(
    (a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0)
  );
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }

    let request: IDBOpenDBRequest;
    try {
      request = window.indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      reject(
        err instanceof Error
          ? err
          : new Error('Failed to open local pitch vault.')
      );
      return;
    }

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
    request.onblocked = () =>
      reject(new Error('Local pitch vault is temporarily blocked by another tab.'));
  });
}

/**
 * Returns all saved movie pitches from IndexedDB (or the in-memory fallback),
 * sorted newest-first by `savedAt`. Corrupt entries are skipped safely.
 */
export async function listSavedPitches(): Promise<SavedPitch[]> {
  if (typeof window === 'undefined') return [];
  if (forceMemoryFallback || !isIndexedDbAvailable()) {
    return listFromMemoryVault();
  }

  let db: IDBDatabase;
  try {
    db = await openVaultDb();
  } catch {
    forceMemoryFallback = true;
    return listFromMemoryVault();
  }

  try {
    return await new Promise<SavedPitch[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const rawItems = Array.isArray(request.result) ? request.result : [];
        const validItems: SavedPitch[] = [];
        for (const raw of rawItems) {
          const clean = sanitizeSavedPitch(raw);
          if (clean) {
            validItems.push(clean);
          }
        }
        validItems.sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
        resolve(validItems);
      };
      request.onerror = () =>
        reject(request.error ?? new Error('Failed to read saved pitches.'));
    });
  } catch {
    return listFromMemoryVault();
  } finally {
    db.close();
  }
}

/**
 * Inserts or updates a SavedPitch record in IndexedDB (with in-memory fallback
 * when IndexedDB is unavailable, and actionable QuotaExceededError handling).
 */
export async function savePitchToVault(pitch: SavedPitch): Promise<void> {
  const seasonPackId = resolveValidSeasonPackId(
    pitch.seasonPackId,
    pitch.treatment?.seasonPackId,
    pitch.levers?.seasonPackId
  );

  const normalizedPitch: SavedPitch = {
    ...pitch,
    seasonPackId,
    treatment: {
      ...pitch.treatment,
      seasonPackId,
    },
    levers: {
      ...pitch.levers,
      seasonPackId,
    },
  };

  if (typeof window === 'undefined') return;
  if (forceMemoryFallback || !isIndexedDbAvailable()) {
    memoryVault.set(normalizedPitch.id, normalizedPitch);
    return;
  }

  let db: IDBDatabase;
  try {
    db = await openVaultDb();
  } catch {
    forceMemoryFallback = true;
    memoryVault.set(normalizedPitch.id, normalizedPitch);
    return;
  }

  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);

      try {
        store.put(normalizedPitch);
      } catch (err) {
        reject(err);
        return;
      }

      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to save pitch to vault.'));
      tx.onabort = () =>
        reject(tx.error ?? new Error('Vault save transaction was aborted.'));
    });
  } catch (err) {
    if (isQuotaError(err)) {
      throw new VaultQuotaError();
    }
    throw err instanceof Error
      ? err
      : new Error('Could not save this pitch to your local browser vault.');
  } finally {
    db.close();
  }
}

/**
 * Deletes a SavedPitch from IndexedDB (or the in-memory fallback) by its `id`.
 */
export async function deletePitchFromVault(id: string): Promise<void> {
  memoryVault.delete(id);

  if (typeof window === 'undefined') return;
  if (forceMemoryFallback || !isIndexedDbAvailable()) {
    return;
  }

  let db: IDBDatabase;
  try {
    db = await openVaultDb();
  } catch {
    forceMemoryFallback = true;
    return;
  }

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
