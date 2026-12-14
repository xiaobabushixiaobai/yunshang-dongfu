/* The manifest itself is the worker entry, so an asset revision updates the worker. */
'use strict';
const root = self.registration.scope;
const cacheName = 'dongfu-2d-assets-v1:' + new URL(root).pathname;
const assetRows = new Map(DongfuAssets.assets.map(row => [new URL(row[0],root).pathname,row]));
function revisionKey(row) {
  const url = new URL(row[0], root);
  url.searchParams.set('__revision',row[2]);
  return url.href;
}
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  if (event.data === 'dongfu-version') event.ports[0]?.postMessage(DongfuAssets.version);
  if (event.data === 'dongfu-clean') event.waitUntil((async () => {
    if ((await self.clients.matchAll()).length > 1) return;
    const cache = await caches.open(cacheName);
    const wanted = new Set(DongfuAssets.assets.map(revisionKey));
    for (const key of await cache.keys()) if (!wanted.has(key.url)) await cache.delete(key);
  })());
});
async function audioRange(response, range) {
  const blob = await response.blob(), match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match) return new Response(blob, {headers:response.headers});
  const start = match[1] ? Number(match[1]) : Math.max(0,blob.size-Number(match[2]));
  const end = match[1] && match[2] ? Math.min(blob.size-1,Number(match[2])) : blob.size-1;
  if (start > end || start >= blob.size) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{
    'Content-Type':blob.type || 'audio/ogg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+blob.size
  }});
}
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.searchParams.has('__prepare')) return;
  const documentPath = new URL('index.html',root).pathname, basePath = new URL(root).pathname;
  const navigation = request.mode === 'navigate';
  const manifestRequest = url.pathname === new URL('asset-index.js',root).pathname;
  const row = assetRows.get(navigation && url.pathname === basePath ? documentPath : url.pathname);
  if (!row && !manifestRequest) return;
  event.respondWith((async () => {
    if (navigation || manifestRequest || row?.[0] === 'asset-loader.js') {
      try {
        const fresh = await fetch(request,{cache:'no-cache'});
        if (fresh.ok || fresh.status < 500) return fresh;
      } catch (_) { /* A completed release can start offline. */ }
      if (manifestRequest) return new Response('self.DongfuAssets='+JSON.stringify(DongfuAssets)+';',{
        headers:{'Content-Type':'application/javascript;charset=utf-8'}
      });
    }
    const cache = await caches.open(cacheName);
    const key = revisionKey(row);
    const cached = await cache.match(key);
    if (!cached) {
      if (!row[0].endsWith('.webp')) return fetch(request);
      // When the player enters early, the current scene takes priority over prefetch.
      const source = new URL(row[0],root);
      source.searchParams.set('__prepare',row[2]);
      const image = await fetch(source);
      if (image.status === 200 && image.headers.get('content-type')?.startsWith('image/')) {
        await cache.put(key,image.clone()).catch(()=>{ /* Keep playing if storage is full. */ });
      }
      return image;
    }
    // Static hosts may redirect /index.html to /. A navigation cannot replay a redirected response.
    if (navigation && cached.redirected) {
      const headers = new Headers(cached.headers);
      headers.delete('content-encoding');headers.delete('content-length');
      return new Response(cached.body,{status:cached.status,headers});
    }
    const range = request.headers.get('range');
    return range && row[0].endsWith('.ogg') ? audioRange(cached,range) : cached;
  })());
});
