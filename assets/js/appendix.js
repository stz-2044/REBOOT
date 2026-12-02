/**
 * 深穹纪秘史 · 附录交互
 * 1. 影像库灯箱（原幅检视，不加滤镜）
 * 2. 魂穹计划 · 入穹名册留档
 */
(function () {
  'use strict';

  const audio = () => (window.archiveAudio ? window.archiveAudio.ambient : null);
  const thud = (f, l, s) => { const a = audio(); if (a) a.thud(f, l, s); };

  /* ============================ 影像库灯箱 ============================ */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbMeta = document.getElementById('lightbox-meta');
  const lbClose = document.getElementById('lightbox-close');

  function openLightbox(src, title, meta) {
    if (!lightbox) return;
    lbImg.src = src;
    lbImg.alt = title || '';
    lbTitle.textContent = title || '—';
    lbMeta.textContent = meta || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    thud(120, 0.03, 0.3);
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lbImg.src = '';
  }

  document.querySelectorAll('.plate-thumb').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(el.dataset.src, el.dataset.title, el.dataset.meta);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) closeLightbox();
  });

  /* ============================ 魂穹名录 ============================ */
  const startBtn = document.getElementById('upload-start');
  const nameInput = document.getElementById('upload-name');
  const roleSelect = document.getElementById('upload-role');
  const logBox = document.getElementById('upload-log');
  const resultBox = document.getElementById('upload-result');
  const resetBtn = document.getElementById('upload-reset');
  if (!startBtn || !logBox || !resultBox) return;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function logLine(text, cls) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    logBox.appendChild(p);
    logBox.scrollTop = logBox.scrollHeight;
  }

  async function runUpload() {
    const codename = (nameInput.value || '无名氏').trim();
    const role = roleSelect ? roleSelect.value : '—';

    startBtn.disabled = true;
    logBox.innerHTML = '';
    resultBox.hidden = true;
    thud(80, 0.025, 0.3);

    const lines = [
      ['· 旧纪 2206 年冬 · 魂穹计划名录启封', 'step'],
      ['· 登载名姓：' + codename, 'step'],
      ['· 分派司职：' + role, 'step'],
      ['· 肉身移交深穹界底层殖体舱封存', 'step'],
      ['· 意识已并入晶脉巨树集群。彼时，地底灯火熄灭三分之二。', 'done']
    ];

    for (const [text, cls] of lines) {
      logLine(text, cls);
      await sleep(620);
    }

    const id = 'DD-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('res-name').textContent = codename;
    document.getElementById('res-id').textContent = id;
    document.getElementById('res-role').textContent = role;
    resultBox.hidden = false;
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    thud(60, 0.03, 0.4);
  }

  startBtn.addEventListener('click', runUpload);

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      startBtn.disabled = false;
      logBox.innerHTML = '';
      resultBox.hidden = true;
      nameInput.value = '';
      nameInput.focus();
    });
  }

  if (nameInput) {
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !startBtn.disabled) runUpload();
    });
  }
})();
