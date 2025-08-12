// Offline strategy utilities
// Based on docs/offline-estrategia.md

const DRAFT_INDEX_KEY = 'inscription:drafts:index';
const SYNC_QUEUE_KEY = 'sync:queue';
const MAX_ATTEMPTS = 5;
const BASE_BACKOFF_MS = 1000; // 1s
let currentWorker = null;

export function getDraftIndex() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_INDEX_KEY)) || [];
  } catch {
    return [];
  }
}

export function setDraftIndex(index) {
  localStorage.setItem(DRAFT_INDEX_KEY, JSON.stringify(index));
}

export function saveDraft(uuid, data) {
  const key = `inscription:draft:${uuid}`;
  localStorage.setItem(key, JSON.stringify({ ...data, id: uuid, updatedAt: new Date().toISOString(), schemaVersion: '1.0.0' }));
  const idx = new Set(getDraftIndex());
  idx.add(uuid);
  setDraftIndex([...idx]);
}

export function loadDraft(uuid) {
  const key = `inscription:draft:${uuid}`;
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function removeDraft(uuid) {
  const key = `inscription:draft:${uuid}`;
  localStorage.removeItem(key);
  const idx = getDraftIndex().filter((id) => id !== uuid);
  setDraftIndex(idx);
}

export function getQueue() {
  try {
    return JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY)) || [];
  } catch {
    return [];
  }
}

export function setQueue(q) {
  localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(q));
}

export function enqueueSync(item) {
  const q = getQueue();
  // create a simple hash key for deduplication based on action+payload
  const key = JSON.stringify({ a: item.action, p: item.payload, id: item.id || null });
  const existsIdx = q.findIndex((it) => JSON.stringify({ a: it.action, p: it.payload, id: it.id || null }) === key);
  const queued = { ...item, createdAt: new Date().toISOString(), attempts: item.attempts || 0, nextAt: item.nextAt || 0 };
  if (existsIdx >= 0) {
    q[existsIdx] = queued; // replace existing similar task
  } else {
    q.push(queued);
  }
  setQueue(q);
}

export function isOnline() {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

export async function processQueue(worker) {
  if (!isOnline()) return;
  const now = Date.now();
  const q = getQueue();
  const next = [];
  for (const item of q) {
    const dueAt = item.nextAt || 0;
    if (dueAt > now) {
      next.push(item); // not yet due
      continue;
    }
    try {
      await worker(item);
      // success: do not requeue
    } catch (e) {
      const attempts = (item.attempts || 0) + 1;
      if (attempts <= MAX_ATTEMPTS) {
        const backoff = Math.min(BASE_BACKOFF_MS * Math.pow(2, attempts - 1), 30000); // cap at 30s
        next.push({ ...item, attempts, nextAt: Date.now() + backoff });
      }
    }
  }
  setQueue(next);
}

export function setupOnlineListener(worker) {
  window.addEventListener('online', () => processQueue(worker));
}

export function setWorker(worker) {
  currentWorker = worker;
}

export function triggerSync() {
  if (currentWorker) {
    return processQueue(currentWorker);
  }
}

export function getQueueLength() {
  return getQueue().length;
}
