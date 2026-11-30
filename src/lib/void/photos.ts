/** Browser only. Photos live in IndexedDB on this device and are never uploaded. */
import { uid } from "./storage";

export type PhotoRecord = { id: string; name: string; blob: Blob; thumb: Blob; addedAt: number };

export const MAX_PHOTOS = 300;
const DB_NAME = "void-photos";
const STORE = "photos";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function listPhotos(): Promise<PhotoRecord[]> {
  const all = await run<PhotoRecord[]>("readonly", (s) => s.getAll() as IDBRequest<PhotoRecord[]>);
  return all.sort((a, b) => a.addedAt - b.addedAt);
}

export const removePhoto = (id: string) => run("readwrite", (s) => s.delete(id));
export const clearPhotos = () => run("readwrite", (s) => s.clear());

async function resize(file: Blob, max: number, quality: number): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bmp.width * scale));
  canvas.height = Math.max(1, Math.round(bmp.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Encode failed"))), "image/jpeg", quality),
  );
}

/** Imports image files (shrunk to 2560px JPEG). Skips non-images and anything past the cap. */
export async function addPhotos(
  files: File[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ added: number; skipped: number }> {
  const images = files.filter((f) => f.type.startsWith("image/"));
  const existing = (await listPhotos()).length;
  const room = Math.max(0, MAX_PHOTOS - existing);
  const batch = images.slice(0, room);
  let added = 0;
  for (const [i, f] of batch.entries()) {
    try {
      const [blob, thumb] = await Promise.all([resize(f, 2560, 0.85), resize(f, 240, 0.7)]);
      const rec: PhotoRecord = { id: uid(), name: f.name, blob, thumb, addedAt: Date.now() + i };
      await run("readwrite", (s) => s.put(rec));
      added++;
    } catch {
      /* unreadable image (e.g. HEIC) */
    }
    onProgress?.(i + 1, batch.length);
  }
  return { added, skipped: files.length - added };
}
