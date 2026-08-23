/**
 * REBOOT ERA // 声音与合成器引擎 (AUDIO SYNTHESIZER & TAPE ENGINE)
 * 基于 Web Audio API 的低频环境音合成、UI微交互声效与三轨磁带音频管理
 */

class RebootAudioEngine {
    constructor() {
        this.ctx = null;
        this.ambientGain = null;
        this.ambientOscillators = [];
        this.isAmbientPlaying = false;
        
        this.currentTrack = null;
        this.currentTrackIndex = null;
        this.audioElement = new Audio();
        this.audioElement.loop = true;
        this.audioElement.volume = 0.45;
        this.isPlayingBGM = false;

        this.tracks = [
            { id: 1, title: "REBOOT_ERA [主旋律: 机械觉醒]", file: "assets/audio/bgm1.mp3", duration: "03:42" },
            { id: 2, title: "NUCLEAR_WINTER [核冬荒原: 灰雪狂想]", file: "assets/audio/bgm2.mp3", duration: "04:15" },
            { id: 3, title: "CULT_RITUAL [圣骸母神: 血肉祭典]", file: "assets/audio/bgm3.mp3", duration: "05:08" }
        ];

        this.setupAudioElementListeners();
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.initAmbientSubEngine();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // 初始化低频共振脉冲生成器 (Sub-bass Ambient Drone)
    initAmbientSubEngine() {
        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0;
        this.ambientGain.connect(this.ctx.destination);

        const freqs = [55, 58.27, 82.4, 110];
        freqs.forEach(f => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = f;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 160;
            filter.Q.value = 2.5;

            const lfo = this.ctx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.value = 0.08 + Math.random() * 0.05;

            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 50;
            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);

            osc.connect(filter);
            filter.connect(this.ambientGain);

            osc.start();
            lfo.start();
            this.ambientOscillators.push({ osc, lfo });
        });
    }

    // UI 合成音效：滴答解码声
    playBeep(freq = 880, duration = 0.04, type = 'sine') {
        try {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.5, this.ctx.currentTime + duration);

            gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    }

    // UI 合成音效：悬停高频机械流
    playHover() {
        this.playBeep(1200 + Math.random() * 400, 0.03, 'triangle');
    }

    // UI 合成音效：机密解锁 / 确认按键
    playConfirm() {
        this.init();
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.03, now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.05);
            osc.stop(now + idx * 0.05 + 0.1);
        });
    }

    // UI 合成音效：故障警告与警报
    playGlitchWarning() {
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(880, now + 0.15);
        osc.frequency.linearRampToValueAtTime(110, now + 0.3);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
    }

    // 环境音切换开关
    toggleAmbient() {
        this.init();
        if (!this.isAmbientPlaying) {
            this.ambientGain.gain.setTargetAtTime(0.2, this.ctx.currentTime, 1);
            this.isAmbientPlaying = true;
            return true;
        } else {
            this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.6);
            this.isAmbientPlaying = false;
            return false;
        }
    }

    // 播放指定音轨 (1, 2, 3)
    playTrack(trackNumber) {
        this.init();
        const index = trackNumber - 1;
        if (index < 0 || index >= this.tracks.length) return;

        const track = this.tracks[index];
        if (this.currentTrackIndex === index && this.isPlayingBGM) {
            this.pauseBGM();
            return false;
        }

        this.currentTrackIndex = index;
        this.currentTrack = track;
        this.audioElement.src = track.file;
        
        const playPromise = this.audioElement.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                this.isPlayingBGM = true;
                this.updateUI();
            }).catch(err => {
                console.warn("Audio autoplay policy prevented playback until user interaction", err);
            });
        }
        return true;
    }

    pauseBGM() {
        this.audioElement.pause();
        this.isPlayingBGM = false;
        this.updateUI();
    }

    toggleCurrentBGM() {
        if (this.isPlayingBGM) {
            this.pauseBGM();
        } else {
            this.playTrack(this.currentTrackIndex !== null ? this.currentTrackIndex + 1 : 1);
        }
    }

    nextTrack() {
        const next = (this.currentTrackIndex !== null ? (this.currentTrackIndex + 1) % this.tracks.length : 0) + 1;
        this.playTrack(next);
    }

    setupAudioElementListeners() {
        this.audioElement.addEventListener('ended', () => {
            this.nextTrack();
        });
    }

    updateUI() {
        const titleEl = document.getElementById('tape-current-title');
        const statusEl = document.getElementById('tape-status-tag');
        const waveform = document.getElementById('audio-waveform');
        const buttons = document.querySelectorAll('.track-select-btn');

        if (titleEl && this.currentTrack) {
            titleEl.textContent = this.isPlayingBGM ? this.currentTrack.title : `${this.currentTrack.title} [PAUSED]`;
        }

        if (statusEl) {
            statusEl.textContent = this.isPlayingBGM ? 'PLAYING' : 'STANDBY';
            statusEl.className = this.isPlayingBGM 
                ? 'text-[10px] font-mono px-2 py-0.5 bg-cyan-950/80 border border-cyan-400 text-cyan-300' 
                : 'text-[10px] font-mono px-2 py-0.5 bg-gray-900 border border-gray-700 text-gray-400';
        }

        if (waveform) {
            if (this.isPlayingBGM) waveform.classList.add('playing');
            else waveform.classList.remove('playing');
        }

        buttons.forEach((btn, idx) => {
            if (idx === this.currentTrackIndex && this.isPlayingBGM) {
                btn.classList.add('border-cyan-400', 'text-cyan-300', 'bg-cyan-950/30');
            } else {
                btn.classList.remove('border-cyan-400', 'text-cyan-300', 'bg-cyan-950/30');
            }
        });
    }
}

// 挂载全局音频实例
window.audioEngine = new RebootAudioEngine();
