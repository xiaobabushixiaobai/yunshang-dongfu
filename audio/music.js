(() => {
  const slider = document.getElementById('musicVolume');
  const value = document.getElementById('musicValue');
  const track = new Audio();
  track.loop = true;
  track.preload = 'none';
  track.src = new URL('creek-pavilion.ogg', document.currentScript.dataset.moduleUrl || document.currentScript.src).href;
  const key = 'dongfu-music-volume-v1';
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null && /^\d{1,3}$/.test(saved)) slider.value = saved;
  } catch {}
  function setVolume() {
    track.volume = Number(slider.value) / 100;
    value.value = track.volume ? slider.value + '%' : '静音';
  }
  setVolume();
  let activated = false;
  let starting = false;
  function sync() {
    if (!activated || document.hidden || track.volume === 0) {
      track.pause();
      return;
    }
    if (!track.paused || starting) return;
    starting = true;
    track.play().catch(() => {}).finally(() => { starting = false; });
  }
  function activate(event) {
    if (!event.isTrusted) return;
    activated = true;
    if (track.paused && track.volume) sync();
  }
  window.addEventListener('click', activate, true);
  window.addEventListener('keydown', activate, true);
  slider.addEventListener('input', () => {
    setVolume();
    try { localStorage.setItem(key, slider.value); } catch {}
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => track.pause());
  window.addEventListener('pageshow', sync);
})();
