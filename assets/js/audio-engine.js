/**
 * REBOOT ERA // 声音总线 (AUDIO FACADE)
 *
 * 重构说明：
 *  - 环境音：由 ambient-engine.js 实时合成，随滚动按 data-ambient 区块换场。默认关闭。
 *  - 配乐：保留 assets/audio/bgm1~3.mp3，由磁带机播放。默认关闭，手动开启后 6 秒淡入。
 *  - UI 音效：取消原先的滴答 / 悬停 / 上行琶音。它们是"游戏菜单"的语言，与故事调性不符。
 *    保留旧接口名（playBeep / playHover ...）只为兼容 main.js 与终端的调用；
 *    其中仅 playConfirm、playGlitchWarning 在环境音开启时给出一声极轻的低频闷响。
 *
 * 依赖：必须在 ambient-engine.js 之后加载。
 */

(function () {
    const ambient = new RebootAmbientEngine();
    const tape = new RebootTapeDeck();

    /** 低频闷响：像隔着一层金属板敲了一下。仅在环境音开启时发声。 */
    function thud(freq, level, seconds) {
        if (!ambient.enabled || !ambient.ctx) return;
        const ctx = ambient.ctx;
        const t = ctx.currentTime;

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + seconds);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(level, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);

        osc.connect(lp);
        lp.connect(g);
        g.connect(ambient.limiter);
        osc.start(t);
        osc.stop(t + seconds + 0.05);
    }

    /* ---------- 页面区块 -> 环境音场景 ---------- */

    const SCENE_MAP = {
        'hero-intro': 'wind',
        'world-hub': 'wind',
        'classified-logs': 'static',
        'chronology': 'hum',
        'visual-matrix': 'wind',
        'bio-lab': 'deep',
        'consciousness-upload': 'hum',
        'characters': 'deep'
    };

    let zones = [];
    let ticking = false;

    function collectZones() {
        // 没有手写 data-ambient 的区块，按 id 映射补上
        Object.keys(SCENE_MAP).forEach(id => {
            const el = document.getElementById(id);
            if (el && !el.hasAttribute('data-ambient')) {
                el.setAttribute('data-ambient', SCENE_MAP[id]);
            }
        });
        zones = Array.from(document.querySelectorAll('[data-ambient]'));
    }

    function syncZone() {
        ticking = false;
        if (!ambient.enabled) return;
        const mid = window.innerHeight / 2;
        let hit = null;
        for (const el of zones) {
            const r = el.getBoundingClientRect();
            if (r.top <= mid && r.bottom >= mid) { hit = el; break; }
        }
        if (hit) ambient.setScene(hit.getAttribute('data-ambient'));
        else if (!ambient.currentScene) ambient.setScene('wind');
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(syncZone);
    }

    /* ---------- UI 同步 ---------- */

    function updateUI() {
        const titleEl = document.getElementById('tape-current-title');
        const statusEl = document.getElementById('tape-status-tag');
        const waveform = document.getElementById('audio-waveform');
        const ambientBtn = document.getElementById('ambient-toggle-btn');
        const playIcon = document.getElementById('tape-play-label');

        const t = tape.tracks[tape.index];
        if (titleEl) {
            titleEl.textContent = `0${tape.index + 1} ${t.title} [${t.note}]${tape.playing ? '' : ' · 已停'}`;
        }
        if (statusEl) {
            statusEl.textContent = tape.playing ? 'PLAYING' : 'OFF';
            statusEl.className = tape.playing
                ? 'text-[10px] font-mono px-2 py-0.5 bg-black border border-white/60 text-white rounded'
                : 'text-[10px] font-mono px-2 py-0.5 bg-black border border-white/20 text-neutral-500 rounded';
        }
        if (waveform) waveform.classList.toggle('playing', tape.playing);
        if (playIcon) playIcon.textContent = tape.playing ? 'PAUSE' : 'PLAY';
        if (ambientBtn) {
            ambientBtn.classList.toggle('is-on', ambient.enabled);
            ambientBtn.setAttribute('aria-pressed', String(ambient.enabled));
            ambientBtn.title = ambient.enabled ? '环境音：开（点击关闭）' : '环境音：关（点击开启）';
        }
    }

    tape.onchange = updateUI;

    /* ---------- 对外接口（兼容旧调用） ---------- */

    window.audioEngine = {
        ambient,
        tape,

        // 旧 UI 音效：整体取消
        playBeep() {},
        playHover() {},
        playConfirm() { thud(96, 0.05, 0.28); },
        playGlitchWarning() { thud(52, 0.09, 0.55); },

        // 环境音
        toggleAmbient() {
            const on = ambient.toggle();
            if (on) syncZone();
            updateUI();
            return on;
        },

        // 配乐
        toggleCurrentBGM() { return tape.toggle(); },
        nextTrack() { return tape.next(); },
        pauseBGM() { tape.pause(); },
        playTrack(n) {
            const i = n - 1;
            if (i < 0 || i >= tape.tracks.length) return false;
            if (tape.index === i && tape.playing) { tape.pause(); return false; }
            tape.play(i);
            return true;
        },

        updateUI
    };

    document.addEventListener('DOMContentLoaded', () => {
        collectZones();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        updateUI();
    });
})();
