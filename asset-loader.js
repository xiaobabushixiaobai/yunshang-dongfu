/* Prepare the complete 2D release before starting its simulation. */
window.DongfuReady = (async () => {
  const panel = document.getElementById('assetPreparation');
  const progress = panel.querySelector('progress'), label = panel.querySelector('output');
  const note = panel.querySelector('p'), retry = panel.querySelector('button');
  const early = document.getElementById('enterEarly'), background = document.getElementById('assetBackground');
  const backgroundNote = background.querySelector('span'), resume = background.querySelector('button');
  let enter, streaming = false;
  const entered = new Promise(resolve => {enter = resolve;});
  early.onclick = () => {
    if (early.hidden || !persistent || streaming) return;
    streaming = true;
    early.hidden = true;
    background.hidden = false;
    backgroundNote.textContent = '正在后台准备其余资源';
    enter();
  };
  const base = new URL('.',document.baseURI);
  const localFile = base.protocol === 'file:';
  const cacheName = 'dongfu-2d-assets-v1:' + base.pathname;
  const temporaryMedia = new Map();
  const siblingBase=new URL("watercolor/",base);
  let persistent = false;
  function display(done,total,bytes,size) {
    progress.max = Math.max(1,size);
    progress.value = bytes;
    const percent = done === total ? 100 : Math.min(99, Math.floor(bytes * 100 / progress.max));
    if (streaming) {
      backgroundNote.textContent = '后台加载 ' + percent + '% · ' + done + ' / ' + total + ' 项';
    } else {
      label.textContent = percent + '%　' + (bytes / 1000000).toFixed(1) + ' / ' +
        (size / 1000000).toFixed(1) + ' MB　' + done + ' / ' + total;
    }
  }
  async function retryable(action, downloading = false) {
    for (;;) {
      try { return await action(); }
      catch (error) {
        const behind = downloading && streaming;
        if (!behind) early.hidden = true;
        const button = behind ? resume : retry;
        (behind ? backgroundNote : note).textContent = '资源准备中断：' + error.message;
        button.hidden = false;
        await new Promise(resolve => button.onclick = resolve);
        button.hidden = true;
        button.onclick = null;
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
  // The normal path still prepares everything. Early entry needs a controlling worker,
  // all executable files, the opening illustrations, actors and map previews.
  function priority(name) {
    if (name.startsWith('pixel/autumn/')) return 0;
    if (/\.(js|css|ogg)$/.test(name) || name === 'index.html' ||
        /^pixel\/(edition178\/(prologue\/|title-|elder-sword|sequences\/)|sect\/tianlan\/|regions\/terrain-|ui\/|edition176\/front)/.test(name)) return 0;
    if (/^pixel\/regions\/(tiles\/(sect-island|courtyard-v6)\/|estate-buildings\/\w+-0\.webp)/.test(name)) return 1;
    return 2;
  }
  const ordered = [...assets].sort(([a],[b]) => priority(a)-priority(b));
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
      try { cache = await caches.open(cacheName); } catch (error) {
        if (streaming) throw error;
        persistent = false;
      }
    }
    let peer;
    if(cache)try{
      const key='dongfu-2d-assets-v1:'+siblingBase.pathname;
      if(await caches.has(key))peer=await caches.open(key);
    }catch{}
    const known = new Set(cache ? (await cache.keys()).map(request => request.url) : []);
    let next = 0, done = 0, bytes = 0, failure, lastDisplay = -Infinity;
    const waiting = [];
    for (const row of ordered) {
      const url = new URL(row[0],base), key = new URL(url);
      key.searchParams.set('__revision',row[2]);
      if (known.has(key.href) || temporaryMedia.has(url.href)) {
        done++; bytes+=row[1];
      } else waiting.push(row);
    }
    const firstBatch = waiting.filter(([name]) => priority(name) === 0).length;
    const partial = new Map(), retrying = new Map();
    function updateProgress(force = false) {
      const now = performance.now();
      if (!force && now - lastDisplay < 100) return;
      lastDisplay = now;
      let loaded = bytes;
      for (const amount of partial.values()) loaded += amount;
      display(done,assets.length,loaded,size);
      if (!streaming) note.textContent = retrying.values().next().value ||
        (next < firstBatch ? '正在准备序章与人物' : '正在准备洞府与山河图景');
    }
    updateProgress(true);
    async function downloadAsset(url,name,expected) {
      const idleMs = 20000;
      for (let attempt = 1; attempt <= 3; attempt++) {
        const abort = new AbortController();
        let timer;
        // fetch 在收到响应头时就会完成。文件传输期间，每收到一块数据就重新计时。
        function watch() {
          clearTimeout(timer);
          timer = setTimeout(() => abort.abort(), idleMs);
        }
        try {
          watch();
          const response = await fetch(url,{cache:attempt === 1 ? 'default' : 'reload',signal:abort.signal,
            priority:streaming ? 'low' : 'auto'});
          const type = response.headers.get('content-type') || '';
          if (!response.ok || !response.body || (type.includes('text/html') && !name.endsWith('.html'))) {
            abort.abort();
            throw new Error('HTTP ' + response.status);
          }
          const reader = response.body.getReader(), chunks = [];
          let count = 0;
          for (;;) {
            const part = await reader.read();
            if (part.done) break;
            watch();
            chunks.push(part.value);
            count += part.value.byteLength;
            partial.set(name,Math.min(count,expected));
            updateProgress();
          }
          if (!count && expected) throw new Error('空文件');
          return new Blob(chunks,{type});
        } catch (error) {
          partial.delete(name);
          if (attempt === 3) {
            const reason = error.name === 'AbortError' ? '20 秒未收到数据' : error.message;
            throw new Error(name + '（' + reason + '）');
          }
          retrying.set(name,'正在重试 ' + name.split('/').pop() + '（' + (attempt + 1) + '/3）');
          updateProgress(true);
        } finally {
          clearTimeout(timer);
        }
        await new Promise(resolve => setTimeout(resolve,350 * attempt));
      }
    }
    async function take(row) {
      const [name,,revision] = row;
      const url = new URL(name,base), key = new URL(url);
      key.searchParams.set('__revision',revision);
      // The active scene may already have pulled a later image through the worker.
      if (streaming && cache && await cache.match(key)) return;
      if (localFile) return readLocalMedia(url);
      const download = new URL(url);
      download.searchParams.set('__prepare',revision);
      let blob;
      if(peer)try{
        const other=new URL(name,siblingBase);
        other.searchParams.set('__revision',revision);
        const stored=await peer.match(other);
        if(stored?.ok)blob=await stored.blob();
      }catch{}
      if(!blob||blob.size!==row[1])blob=await downloadAsset(download,name,row[1]);
      if (cache) {
        try { await cache.put(key,new Response(blob)); return; }
        catch (error) {
          if (error.name !== 'QuotaExceededError' && error.name !== 'SecurityError') throw error;
          if (streaming) throw new Error('请释放浏览器存储空间后重试');
          persistent = false;
          throw new Error('浏览器存储空间不足。重试后将使用本次会话缓存');
        }
      }
      if (/\.(webp|ogg|css|js)$/.test(name)) temporaryMedia.set(url.href,URL.createObjectURL(blob));
    }
    async function consume(limit,lane) {
      while (!failure && next<limit && (!streaming || lane<2)) {
        const row = waiting[next++];
        try { await take(row); }
        catch (error) { failure ||= error; return; }
        partial.delete(row[0]);
        const recovered = retrying.delete(row[0]);
        done++; bytes+=row[1]; updateProgress(recovered || done === assets.length);
      }
    }
    const batch = limit => Promise.all(Array.from({length:6},(_,lane)=>consume(limit,lane)));
    await batch(firstBatch);
    if (failure) throw failure;
    updateProgress(true);
    if (cache && persistent && !streaming && next < waiting.length) early.hidden = false;
    await batch(waiting.length);
    early.hidden = true;
    if (failure) throw failure;
    // Keep the current release and leave older tabs' resources available while they are open.
    if (cache) navigator.serviceWorker.controller?.postMessage('dongfu-clean');
  }
  const complete = retryable(prepare,true).then(() => {background.hidden = true;});
  await Promise.race([complete,entered]);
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
