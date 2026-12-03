import { CapturedPhoto } from '../types/film';

const DB_NAME = 'kino35_darkroom';
const DB_VERSION = 1;
const STORE_NAME = 'photos';

export interface StorageReport {
  photoCount: number;
  originalCount: number;
  totalBytes: number;
  originalBytes: number;
  usageBytes: number | null;
  quotaBytes: number | null;
  level: 'ok' | 'warn' | 'critical';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllPhotos(): Promise<CapturedPhoto[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as CapturedPhoto[]) || [];
        items.sort((a, b) => b.timestamp - a.timestamp);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function savePhoto(photo: CapturedPhoto): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(photo);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllPhotos(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function estimatePhotoBytes(photos: CapturedPhoto[]): {
  totalBytes: number;
  originalBytes: number;
  originalCount: number;
} {
  let totalBytes = 0;
  let originalBytes = 0;
  let originalCount = 0;
  for (const p of photos) {
    const filmLen = p.dataUrl ? p.dataUrl.length : 0;
    const origLen = p.originalDataUrl ? p.originalDataUrl.length : 0;
    totalBytes += filmLen + origLen;
    if (origLen > 0) {
      originalBytes += origLen;
      originalCount += 1;
    }
  }
  return { totalBytes, originalBytes, originalCount };
}

export async function getStorageReport(photos: CapturedPhoto[]): Promise<StorageReport> {
  const { totalBytes, originalBytes, originalCount } = estimatePhotoBytes(photos);
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;

  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') usageBytes = est.usage;
      if (typeof est.quota === 'number') quotaBytes = est.quota;
    }
  } catch {
    // Ignore storage.estimate errors on restricted browsers
  }

  const ratio =
    quotaBytes !== null && usageBytes !== null && quotaBytes > 0 ? usageBytes / quotaBytes : 0;

  let level: 'ok' | 'warn' | 'critical' = 'ok';
  if (photos.length >= 30 || totalBytes >= 50 * 1024 * 1024 || ratio >= 0.75) {
    level = 'critical';
  } else if (photos.length >= 15 || totalBytes >= 25 * 1024 * 1024 || ratio >= 0.55) {
    level = 'warn';
  }

  return {
    photoCount: photos.length,
    originalCount,
    totalBytes,
    originalBytes,
    usageBytes,
    quotaBytes,
    level,
  };
}

export async function stripAllOriginals(): Promise<{
  strippedCount: number;
  freedBytes: number;
}> {
  const db = await openDb();
  return await new Promise((resolve, reject) => {
    let strippedCount = 0;
    let freedBytes = 0;
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as CapturedPhoto[]) || [];
      for (const item of items) {
        if (item.originalDataUrl && item.originalDataUrl.length > 0) {
          freedBytes += item.originalDataUrl.length;
          strippedCount += 1;
          store.put({ ...item, originalDataUrl: '' });
        }
      }
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => resolve({ strippedCount, freedBytes });
    tx.onerror = () => reject(tx.error);
  });
}
