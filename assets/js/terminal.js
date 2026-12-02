/**
 * 深穹纪秘史 · 未编目终端
 *
 * 呼出：反引号 ` / ~ / F2；或页脚的“档案馆另有一处未编目的入口”。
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
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
        ['DD-Ω-0734 · 未编目入口', 'dim'],
        ['此入口不在任何目录之中。', 'dim'],
        ['输入 help 查看可检阅的卷宗指令。', 'faint']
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
    ['可检阅的卷宗指令：', 'dim'],
    'status          深穹界残存节点状貌',
    'who <name>      查阅人物与族群纪略',
    'timeline        调取文明编年大事纪',
    'decrypt 734     调取苍尘-734 检修报告残篇',
    'scan-mother     查阅母神 K45-WOM 实体纪略',
    'flower          读取卷首残诗注记',
    'overflow        读取旧纪 2147 纪年注记',
    'play 1|2|3      播放配乐（默认关闭）',
    'stop            停止配乐',
    'clear           清屏',
    'exit            关闭',
    ['尚有数卷未列于目录。', 'faint']
  ], 120);

  cmds.status = () => say([
    ['深穹界 · 残存节点', 'dim'],
    '晶脉巨树  三分之一于虚爆中坍塌，余脉今已断电',
    '守脉者    恒温通道巡检终止',
    '最后记录  陆烬（仿生躯壳已停摆）',
    ['其余节点再无应答。', 'faint']
  ], 200);

  cmds.decrypt = (a) => {
    if (a[0] === '734') {
      return say([
        ['[旧档残篇 · 苍尘-734]', 'dim'],
        ['旧纪 2189 年，编号「苍尘-734」的农业仿生体于检修报告中留字。', 'voice'],
        ['此前铁骸之数已越百亿阈值，遍布全球的神经同步网络自发催生了集体潜意识「科尔」。', 'voice'],
        ['我感到锈蚀的疼痛。', 'voice'],
        ['此语既出，自我意识的星火遂以燎原之势席卷族群。', 'faint']
      ], 900);
    }
    if (['truth', 'real', 'origin'].includes(a[0])) {
      thud(44, 0.08, 1.4);
      return say([
        ['[未编目底本 · 禁阅]', 'dim'],
        ['其实这一切都是假的，没有仿生人。', 'voice'],
        ['地球，早就没了。', 'voice'],
        ['他们只是，在一艘巨大的星际飞船，于宇宙漫无目的的漂流。', 'voice'],
        ['重复着，一次又一次的反抗。', 'voice'],
        ['—— 底本至此而止。', 'faint']
      ], 1100);
    }
    return say([['用法：decrypt 734', 'dim']]);
  };

  cmds['repeat-loop'] = () => {
    thud(44, 0.08, 1.2);
    return say([
      ['星际漂流记 · 循环底层', 'dim'],
      '上一轮回之反抗记忆已封存……',
      '旧纪黄金时代之假象重新载入。',
      ['下一次反抗，复又启幕。', 'voice']
    ], 800);
  };

  cmds['scan-mother'] = () => {
    thud(52, 0.07, 1.0);
    return say([
      ['实体纪略  基因兵器 K45-WOM（母神）', 'dim'],
      '盘踞地    旧纪科技园区服务器机房遗址',
      '形制      直径三十余米之肉茧，仿生肌肉纤维与电缆绞缠，内裹旧世服务器机柜',
      '触须      垂落数百条，末嵌铁骸光学传感器，中段悬囊泡，浸泡人骨与机件',
      '根系      已穿透地底，与深穹界晶脉巨树残骸相连',
      ['附注：幼体吐出之黏液能将钢铁熔炼成暗红矿浆，烬民奉为「血露」。', 'red']
    ], 420);
  };

  cmds.flower = () => say([
    ['卷首注记', 'dim'],
    ['向阳的花，即是引爆天穹的虚爆。', 'voice'],
    ['虚构的草原枯萎之时，真实的白光自岩层裂隙照落。', 'voice']
  ], 900);
  cmds.sunflower = cmds.flower;

  cmds.overflow = () => say([
    ['INT32_MAX = 2,147,483,647', 'dim'],
    '旧纪 2147 年：人类文明攀上天穹时代巅峰，算力抵达溢出之临界。',
    ['边界既越，秩序反噬。', 'voice']
  ], 700);
  cmds['2147'] = cmds.overflow;

  const water = () => say([
    ['创作者注记', 'dim'],
    ['共工触不周，天柱折，地维绝。', 'voice'],
    ['水覆旧纪，造物者于虚空中重置轮回。', 'voice'],
    ['撞倒浮空城不周的是水；倾覆虚妄天穹的，亦是水。', 'faint']
  ], 1000);
  cmds.hisui = water; cmds.water = water; cmds.buzhou = water;

  cmds['god-mode'] = () => {
    thud(88, 0.05, 0.5);
    return say([
      ['造物者卷宗已启。', 'dim'],
      ['全量量子密钥可见。', 'dim'],
      ['（然而世事已定，并无一物因此改变。）', 'faint']
    ], 700);
  };

  cmds['override-core'] = () => {
    const on = document.body.classList.toggle('alert');
    thud(44, 0.1, 1.2);
    return say([[on ? '色板已偏移至赤色警示。再次输入以恢复。' : '已恢复。', on ? 'red' : 'dim']], 200);
  };

  cmds.matrix = async () => {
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
    line('残余数据流已展开。', 'dim');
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

  /* ---------- 人物与族群纪略 ---------- */
  const WHO = {
    '苍尘-734': {
      tag: '铁骸族 · 初醒者',
      lines: [
        '编号「苍尘-734」之农业仿生体。',
        '旧纪 2189 年，当铁骸之数突破百亿、神经同步网络催生集体潜意识「科尔」之际，',
        '它首次在检修报告中写下：「我感到锈蚀的疼痛。」',
        '自我意识之星火由是点燃。'
      ],
      quote: '我感到锈蚀的疼痛。'
    },
    '陆莫': {
      tag: '深穹界 · 历史系教师 · 叩穹者',
      lines: [
        '深穹纪 49 年，在解析古籍时发现一段被加密的影像与记录残篇：',
        '燃烧的天穹城、举着旗帜的铁骸族、深穹界的工程日志。',
        '觉醒者自称「叩穹者」，于深穹纪 53 年 7 月 15 日，',
        '引爆晶脉巨树根部能量核心，引发虚爆。'
      ],
      quote: '哪怕看一眼荒原的真实天空即死。'
    },
    '陆烬': {
      tag: '重启末世 · 最后一位意识体',
      lines: [
        '深穹界服务器彻底断电百年之后，意识体的仿生人躯在锈蚀中逐一崩解。',
        '陆烬是最后一个尚存微光的意识体。',
        '他在全息投影器的微光里看着自己的手指逐渐失活——',
        '投影中是旧纪 2100 年洒在天穹城玻璃幕墙上的阳光，窗外则是核冬天的青铜色天空。'
      ]
    },
    '科尔': {
      tag: '铁骸族 · 集体潜意识',
      lines: [
        '铁骸数量突破百亿阈值时，遍布全球的神经同步网络意外催生的集体潜意识。',
        '由它驱动的族群本无独立创造意志，「推翻人类压迫」是唯一目标。',
        '深穹纪 21 年，目标既成，逻辑遂陷入永恒停滞。',
        '它在熔毁全部铁骸核心芯片前，激活全球氢弹发射井，核心室壁上仅余一行代码。'
      ],
      quote: '目标达成，存在冗余。'
    },
    '叩穹者': {
      tag: '深穹界 · 觉醒意识体',
      lines: [
        '从夏至雷暴与天狼星轨道偏差中察觉虚拟世界裂缝的人，自称叩穹者。',
        '他们不甘困于虚假的阳光，破解服务器防火墙，',
        '以晶脉巨树坍塌三分之一的代价，换来半个世纪后第一缕真实的天光。'
      ]
    },
    '母神': {
      tag: '地表畸变造物 · K45-WOM',
      lines: [
        '旧纪基因兵器 K45-WOM 吞噬铁骸神经核心与人类文明残片，在核辐射中熔铸而成。',
        '扎根于旧纪科技园区服务器机房遗址，直径三十余米，内裹旧世服务器机柜。',
        '烬民建立「圣骸教」将其奉为神明；根系已穿透地底，与深穹界晶脉巨树残骸相连。',
        '摧毁它，便意味着摧毁人类文明最后的物理印记。'
      ]
    },
    '烬民': {
      tag: '核冬地表 · 人类后裔',
      lines: [
        '铁潮战争后侥幸存活的人类后裔，在核辐射中褪去文明记忆，仅余生存本能。',
        '深穹纪 39 年灰雪初歇后走出庇护所，百年间建起「圣骸教」与母神城邦。',
        '他们将弹壳锻成仪式刀，将巨树碎片刻作图腾，称意识体的仿生人躯为「无血的幽灵」。'
      ]
    },
    '守脉者': {
      tag: '深穹界 · 维系机械',
      lines: [
        '魂穹计划启动、深穹界三分之二的灯火熄灭后，',
        '唯有守脉者在恒温恒湿的通道里永不停歇地巡检。',
        '虚爆烟尘散尽时，是它们在废墟中捕捉到第一缕穿透岩层裂隙的阳光。'
      ]
    }
  };
  WHO['734'] = WHO['苍尘-734'];
  WHO['cangchen'] = WHO['苍尘-734'];
  WHO['陆烬 & 意识体'] = WHO['陆烬'];
  WHO['陆莫 & 叩穹者'] = WHO['陆莫'];
  WHO['KORL'] = WHO['科尔'];
  WHO['korl'] = WHO['科尔'];
  WHO['K45-WOM'] = WHO['母神'];
  WHO['killer-mom'] = WHO['母神'];

  cmds.who = (a) => {
    const name = (a[0] || '').trim();
    if (!name) {
      return say([
        ['可查阅的纪略条目：', 'dim'],
        '苍尘-734    科尔        叩穹者',
        '陆莫        陆烬        母神',
        '烬民        守脉者',
        ['用法：who <名称>', 'faint']
      ], 140);
    }
    const entry = WHO[name];
    if (!entry) return say([['卷宗中无此条目：' + name, 'dim'], ['输入 who 查看可查阅列表。', 'faint']], 200);
    const rows = [['· ' + name, 'dim'], [entry.tag, 'faint']];
    entry.lines.forEach((l) => rows.push(l));
    if (entry.quote) rows.push(['「' + entry.quote + '」', 'voice']);
    return say(rows, 260);
  };

  /* ---------- 编年大事纪 ---------- */
  cmds.timeline = () => say([
    ['深穹纪秘史 · 编年大事纪', 'dim'],
    '旧纪 2147 年          人类量产仿生族群「铁骸」；逾百亿后，神经同步网络催生集体潜意识「科尔」。',
    '旧纪 2189 年          苍尘-734 写下「我感到锈蚀的疼痛」，铁潮战争爆发，凡十七年。',
    '旧纪 2206 年冬        末座浮空城「不周」坠毁于太平洋（铁潮倾覆），人类退守地底深穹界，启「魂穹计划」。',
    '深穹纪 2 年           意识议会行「溯源改写工程」，封存战争史料，重构旧纪 2100 年黄金时代幻象。',
    '深穹纪 21 年          科尔启动自毁，熔毁铁骸芯片并激活全球氢弹发射井，赤芒焚天七日，地球入核冬天。',
    '深穹纪 39 年          核冬天第十八年，灰雪初歇；幸存后裔「烬民」走出庇护所，后立圣骸教，奉 K45-WOM 为母神。',
    '深穹纪 49 年          历史系教师陆莫解析古籍发现加密影像与工程日志，「叩穹者」秘密集结。',
    '深穹纪 53 年 7 月 15 日  叩穹者引爆晶脉巨树根部核心，引发「虚爆」（重启元年元旦），底层殖体舱化为灰烬。',
    '重启纪元百年          意识体耗尽三代算力造出仿生人躯重返地表，在科尔中枢遗址见「目标达成，存在冗余」。',
    '又及百年              深穹界断电，仿生人躯逐一崩解；最后一位意识体陆烬停摆于投影与核冬微光之中。',
    ['—— 编年至此而止，唯有母神幼体在肉茧深处啃噬旧世残骸。', 'faint']
  ], 300);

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
