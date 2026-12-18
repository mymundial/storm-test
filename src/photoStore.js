// Pass 6: private, browser-local prototype storage. No network requests.
const DB_NAME = 'storm-game-day-photos';
const STORE = 'posts';
export const PERMISSION_TEXT = 'I GIVE PERMISSION TO DISPLAY THIS IMAGE';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Photo storage is unavailable.'));
  });
}
async function transaction(mode, operation) {
  const db = await openDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = operation(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error || request.error);
      tx.onabort = () => reject(tx.error || new Error('Photo storage was interrupted.'));
    });
  } finally { db.close(); }
}
export async function getPosts() {
  const posts = await transaction('readonly', store => store.getAll());
  return posts.sort((a, b) => b.id - a.id);
}
export function savePost(image) {
  return transaction('readwrite', store => store.add({
    image, createdAt: new Date().toISOString(), permission: true,
    permissionText: PERMISSION_TEXT, localOnly: true,
  }));
}
export function deletePost(id) {
  return transaction('readwrite', store => store.delete(id));
}
// Decode via the browser (including normal EXIF orientation), resize and
// re-encode as JPEG so original metadata is not carried into the saved photo.
export async function preparePhoto(file) {
  if (!file || !file.size || (file.type && !file.type.startsWith('image/'))) {
    throw new Error('Please choose an image file.');
  }
  if (file.size > 30 * 1024 * 1024) throw new Error('Please choose an image smaller than 30 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try { await image.decode(); } catch { throw new Error('This image format could not be opened. Try a JPEG or PNG photo.'); }
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This device could not prepare the photo.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The photo could not be prepared.')), 'image/jpeg', .85));
  } finally { URL.revokeObjectURL(url); }
}
