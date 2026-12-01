/**
 * 深穹纪秘史 · 档案页共用脚本
 * 依赖：ambient-engine.js（RebootAmbientEngine / RebootTapeDeck）
 * 约定：
 *   <section class="chapter" data-ambient="wind" data-chap="Ⅰ 灰雪" id="ch1">
 *   data-ambient 决定该区块的环境音场景；data-chap 用于左侧章节导航。
 */
(function () {
  'use strict';

  /* ---------- 渐显 ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  function observeReveals(root) {
    (root || document).querySelectorAll('.reveal:not(.in)').forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      io.observe(el);
    });
  }
  observeReveals();

  /* ---------- 声音 ---------- */
  const ambient = new RebootAmbientEngine();
  const tape = new RebootTapeDeck();
  window.archiveAudio = { ambient, tape };

  const zones = Array.from(document.querySelectorAll('[data-ambient]'));
  const soundBtn = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-toggle-label');
  const tapeBtn = document.getElementById('tape-toggle');
  const tapeLabel = document.getElementById('tape-toggle-label');
  const tapeName = document.getElementById('tape-track-name');

  function activeZone() {
    const mid = window.innerHeight * 0.5;
    let hit = null;
    zones.forEach((z) => {
      const r = z.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) hit = z;
    });
    return hit;
  }

  function syncAmbient() {
    if (!ambient.enabled) return;
    const z = activeZone();
    if (z) ambient.setScene(z.dataset.ambient);
    else if (!ambient.currentScene) ambient.setScene('wind');
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const on = ambient.toggle();
      soundBtn.classList.toggle('on', on);
      soundLabel.textContent = on ? '环境音 开' : '环境音 关';
      if (on) syncAmbient();
    });
  }

  function refreshTape() {
    if (!tapeBtn) return;
    tapeBtn.classList.toggle('on', tape.playing);
    tapeLabel.textContent = tape.playing ? '配乐 开' : '配乐 关';
    const t = tape.tracks[tape.index];
    tapeName.textContent = tape.playing ? `${t.title} · ${t.note}` : '';
  }
  tape.onchange = refreshTape;
  if (tapeBtn) {
    tapeBtn.addEventListener('click', async () => {
      if (tape.playing) tape.pause(); else await tape.play();
      refreshTape();
    });
  }

  /* ---------- 章节导航 + 主题 ---------- */
  const chapters = Array.from(document.querySelectorAll('[data-chap]'));
  const nav = document.getElementById('chap-nav');
  if (nav) {
    chapters.forEach((c) => {
      const a = document.createElement('a');
      a.href = '#' + c.id;
      a.dataset.target = c.id;
      a.innerHTML = '<i></i><span>' + c.dataset.chap + '</span>';
      nav.appendChild(a);
    });
  }
  const navLinks = nav ? Array.from(nav.querySelectorAll('a')) : [];
  const cover = document.querySelector('.cover');

  function syncChapter() {
    const mid = window.innerHeight * 0.5;
    let cur = null;
    chapters.forEach((c) => {
      const r = c.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) cur = c;
    });
    navLinks.forEach((a) => a.classList.toggle('on', !!cur && a.dataset.target === cur.id));
    if (nav && cover) {
      const past = cover.getBoundingClientRect().bottom < window.innerHeight * 0.4;
      nav.classList.toggle('show', past);
    }
    // 章节可以声明主题（目前仅母神章节使用 red）：把红色限制在它自己的范围内
    const theme = cur && cur.dataset.theme ? cur.dataset.theme : '';
    document.body.dataset.theme = theme;
  }

  let pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; syncAmbient(); syncChapter(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  syncChapter();
  refreshTape();

  /* ---------- 彩蛋：我感到锈蚀的疼痛 ----------
     旧版是"长按 2 秒，全屏白光抽搐"。这里改成：把目光停在这一行上，字会一个一个褪掉，
     松开后又一个一个回来。不需要提示，也不打断阅读。 */
  (function initRust() {
    const line = document.getElementById('pain-line');
    if (!line) return;
    const text = line.textContent;
    line.textContent = '';
    const chars = Array.from(text).map((c) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      line.appendChild(s);
      return s;
    });
    // 疼痛不是均匀的：褪色顺序是随机的，每次都不一样
    function order() {
      const idx = chars.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      return idx;
    }
    let timers = [];
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function rust() {
      clearTimers();
      line.classList.add('rusting');
      chars.forEach((c) => { c.style.opacity = ''; c.style.filter = ''; });
      order().forEach((i, n) => {
        timers.push(setTimeout(() => {
          chars[i].style.opacity = '.04';
          chars[i].style.filter = 'blur(1.4px)';
          chars[i].style.transform = 'translateY(' + (Math.random() * 3 - 1.5).toFixed(1) + 'px)';
          ambient.thud(70 + Math.random() * 20, 0.018, 0.22);
        }, 380 * n));
      });
    }
    function restore() {
      clearTimers();
      line.classList.remove('rusting');
      order().forEach((i, n) => {
        timers.push(setTimeout(() => {
          chars[i].style.opacity = '';
          chars[i].style.filter = '';
          chars[i].style.transform = '';
        }, 220 * n));
      });
    }
    ['mouseenter', 'touchstart'].forEach((ev) => line.addEventListener(ev, rust, { passive: true }));
    ['mouseleave', 'touchend', 'touchcancel'].forEach((ev) => line.addEventListener(ev, restore));
  })();

  window.archive = { observeReveals, syncAmbient };
})();
