/* Prepare the complete 2D release before starting its simulation. */
window.DongfuReady = (async () => {
  const panel = document.getElementById('assetPreparation');
  const progress = panel.querySelector('progress'), label = panel.querySelector('output');
  const note = panel.querySelector('p'), retry = panel.querySelector('button');
  const base = new URL('.',document.baseURI);
  const localFile = base.protocol === 'file:';
  const cacheName = 'dongfu-2d-assets-v1:' + base.pathname;
  const temporaryMedia = new Map();
  let persistent = false;
  function display(done,total,bytes,size) {
    progress.value = done;
    progress.max = total;
    label.textContent = Math.floor(bytes * 100 / Math.max(1,size)) + '%　' + done + ' / ' + total;
  }
  async function retryable(action) {
    for (;;) {
      try { return await action(); }
      catch (error) {
        note.textContent = '资源准备中断：' + error.message;
        retry.hidden = false;
        await new Promise(resolve => retry.onclick = resolve);
        retry.hidden = true;
      }
    }
  }
  function loadScript(src, preparedURL=src) {
    return new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = preparedURL;
      script.dataset.moduleUrl = new URL(src,base).href;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error(src)); };
      document.head.append(script);
    });
  }
  await retryable(() => loadScript(new URL('asset-index.js',base).href));
  const {assets,version} = window.DongfuAssets;
  async function connectWorker() {
    if (!navigator.serviceWorker || !window.caches || localFile) return false;
    try {
      const registration = await navigator.serviceWorker.register(new URL('asset-index.js',base),{updateViaCache:'none'});
      const matches = async worker => {
        if (!worker || new URL(worker.scriptURL).pathname !== new URL('asset-index.js',base).pathname) return false;
        const port = new MessageChannel();
        return new Promise(resolve => {
          const finish = value => {clearTimeout(timer);port.port1.close();resolve(value);};
          const timer = setTimeout(() => finish(false),1200);
          port.port1.onmessage = event => finish(event.data === version);
          worker.postMessage('dongfu-version',[port.port2]);
        });
      };
      if (await matches(navigator.serviceWorker.controller)) return true;
      await registration.update().catch(() => {});
      const deadline = Date.now()+6000;
      do {
        if (await matches(navigator.serviceWorker.controller)) return true;
        await new Promise(resolve => setTimeout(resolve,100));
      } while (Date.now()<deadline);
    } catch (_) { /* Private browsing and insecure LAN URLs can use the page cache. */ }
    return false;
  }
  let workerTimeout;
  try {
    persistent = await Promise.race([connectWorker(),new Promise(resolve => {
      workerTimeout = setTimeout(() => resolve(false),9000);
    })]);
  } finally {clearTimeout(workerTimeout);}
  const size = assets.reduce((total,row) => total+row[1],0);
  function readLocalMedia(url) {
    if (!url.pathname.endsWith('.webp') && !url.pathname.endsWith('.ogg')) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const audio = url.pathname.endsWith('.ogg'), media = audio ? new Audio() : new Image();
      media[audio?'onloadeddata':'onload'] = resolve;
      media.onerror = () => reject(new Error(decodeURI(url.pathname.split('/').pop())));
      if (audio) media.preload = 'auto';
      media.src = url.href;
    });
  }
  async function prepare() {
    let cache;
    if (persistent) {
      try { cache = await caches.open(cacheName); } catch (_) { persistent = false; }
    }
    const known = new Set(cache ? (await cache.keys()).map(request => request.url) : []);
    let next = 0, done = 0, bytes = 0, failure;
    display(0,assets.length,0,size);
    note.textContent = '正在准备地图、人物、法术与配乐';
    async function take(row) {
      const [name,,revision] = row;
      const url = new URL(name,base), key = new URL(url);
      key.searchParams.set('__revision',revision);
      if (known.has(key.href) || temporaryMedia.has(url.href)) return;
      if (localFile) return readLocalMedia(url);
      const download = new URL(url);
      download.searchParams.set('__prepare',revision);
      let response;
      for (let attempt=0; attempt<3; attempt++) {
        const abort = new AbortController(),timer=setTimeout(()=>abort.abort(),45000);
        try { response = await fetch(download,{cache:'default',signal:abort.signal}); }
        catch (error) { if (attempt===2) throw new Error(name+'（网络连接失败）'); }
        finally {clearTimeout(timer);}
        if (response && response.status<500 && response.status!==429) break;
        if (attempt<2) await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
      }
      const type = response.headers.get('content-type') || '';
      if (!response.ok || (type.includes('text/html') && !name.endsWith('.html'))) throw new Error(name+'（'+response.status+'）');
      if (cache) {
        try { await cache.put(key,response); return; }
        catch (error) {
          if (error.name !== 'QuotaExceededError' && error.name !== 'SecurityError') throw error;
          persistent = false;
          throw new Error('浏览器存储空间不足。重试后将使用本次会话缓存');
        }
      }
      const blob = await response.blob();
      if (/\.(webp|ogg|css|js)$/.test(name)) temporaryMedia.set(url.href,URL.createObjectURL(blob));
    }
    async function consume() {
      while (!failure && next<assets.length) {
        const row = assets[next++];
        try { await take(row); }
        catch (error) { failure ||= error; return; }
        done++; bytes+=row[1]; display(done,assets.length,bytes,size);
      }
    }
    await Promise.all(Array.from({length:6},consume));
    if (failure) throw failure;
    // Keep the current release and leave older tabs' resources available while they are open.
    if (cache) navigator.serviceWorker.controller?.postMessage('dongfu-clean');
  }
  await retryable(prepare);
  // Same-session media also works on LAN HTTP and hosts that disallow service workers.
  window.dongfuAssetURL = (value, origin=document.baseURI) => {
    if (!temporaryMedia.size || !value) return value;
    const url = new URL(value,origin);
    url.search = ''; url.hash = '';
    return temporaryMedia.get(url.href) || value;
  };
  if (temporaryMedia.size) {
    for (const prototype of [HTMLImageElement.prototype,HTMLMediaElement.prototype]) {
      const descriptor = Object.getOwnPropertyDescriptor(prototype,'src');
      if (descriptor?.set) Object.defineProperty(prototype,'src',{...descriptor,set(value){descriptor.set.call(this,window.dongfuAssetURL(value));}});
    }
  }
  note.textContent = '正在打开洞府';
  const styles = Array.from(document.querySelectorAll('link[rel="dongfu-style"]'));
  await retryable(() => Promise.all(styles.map(async link => {
    if (link.dataset.loaded) return;
    if (temporaryMedia.has(new URL(link.href.split('?')[0]).href)) {
      const style = document.createElement('style');
      const css = await (await fetch(window.dongfuAssetURL(link.href))).text();
      style.textContent = css.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g,(_,q,src) =>
        'url("'+window.dongfuAssetURL(src,link.href)+'")');
      link.after(style);
    } else {
      await new Promise((resolve,reject) => {
        link.onload = resolve;
        link.onerror = () => {link.rel='dongfu-style';reject(new Error(link.href));};
        link.rel = 'stylesheet';
      });
    }
    link.dataset.loaded = '1';
  })));
  // Several modules resolve artwork relative to document.currentScript and depend on earlier modules.
  for (const placeholder of document.querySelectorAll('script[data-game-src]')) {
    const src = placeholder.dataset.gameSrc;
    await retryable(() => loadScript(src,window.dongfuAssetURL(src)));
  }
  panel.remove();
  document.documentElement.removeAttribute('data-preparing');
})();
