// =============================================================================
// Gramin Udyam Sahayak – Service Worker (Offline-First PWA with IndexedDB Queue)
// Strategy: Network-first for API, Cache-first for static assets,
//           IndexedDB queue + Background Sync for offline loan submissions
// =============================================================================

const CACHE_NAME = 'gus-cache-v2';
const API_CACHE_NAME = 'gus-api-cache-v2';
const IDB_NAME = 'gus-offline-db';
const IDB_STORE = 'pending_applications';
const STATIC_ASSETS = ['/', '/index.html', '/manifest.json', '/assets/icon.svg'];

// ── IndexedDB Helpers ────────────────────────────────────────────────────────
function openOfflineDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'localId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function queueApplication(record) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

async function getAllPendingApplications() {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function removePendingApplication(localId) {
  const db = await openOfflineDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(localId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

// ── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name !== CACHE_NAME && name !== API_CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

// ── Fetch ────────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') {
    if (request.method === 'POST' && url.pathname === '/api/submit-application') {
      event.respondWith(
        fetch(request.clone()).catch(async () => {
          const body = await request.clone().json();
          const localId = `OFFLINE-${Date.now().toString(36).toUpperCase()}`;
          try {
            await queueApplication({ localId, payload: body, queuedAt: new Date().toISOString() });
            if (self.registration.sync) {
              self.registration.sync.register('sync-applications').catch(() => {});
            }
          } catch (err) {
            return new Response(
              JSON.stringify({
                success: false,
                error: 'Offline queue storage failed. Please reconnect and resubmit.',
              }),
              { status: 503, headers: { 'Content-Type': 'application/json' } }
            );
          }

          return new Response(
            JSON.stringify({
              success: true,
              message: 'Application saved safely offline in your device queue. It will auto-submit when online.',
              data: {
                applicationId: localId,
                applicantName: body.applicant_name,
                schemeType: body.scheme_type,
                status: 'QUEUED_OFFLINE',
                createdAt: new Date().toISOString(),
                source: 'Offline IndexedDB Queue',
              },
            }),
            { status: 202, headers: { 'Content-Type': 'application/json' } }
          );
        })
      );
    }
    return;
  }

  // Network-first for API GET requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(API_CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (url.pathname === '/api/health') {
            return new Response(
              JSON.stringify({ success: true, message: 'Offline mode.', offline: true }),
              { headers: { 'Content-Type': 'application/json' } }
            );
          }
          return new Response(
            JSON.stringify({ success: false, error: 'Offline and no cached response available.' }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          );
        })
    );
    return;
  }

  // Cache-first for static assets
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (
          response.ok &&
          (url.pathname.endsWith('.js') ||
            url.pathname.endsWith('.css') ||
            url.pathname.endsWith('.html') ||
            url.pathname.endsWith('.svg'))
        ) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});

// ── Background Sync Replay ───────────────────────────────────────────────────
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-applications') {
    event.waitUntil(syncPendingApplications());
  }
});

async function syncPendingApplications() {
  const pending = await getAllPendingApplications();
  for (const item of pending) {
    try {
      const res = await fetch('/api/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) {
        await removePendingApplication(item.localId);
        const clients = await self.clients.matchAll();
        clients.forEach((client) =>
          client.postMessage({ type: 'OFFLINE_APP_SYNCED', localId: item.localId })
        );
      }
    } catch {
      // Remain queued until next sync attempt
    }
  }
}
