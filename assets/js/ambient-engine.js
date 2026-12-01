/**
 * REBOOT ERA // 环境音引擎 (SCROLL-DRIVEN AMBIENT ENGINE)
 * 与 BGM 播放器完全解耦。环境音全部实时合成，不加载音频文件。
 * 用法：给任意区块加 data-ambient="wind|deep|hum|static"，滚动至该区块时自动换场。
 */

class RebootAmbientEngine {
    constructor() {
        this.ctx = null;
        this.master = null;
        this.limiter = null;
        this.noiseBuffer = null;
        this.scenes = {};
        this.currentScene = null;
        this.enabled = false;
        this.built = false;
    }

    /* ---------------- 初始化 ---------------- */

    init() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') this.ctx.resume();
            return;
        }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;

        this.ctx = new AC();

        // 总线：总音量 -> 柔限幅 -> 输出。限幅避免风声在突风时爆音。
        this.limiter = this.ctx.createDynamicsCompressor();
        this.limiter.threshold.value = -20;
        this.limiter.knee.value = 8;
        this.limiter.ratio.value = 6;
        this.limiter.attack.value = 0.01;
        this.limiter.release.value = 0.35;

        this.master = this.ctx.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.limiter);
        this.limiter.connect(this.ctx.destination);

        this.noiseBuffer = this.createNoiseBuffer(6);
        this.buildScenes();
        this.built = true;
    }

    /**
     * 生成粉红噪声。比白噪声厚、比棕噪声通透，接近真实的空气流动。
     * Paul Kellet 滤波法。
     */
    createNoiseBuffer(seconds = 6) {
        const rate = this.ctx.sampleRate;
        const length = rate * seconds;
        const buffer = this.ctx.createBuffer(1, length, rate);
        const data = buffer.getChannelData(0);

        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
            b6 = white * 0.115926;
        }
        return buffer;
    }

    /* ---------------- 场景构建 ---------------- */

    buildScenes() {
        this.scenes.wind = this.buildWind();
        this.scenes.hum = this.buildHum();
        this.scenes.deep = this.buildDeep();
        this.scenes.static = this.buildStatic();
        this.scenes.press = this.buildPress();
        this.scenes.rumble = this.buildRumble();
    }

    /** 铁骸：装配线。极低的机械底噪 + 约 2 秒一次的冲压脉动，像隔着几层厂房听见的。 */
    buildPress() {
        const out = this.ctx.createGain();
        out.gain.value = 0;
        out.connect(this.master);

        // 底噪：压得很低的棕色噪声感
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 180;
        const bed = this.ctx.createGain();
        bed.gain.value = 2.4;
        src.connect(lp);
        lp.connect(bed);
        bed.connect(out);
        src.start();

        // 冲压脉动：46Hz + 92Hz，被 0.5Hz 正弦推成 0~1 的起伏
        const pulse = this.ctx.createGain();
        pulse.gain.value = 0.5;
        pulse.connect(out);
        [[46, 0.34], [92, 0.1]].forEach(([f, a]) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = f;
            const g = this.ctx.createGain();
            g.gain.value = a;
            osc.connect(g);
            g.connect(pulse);
            osc.start();
        });
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.5;
        const depth = this.ctx.createGain();
        depth.gain.value = 0.5;
        lfo.connect(depth);
        depth.connect(pulse.gain);
        lfo.start();

        return { out, level: 0.26 };
    }

    /** 不周：远方的轰鸣。很低、很慢，像地平线另一侧在持续坍塌。 */
    buildRumble() {
        const out = this.ctx.createGain();
        out.gain.value = 0;
        out.connect(this.master);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 160;
        lp.Q.value = 0.8;

        const swell = this.ctx.createGain();
        swell.gain.value = 3.0;
        const swellLfo = this.ctx.createOscillator();
        swellLfo.type = 'sine';
        swellLfo.frequency.value = 0.07;
        const swellDepth = this.ctx.createGain();
        swellDepth.gain.value = 1.4;
        swellLfo.connect(swellDepth);
        swellDepth.connect(swell.gain);

        src.connect(lp);
        lp.connect(swell);
        swell.connect(out);

        // 极薄一层中频，让轰鸣有"距离"
        const mid = this.ctx.createBiquadFilter();
        mid.type = 'bandpass';
        mid.frequency.value = 320;
        mid.Q.value = 0.7;
        const midGain = this.ctx.createGain();
        midGain.gain.value = 0.22;
        src.connect(mid);
        mid.connect(midGain);
        midGain.connect(out);

        src.start();
        swellLfo.start();

        return { out, level: 0.3 };
    }

    /**
     * 灰雪 / 核冬地表：寒风。
     * 三层叠加 —— 风体（带通噪声）、突风（慢速包络）、高频空气嘶声。
     */
    buildWind() {
        const out = this.ctx.createGain();
        out.gain.value = 0;
        out.connect(this.master);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        // 1. 风体：带通扫频，让声音有"穿过街道"的移动感
        const body = this.ctx.createBiquadFilter();
        body.type = 'bandpass';
        body.frequency.value = 420;
        body.Q.value = 0.55;

        const bodyGain = this.ctx.createGain();
        bodyGain.gain.value = 1.0;

        // 突风：极慢的振幅起伏，像风穿过空旷楼群
        const gust = this.ctx.createGain();
        gust.gain.value = 0.75;

        src.connect(body);
        body.connect(bodyGain);
        bodyGain.connect(gust);
        gust.connect(out);

        const sweep = this.ctx.createOscillator();
        sweep.type = 'sine';
        sweep.frequency.value = 0.055;
        const sweepDepth = this.ctx.createGain();
        sweepDepth.gain.value = 230;
        sweep.connect(sweepDepth);
        sweepDepth.connect(body.frequency);

        const gustLfo = this.ctx.createOscillator();
        gustLfo.type = 'sine';
        gustLfo.frequency.value = 0.085;
        const gustDepth = this.ctx.createGain();
        gustDepth.gain.value = 0.42;
        gustLfo.connect(gustDepth);
        gustDepth.connect(gust.gain);

        // 3. 空气嘶声：高频极薄一层，制造"冷"
        const air = this.ctx.createBiquadFilter();
        air.type = 'highpass';
        air.frequency.value = 2100;
        const airGain = this.ctx.createGain();
        airGain.gain.value = 0.075;
        src.connect(air);
        air.connect(airGain);
        airGain.connect(out);

        // 4. 低频风压：几乎听不见，只有胸腔能感觉到
        const pressure = this.ctx.createBiquadFilter();
        pressure.type = 'lowpass';
        pressure.frequency.value = 130;
        const pressureGain = this.ctx.createGain();
        pressureGain.gain.value = 0.9;
        src.connect(pressure);
        pressure.connect(pressureGain);
        pressureGain.connect(out);

        src.start();
        sweep.start();
        gustLfo.start();

        return { out, level: 0.30 };
    }

    /** 深穹界：机房底噪。电网嗡鸣 + 极低频。 */
    buildHum() {
        const out = this.ctx.createGain();
        out.gain.value = 0;
        out.connect(this.master);

        [50, 100, 151].forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = f + (Math.random() - 0.5) * 0.6;

            const g = this.ctx.createGain();
            g.gain.value = [0.18, 0.09, 0.035][i];

            osc.connect(g);
            g.connect(out);
            osc.start();
        });

        // 一层薄薄的高频电流声
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 3200;
        hp.Q.value = 1.8;
        const hg = this.ctx.createGain();
        hg.gain.value = 0.022;
        src.connect(hp);
        hp.connect(hg);
        hg.connect(out);
        src.start();

        return { out, level: 0.22 };
    }

    /** 地底 / 深渊：不可名状的低频，缓慢呼吸。 */
    buildDeep() {
        const out = this.ctx.createGain();
        out.gain.value = 0;
        out.connect(this.master);

        [36, 54].forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = f;
            const g = this.ctx.createGain();
            g.gain.value = i === 0 ? 0.32 : 0.12;
            osc.connect(g);
            g.connect(out);
            osc.start();
        });

        // 呼吸：12 秒一次起伏
        const breath = this.ctx.createOscillator();
        breath.type = 'sine';
        breath.frequency.value = 0.083;
        const breathDepth = this.ctx.createGain();
        breathDepth.gain.value = 0.35;
        const breathGain = this.ctx.createGain();
        breathGain.gain.value = 0.65;
        breath.connect(breathDepth);
        breathDepth.connect(breathGain.gain);
        breathGain.connect(out);
        breath.start();

        return { out, level: 0.26 };
    }

    /** 档案 / 终端：极轻的静电与磁带底噪。 */
    buildStatic() {
        const out = this.ctx.createGain();
        out.gain.value = 0;
        out.connect(this.master);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 4200;

        const g = this.ctx.createGain();
        g.gain.value = 0.06;

        src.connect(hp);
        hp.connect(g);
        g.connect(out);
        src.start();

        return { out, level: 0.14 };
    }

    /* ---------------- 场景切换 ---------------- */

    /**
     * 换场。用 3 秒的指数淡入淡出，避免"开关感"。
     * 同一时间只允许一个场景发声。
     */
    setScene(name) {
        if (!this.built || !this.enabled) return;
        if (name === this.currentScene) return;
        // 'silence' 是特殊场景：所有声音在约 0.3 秒内硬切，用于"虚爆"这类时间静止的段落
        const silent = name === 'silence';
        if (name && !silent && !this.scenes[name]) return;

        const t = this.ctx.currentTime;
        Object.keys(this.scenes).forEach(key => {
            const scene = this.scenes[key];
            const target = (!silent && key === name) ? scene.level : 0;
            const tc = silent ? 0.1 : (key === name ? 2.2 : 1.4);
            scene.out.gain.cancelScheduledValues(t);
            scene.out.gain.setTargetAtTime(target, t, tc);
        });

        this.currentScene = name || null;
    }

    /** 低频闷响：像隔着金属板敲了一下。仅在环境音开启时发声，供彩蛋使用。 */
    thud(freq = 90, level = 0.05, seconds = 0.3) {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + seconds);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(level, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.limiter);
        osc.start(t);
        osc.stop(t + seconds + 0.05);
    }

    /* ---------------- 开关 ---------------- */

    setEnabled(on) {
        this.init();
        if (!this.ctx) return false;

        this.enabled = !!on;
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this.enabled ? 0.85 : 0, t, this.enabled ? 1.8 : 0.9);

        if (this.enabled && this.currentScene) {
            // 重新启用时把当前场景推上去
            const scene = this.scenes[this.currentScene];
            if (scene) scene.out.gain.setTargetAtTime(scene.level, t, 1.8);
        }
        return this.enabled;
    }

    toggle() {
        return this.setEnabled(!this.enabled);
    }
}

