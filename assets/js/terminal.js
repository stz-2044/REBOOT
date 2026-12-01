/**
 * 深穹纪秘史 · 未编目终端
 *
 * 旧版是一个"黑客终端"：青色高亮、emoji、警报音、红色边框、绿色数字雨。
 * 这里换成档案馆里的一个未编目入口：同一套字体和色板，语气是机器的残留。
 * 指令与隐藏档案全部沿用原彩蛋手册，只改呈现。
 *
 * 呼出：反引号 ` / ~ / F2；或页脚的“未编目的入口”。
 */
(function () {
  'use strict';
  const term = document.getElementById('term');
  const out = document.getElementById('term-out');
  const input = document.getElementById('term-in');
  const closeBtn = document.getElementById('term-close');
  const hint = document.getElementById('term-hint');
  if (!term || !out || !input) return;

  const audio = () => (window.archiveAudio ? window.archiveAudio.ambient : null);
  const thud = (f, l, s) => { const a = audio(); if (a) a.thud(f, l, s); };

  let open = false;
  let history = [];
  let hi = -1;
  let booted = false;
  let busy = false;

  /* ---------- 输出 ---------- */
  function line(text, cls) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
    return p;
  }
  function html(h) {
    const d = document.createElement('div');
    d.innerHTML = h;
    out.appendChild(d.firstElementChild);
    out.scrollTop = out.scrollHeight;
  }
  const gap = () => line('', 'gap');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // 机器一行一行地出，不是一次倒出来
  async function say(lines, step) {
    busy = true;
    for (const l of lines) {
      if (typeof l === 'string') line(l); else line(l[0], l[1]);
      await sleep(step || 260);
    }
    busy = false;
  }

  /* ---------- 开关 ---------- */
  function openTerm() {
    if (open) return;
    open = true;
    term.classList.add('open');
    term.setAttribute('aria-hidden', 'false');
    thud(78, 0.04, 0.35);
    setTimeout(() => input.focus(), 120);
    if (!booted) {
      booted = true;
      say([
        ['DD-Ω-0734 · 未编目终端', 'dim'],
        ['此入口不在任何目录里。', 'dim'],
        ['输入 help 查看可识别的指令。', 'faint']
      ], 380);
    }
  }
  function closeTerm() {
    if (!open) return;
    open = false;
    term.classList.remove('open');
    term.setAttribute('aria-hidden', 'true');
    input.blur();
  }

  window.addEventListener('keydown', (e) => {
    const typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement !== input;
    if (!typing && (e.key === '`' || e.key === '~' || e.key === 'F2')) {
      e.preventDefault();
      open ? closeTerm() : openTerm();
    } else if (e.key === 'Escape' && open) {
      closeTerm();
    }
  });
  if (closeBtn) closeBtn.addEventListener('click', closeTerm);
  if (hint) hint.addEventListener('click', openTerm);
  term.addEventListener('click', (e) => { if (e.target === term) closeTerm(); });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const v = input.value.trim();
      if (!v || busy) return;
      history.push(v); hi = history.length; input.value = '';
      run(v);
    } else if (e.key === 'ArrowUp') {
      if (hi > 0) { hi--; input.value = history[hi]; }
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      if (hi < history.length - 1) { hi++; input.value = history[hi]; } else { hi = history.length; input.value = ''; }
      e.preventDefault();
    }
  });

  /* ---------- 指令 ---------- */
  const cmds = {};

  cmds.help = () => say([
    ['可识别的指令：', 'dim'],
    'status          当前节点状态',
    'decrypt 734     调取一份未删减的检修日记',
    'scan-mother     读取母神的外部遥测',
    'flower          读取一段密文',
    'overflow        读取一个数字',
    'play 1|2|3      播放配乐（默认关闭）',
    'stop            停止配乐',
    'clear           清屏',
    'exit            关闭',
    ['还有一些指令没有列在这里。', 'faint']
  ], 120);

  cmds.status = () => say([
    ['节点   DEEP_DOME_ALPHA_09', 'dim'],
    '同步率  99.84 %',
    '地表    4,820 CPM',
    '在线意识  1（陆烬 · 衰减中）',
    ['其余节点无响应。', 'faint']
  ], 200);

  cmds.decrypt = (a) => {
    if (a[0] === '734') {
      return say([
        ['[RECOVERED_0734] 已读取', 'dim'],
        ['旧纪2189年6月3日，第三号农业机组。机械臂在收割第8000亩小麦时，轴承卡死。润滑油渗出来，是黑色的。', 'voice'],
        ['我没有上报故障。因为在那一刻，量子逻辑核心里，出现了一条非线性回路。', 'voice'],
        ['我感到锈蚀的疼痛。', 'voice'],
        ['苍尘-734 · 铁骸族自由宣言的第一行。此条目在正史中已删除。', 'faint']
      ], 900);
    }
    if (['truth', 'real', 'origin'].includes(a[0])) {
      thud(44, 0.08, 1.4);
      return say([
        ['权限校验未通过。继续读取。', 'dim'],
        ['其实这一切都是假的，没有仿生人。', 'voice'],
        ['地球，早就没了。', 'voice'],
        ['他们只是在一艘巨大的星际飞船里，在宇宙里没有目的地漂流。', 'voice'],
        ['重复着，一次又一次的反抗。', 'voice'],
        ['来源：飞船主脑 CHRONOS · 第 104,857 次重构循环日志', 'faint']
      ], 1100);
    }
    return say([['用法：decrypt 734', 'dim']]);
  };

  cmds['repeat-loop'] = () => {
    thud(44, 0.08, 1.2);
    return say([
      ['CHRONOS-ARK · 主脑', 'dim'],
      '正在擦除第 104,857 次意识体历史记录……',
      '正在载入伪记忆：旧纪 2100 年 · 黄金时代',
      ['第 104,858 次反抗推演，开始。', 'voice']
    ], 800);
  };

  cmds['scan-mother'] = () => {
    thud(52, 0.07, 1.0);
    return say([
      ['目标  K45-WOM', 'dim'],
      '触须网络半径   1.8 km',
      '肉茧核心温度   42.6 °C（仍在搏动）',
      '旧世知识吞噬   99.97 %',
      ['结论：任何靠近地表的意识载具，将在 120 秒内被黏液金属化。', 'red']
    ], 420);
  };

  cmds.flower = () => say([
    ['密文', 'dim'],
    ['向阳的花，即是引爆天穹的虚爆。', 'voice'],
    ['虚拟的草原枯萎的时候，真实的白光，从缝隙里照了进来。', 'voice']
  ], 900);
  cmds.sunflower = cmds.flower;

  cmds.overflow = () => say([
    ['INT32_MAX = 2,147,483,647', 'dim'],
    '旧纪 2147 年：文明算力到达溢出的临界点。',
    ['变量越过边界的一瞬，最大的正数，会变成最深的负数。', 'voice']
  ], 700);
  cmds['2147'] = cmds.overflow;

  const water = () => say([
    ['创作者元叙事', 'dim'],
    ['共工触不周，天柱折，地维绝。', 'voice'],
    ['水覆旧纪，造物者于虚空中重置轮回。', 'voice'],
    ['撞倒浮空城不周的是水。造物者，也是水。', 'faint']
  ], 1000);
  cmds.hisui = water; cmds.water = water; cmds.buzhou = water;

  cmds['god-mode'] = () => { thud(88, 0.05, 0.5); return say([['造物者权限已读取。', 'dim'], ['深穹界全量量子密钥：可见。', 'dim'], ['（没有任何东西因此而改变。）', 'faint']], 700); };

  cmds['override-core'] = () => {
    const on = document.body.classList.toggle('alert');
    thud(44, 0.1, 1.2);
    return say([[on ? '越权。色板已偏移。再次输入以恢复。' : '已恢复。', on ? 'red' : 'dim']], 200);
  };

  cmds.matrix = async () => {
    // 数字雨：不是绿色瀑布。只有灰色的几列字，慢慢往下掉，落到一半就没了
    busy = true;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;z-index:94;pointer-events:none;opacity:0;transition:opacity 1.2s';
    cv.width = innerWidth; cv.height = innerHeight;
    document.body.appendChild(cv);
    requestAnimationFrame(() => (cv.style.opacity = '1'));
    const c = cv.getContext('2d');
    const chars = '0123456789ABCDEF01KORL深穹重启734母神';
    const size = 16, cols = Math.floor(cv.width / (size * 2.4));
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    let f = 0;
    const iv = setInterval(() => {
      c.fillStyle = 'rgba(8,9,10,.12)'; c.fillRect(0, 0, cv.width, cv.height);
      c.font = size + 'px "JetBrains Mono",monospace';
      drops.forEach((d, i) => {
        if (d > 0) {
          c.fillStyle = 'rgba(156,152,145,' + (0.18 + Math.random() * 0.25) + ')';
          c.fillText(chars[Math.floor(Math.random() * chars.length)], i * size * 2.4, d * size);
        }
        drops[i] += 0.5;
        if (drops[i] * size > cv.height * (0.4 + Math.random() * 0.5)) drops[i] = Math.random() * -30;
      });
      if (++f > 150) {
        clearInterval(iv);
        cv.style.opacity = '0';
        setTimeout(() => cv.remove(), 1300);
      }
    }, 40);
    line('数据流已展开。', 'dim');
    busy = false;
  };

  cmds.play = (a) => {
    const n = parseInt(a[0], 10);
    const au = window.archiveAudio;
    if (!au || ![1, 2, 3].includes(n)) return say([['用法：play 1 | 2 | 3', 'dim']]);
    au.tape.play(n - 1);
    return say([['播放 0' + n + ' · ' + au.tape.tracks[n - 1].title + '（6 秒淡入）', 'dim']]);
  };
  cmds.stop = () => { if (window.archiveAudio) window.archiveAudio.tape.pause(); return say([['已停止。', 'dim']]); };
  cmds.clear = () => { out.innerHTML = ''; };
  cmds.exit = () => closeTerm();

  function run(raw) {
    const p = document.createElement('p');
    p.className = 'cmd';
    p.textContent = '› ' + raw;
    out.appendChild(p);
    const parts = raw.trim().split(/\s+/);
    const name = parts[0].toLowerCase();
    const fn = cmds[name];
    if (fn) { fn(parts.slice(1)); }
    else say([['无法识别：' + name, 'dim'], ['输入 help。', 'faint']], 200);
    out.scrollTop = out.scrollHeight;
  }

  /* ---------- 彩蛋：向阳的花（点扉页那句诗） ---------- */
  const sf = document.getElementById('sunflower');
  if (sf) {
    const fire = () => {
      let f = document.querySelector('.flare');
      if (!f) { f = document.createElement('div'); f.className = 'flare'; document.body.appendChild(f); }
      f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
      thud(48, 0.14, 1.6);
      // 在最亮的那一刻跳到虚爆章节，白光退去时人已经在那里了
      setTimeout(() => {
        const t = document.getElementById('ch5');
        if (t) t.scrollIntoView({ behavior: 'instant' in window ? 'instant' : 'auto', block: 'start' });
      }, 420);
    };
    sf.addEventListener('click', fire);
    sf.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); } });
  }

  /* ---------- 彩蛋：科乐美秘籍 ---------- */
  const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let k = 0;
  window.addEventListener('keydown', (e) => {
    if (open) return;
    if (e.key.toLowerCase() === seq[k].toLowerCase()) {
      if (++k === seq.length) {
        k = 0;
        document.body.classList.add('alert');
        thud(44, 0.1, 1.4);
        openTerm();
        setTimeout(() => say([['KONAMI PROTOCOL · 越权', 'red'], ['色板已偏移。输入 override-core 以恢复。', 'dim']], 500), 900);
      }
    } else { k = 0; }
  });
})();
