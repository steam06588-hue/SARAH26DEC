// Background birthday song: starts on load, or on the first tap if the browser blocks autoplay
document.addEventListener('DOMContentLoaded', () => {
  const audio = new Audio('birthday-song.mp3');
  audio.loop = true;
  audio.preload = 'auto';

  const btn = document.getElementById('music-toggle');
  const label = btn.querySelector('.music-text');
  const read = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { sessionStorage.setItem(k, v); } catch {} };

  const sync = () => {
    btn.classList.toggle('playing', !audio.paused);
    if (label) label.textContent = audio.paused ? 'Play Music' : 'Pause Music';
  };
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);

  // Continue from the same spot when moving between the two pages
  const time = Number(read('songTime'));
  if (time) audio.addEventListener('loadedmetadata', () => { audio.currentTime = time; }, { once: true });
  window.addEventListener('pagehide', () => { if (audio.currentTime) save('songTime', audio.currentTime); });

  const events = ['click', 'touchend', 'keydown'];
  const stopWaiting = () => events.forEach(e => document.removeEventListener(e, start, true));
  function start(e) {
    if (e && btn.contains(e.target)) return; // the button handles itself
    audio.play().then(stopWaiting).catch(() => {});
  }

  btn.addEventListener('click', () => {
    stopWaiting();
    if (audio.paused) { save('songOff', ''); audio.play().catch(() => {}); }
    else { save('songOff', '1'); audio.pause(); }
  });

  if (!read('songOff')) {
    events.forEach(e => document.addEventListener(e, start, true));
    start();
  }
});