/**
 * 磁带机：原网站的三首 BGM，保留原文件，默认关闭。
 * 与 RebootAmbientEngine 完全独立，两者可同时开启。
 */
class RebootTapeDeck {
    constructor() {
        this.tracks = [
            { title: 'REBOOT_ERA', note: '机械觉醒', file: 'assets/audio/bgm1.mp3' },
            { title: 'NUCLEAR_WINTER', note: '核冬荒原', file: 'assets/audio/bgm2.mp3' },
            { title: 'CULT_RITUAL', note: '血肉祭典', file: 'assets/audio/bgm3.mp3' }
        ];
        this.index = 0;
        this.playing = false;
        this.onchange = null; // 状态变化回调（开始 / 暂停 / 换曲）

        this.el = new Audio();
        this.el.loop = false;
        this.el.volume = 0;
        this.el.preload = 'none';
        this.el.addEventListener('ended', () => this.next());
    }

    /** 目标音量，避免突然出声 */
    get targetVolume() { return 0.42; }

    async play(index = this.index) {
        clearTimeout(this._pauseTimer);
        if (index !== this.index) {
            this.index = index;
            this.el.src = this.tracks[this.index].file;
        }
        if (!this.el.src) {
            this.el.src = this.tracks[this.index].file;
        }
        try {
            await this.el.play();
            this.playing = true;
            this.fade(this.targetVolume, 6);
        } catch (err) {
            this.playing = false;
        }
        this._emit();
        return this.playing;
    }

