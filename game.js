// Catch the Hearts: a small mini game for Sarah, built into the page so it works anywhere
(function () {
  const TARGET = 15;       // hearts to catch to win
  const TIME_LIMIT = 30;   // seconds
  const SPAWN_MS = 600;    // a new heart every 0.6 s
  const EMOJI = ['💖', '💗', '💕', '💘', '💞'];

  let field, overlay, countEl, timeEl;
  let hearts = [];
  let caught = 0, timeLeft = TIME_LIMIT, running = false, last = 0;
  let rafId = 0, spawnTimer = 0, tickTimer = 0;

  function build() {
    const root = document.getElementById('fun-game');
    if (!root || root.dataset.ready) return;
    root.dataset.ready = '1';
    root.innerHTML = `
      <div class="fg-wrap">
        <div class="fg-hud">
          <span>❤ <b class="fg-count">0</b> / ${TARGET}</span>
          <span>⏱ <b class="fg-time">${TIME_LIMIT}</b>s</span>
        </div>
        <div class="fg-field"></div>
        <div class="fg-overlay"><div class="fg-card"></div></div>
      </div>`;
    field = root.querySelector('.fg-field');
    overlay = root.querySelector('.fg-overlay');
    countEl = root.querySelector('.fg-count');
    timeEl = root.querySelector('.fg-time');
    overlay.addEventListener('click', e => {
      if (e.target.classList.contains('fg-btn')) start();
    });
  }

  function showCard(title, text, button) {
    const card = overlay.querySelector('.fg-card');
    card.textContent = '';
    const h = document.createElement('h3');
    h.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    const b = document.createElement('button');
    b.className = 'fg-btn';
    b.textContent = button;
    card.append(h, p, b);
    overlay.classList.add('fg-show');
  }

  function hideCard() {
    overlay.classList.remove('fg-show');
  }

  function stop() {
    running = false;
    clearInterval(spawnTimer);
    clearInterval(tickTimer);
    cancelAnimationFrame(rafId);
  }

  function clearField() {
    hearts.forEach(h => h.el.remove());
    hearts = [];
  }

  function spawn() {
    const el = document.createElement('div');
    el.className = 'fg-heart';
    el.textContent = EMOJI[Math.floor(Math.random() * EMOJI.length)];
    el.style.left = (4 + Math.random() * 84) + '%';
    el.style.transform = 'translateY(-60px)';
    const h = field.clientHeight || 400;
    const item = { el, y: -60, speed: h * (0.22 + Math.random() * 0.18), dead: false };
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!running || item.dead) return;
      item.dead = true;
      el.classList.add('fg-pop');
      setTimeout(() => el.remove(), 180);
      caught += 1;
      countEl.textContent = caught;
      if (caught >= TARGET) finish(true);
    });
    field.appendChild(el);
    hearts.push(item);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const bottom = field.clientHeight;
    hearts.forEach(item => {
      if (item.dead) return;
      item.y += item.speed * dt;
      item.el.style.transform = `translateY(${item.y}px)`;
      if (item.y > bottom) { // missed: it fell past the bottom
        item.dead = true;
        item.el.remove();
      }
    });
    hearts = hearts.filter(item => !item.dead);
    rafId = requestAnimationFrame(frame);
  }

  function tick() {
    timeLeft -= 1;
    timeEl.textContent = Math.max(timeLeft, 0);
    if (timeLeft <= 0) finish(false);
  }

  function finish(won) {
    stop();
    if (won) {
      showCard('You did it! 💖', `Sarah, you caught ${caught} hearts. You make every day feel like a win. Happy birthday, my love.`, 'Play again');
    } else {
      showCard('So close! 💗', `Sarah, you caught ${caught} hearts. Give it one more try!`, 'Try again');
    }
  }

  function start() {
    stop();
    clearField();
    hideCard();
    caught = 0;
    timeLeft = TIME_LIMIT;
    countEl.textContent = '0';
    timeEl.textContent = TIME_LIMIT;
    running = true;
    last = performance.now();
    spawnTimer = setInterval(spawn, SPAWN_MS);
    tickTimer = setInterval(tick, 1000);
    rafId = requestAnimationFrame(frame);
  }

  window.FunGame = {
    open() {
      build();
      stop();
      clearField();
      showCard('Catch the Hearts 💖', `Sarah, tap the falling hearts before they reach the bottom. Catch ${TARGET} in ${TIME_LIMIT} seconds!`, 'Start');
    },
    close() {
      stop();
      clearField();
    }
  };

  document.addEventListener('DOMContentLoaded', build);
})();