    _emit() {
        if (typeof this.onchange === 'function') this.onchange(this);
    }

    pause() {
        this.playing = false;
        this._emit();
        this.fade(0, 0.8);
        clearTimeout(this._pauseTimer);
        this._pauseTimer = setTimeout(() => {
            if (!this.playing) this.el.pause();
        }, 820);
        return false;
    }

    toggle() {
        return this.playing ? this.pause() : this.play();
    }

    next() {
        const wasPlaying = this.playing || !this.el.paused;
        this.index = (this.index + 1) % this.tracks.length;
        this.el.src = this.tracks[this.index].file;
        if (wasPlaying) {
            this.el.play().catch(() => {});
            this.fade(this.targetVolume, 6);
            this.playing = true;
        }
        this._emit();
        return this.tracks[this.index];
    }

    /** 用定时器做淡入淡出，避免依赖 AudioContext */
    fade(to, seconds) {
        // 用令牌取消上一次未完成的淡变，避免快速连点时多个 rAF 打架
        this._fadeToken = (this._fadeToken || 0) + 1;
        const myToken = this._fadeToken;
        const from = this.el.volume;
        const start = performance.now();
        const dur = seconds * 1000;
        const step = (now) => {
            if (myToken !== this._fadeToken) return;
            const p = Math.min(1, (now - start) / dur);
            const e = 1 - (1 - p) * (1 - p);
            this.el.volume = Math.max(0, Math.min(1, from + (to - from) * e));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }
}

window.RebootAmbientEngine = RebootAmbientEngine;
window.RebootTapeDeck = RebootTapeDeck;
