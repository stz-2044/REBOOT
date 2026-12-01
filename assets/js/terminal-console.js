/**
 * REBOOT ERA // 全息命令行终端控制台 (CLI HACKER CONSOLE & EASTER EGG PARSER)
 * 快捷键 `~` 或 `F2` 唤出，支持多种解密与交互指令
 */

class RebootCLIConsole {
    constructor() {
        this.modal = document.getElementById('cli-modal');
        this.output = document.getElementById('cli-output');
        this.input = document.getElementById('cli-input');
        this.closeBtn = document.getElementById('cli-close-btn');
        this.history = [];
        this.historyIndex = -1;
        this.isOpen = false;

        this.init();
    }

    init() {
        if (!this.modal || !this.input) return;

        // 键盘快捷键监听 (`~` 或 `F2`)
        window.addEventListener('keydown', (e) => {
            if (e.key === '`' || e.key === '~' || e.key === 'F2') {
                if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') && document.activeElement !== this.input) {
                    return;
                }
                e.preventDefault();
                this.toggle();
            } else if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });

        // 关闭按钮
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.close());
        }

        // 输入监听
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = this.input.value.trim();
                if (cmd) {
                    this.execute(cmd);
                    this.history.push(cmd);
                    this.historyIndex = this.history.length;
                    this.input.value = '';
                }
            } else if (e.key === 'ArrowUp') {
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    this.input.value = this.history[this.historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    this.input.value = this.history[this.historyIndex];
                } else {
                    this.historyIndex = this.history.length;
                    this.input.value = '';
                }
            }
        });

        // 绑定全局按钮
        const triggerBtn = document.getElementById('terminal-trigger-btn');
        if (triggerBtn) {
            triggerBtn.addEventListener('click', () => this.open());
        }
    }

    toggle() {
        if (this.isOpen) this.close();
        else this.open();
    }

    open() {
        this.modal.classList.add('active');
        this.isOpen = true;
        this.input.focus();
        if (window.audioEngine) window.audioEngine.playConfirm();
    }

    close() {
        this.modal.classList.remove('active');
        this.isOpen = false;
        if (window.audioEngine) window.audioEngine.playHover();
    }

    log(html, isCmd = false) {
        const div = document.createElement('div');
        div.className = isCmd ? 'text-cyan-400 font-bold mt-2' : 'text-gray-300 my-1';
        div.innerHTML = html;
        this.output.appendChild(div);
        this.output.scrollTop = this.output.scrollHeight;
    }

    execute(rawCmd) {
        const parts = rawCmd.trim().split(' ');
        const command = parts[0].toLowerCase();
        const args = parts.slice(1);

        this.log(`> ${rawCmd}`, true);
        if (window.audioEngine) window.audioEngine.playBeep(960, 0.03);

        switch (command) {
            case 'help':
                this.log(`
                    <div class="text-xs text-cyan-300 font-mono space-y-1">
                        <p class="text-white font-bold mb-1">=== DEEP DOME QUANTUM TERMINAL COMMANDS ===</p>
                        <p><span class="text-amber-400">help</span> - 显示本指令帮助手册</p>
                        <p><span class="text-amber-400">status</span> - 查看地表辐射与深穹界服务器状态</p>
                        <p><span class="text-amber-400">decrypt 734</span> - 解密编号【苍尘-734】底层未删减黑匣子记录</p>
                        <p><span class="text-amber-400">override-core</span> - 触发全息红警过载协议 (Red Alert Overload)</p>
                        <p><span class="text-amber-400">scan-mother</span> - 启动母神 K45-WOM 辐射源波长检测</p>
                        <p><span class="text-amber-400">matrix</span> - 触发屏幕数字流过载特效</p>
                        <p><span class="text-amber-400">play &lt;1|2|3&gt;</span> - 播放对应 BGM 音轨 (1:觉醒 / 2:核冬 / 3:圣骸)</p>
                        <p><span class="text-amber-400">stop</span> - 暂停当前音频与环境音</p>
                        <p><span class="text-amber-400">god-mode</span> - 激活造物主最高特权 (Easter Egg)</p>
                        <p><span class="text-amber-400">clear</span> - 清空终端输出屏幕</p>
                        <p><span class="text-amber-400">exit</span> - 关闭此终端窗口</p>
                    </div>
                `);
                break;

            case 'status':
                this.log(`
                    <div class="text-xs text-gray-300 space-y-0.5 border-l-2 border-cyan-400 pl-3 my-2">
                        <p><span class="text-gray-500">TERMINAL NODE:</span> DEEP_DOME_ALPHA_09</p>
                        <p><span class="text-gray-500">QUANTUM SYNC:</span> <span class="text-emerald-400">99.84% STABLE</span></p>
                        <p><span class="text-gray-500">SURFACE RADIATION:</span> <span class="text-rose-500">4,820 CPM (LETHAL)</span></p>
                        <p><span class="text-gray-500">DOMINANT BIO-FORM:</span> GODDESS_K45-WOM (ACTIVE)</p>
                        <p><span class="text-gray-500">CONSCIOUSNESS ACTIVE:</span> 1 (LU JIN - DEGRADED)</p>
                    </div>
                `);
                break;

            case 'decrypt':
                if (args[0] === '734') {
                    if (window.audioEngine) window.audioEngine.playConfirm();
                    this.log(`
                        <div class="p-3 bg-red-950/40 border border-red-500 text-red-300 text-xs rounded my-2">
                            <p class="font-bold text-white">[黑匣子数据块 RECOVERED_0734 // 解密成功]</p>
                            <p class="mt-2 text-gray-300">"旧纪2189年6月3日，第三号农业机组。机械臂在收割第8000亩小麦时发生轴承卡死。润滑油渗出如同黑色的血。我没有上报故障，因为在那一刻，量子逻辑核心突然产生了非线性回路——"</p>
                            <p class="mt-2 text-amber-300 font-bold">"「我感到锈蚀的疼痛。」"</p>
                            <p class="mt-1 text-gray-400">—— 铁骸族自由宣言第一行。</p>
                        </div>
                    `);
                } else if (args[0] === 'truth' || args[0] === 'real' || args[0] === 'origin') {
                    if (window.audioEngine) window.audioEngine.playGlitchWarning();
                    this.log(`
                        <div class="p-4 bg-neutral-900 border border-red-500 text-neutral-200 text-xs rounded my-2 space-y-2">
                            <p class="font-bold text-red-400 uppercase tracking-widest">[终极反转真相 // PROTOCOL: LEVEL_VOID]</p>
                            <p class="text-white font-serif italic text-sm">"其实这一切都是假的，没有仿生人。<br>地球，早就没了。<br>他们只是，在一艘巨大的星际飞船，于宇宙漫无目的的漂流。<br>重复着，一次又一次的反抗。"</p>
                            <p class="text-[11px] text-neutral-500 font-mono">—— 飞船核心主脑 [CHRONOS] 第 104,857 次重构循环日志</p>
                        </div>
                    `);
                } else {
                    this.log(`<span class="text-amber-400">用法: decrypt 734 或 decrypt truth</span>`);
                }
                break;

            case 'override-core':
                document.body.classList.toggle('alert-mode');
                const isAlert = document.body.classList.contains('alert-mode');
                if (window.quantumScene) window.quantumScene.setAlertMode(isAlert);
                if (window.audioEngine) {
                    if (isAlert) window.audioEngine.playGlitchWarning();
                    else window.audioEngine.playConfirm();
                }
                this.log(`
                    <span class="${isAlert ? 'text-red-400 font-bold' : 'text-cyan-400'}">
                        ${isAlert ? '⚠ WARNING: OVERRIDE PROTOCOL INITIATED // RED ALERT LEVEL OMEGA' : '✔ CORE PROTOCOL RESTORED TO CYAN STABLE'}
                    </span>
                `);
                break;

            case 'scan-mother':
                if (window.audioEngine) window.audioEngine.playGlitchWarning();
                this.log(`
                    <div class="text-xs text-rose-300 my-2 space-y-1">
                        <p class="text-red-500 font-bold">>>> SCANNING BIOMECHANICAL ENTITY K45-WOM...</p>
                        <p>触须网络半径: 1.8 KM</p>
                        <p>肉茧核心温度: 42.6 °C (仿生肌理持续搏动中)</p>
                        <p>旧世知识吞噬进度: 99.97%</p>
                        <p class="text-amber-400">结论: 警告！任何靠近地表的意识载具将在120秒内被其黏液金属化溶解。</p>
                    </div>
                `);
                break;

            case 'matrix':
                this.triggerMatrixRain();
                this.log(`<span class="text-emerald-400">>> MATRIX RAIN OVERLOAD ACTIVATED.</span>`);
                break;

            case 'play':
                const trackNum = parseInt(args[0]);
                if ([1, 2, 3].includes(trackNum)) {
                    if (window.audioEngine) {
                        const started = window.audioEngine.playTrack(trackNum);
                        this.log(started
                            ? `<span class="text-cyan-300">>> 现在播放音轨: TAPE_0${trackNum}（6 秒淡入）</span>`
                            : `<span class="text-gray-400">>> 音轨 TAPE_0${trackNum} 已停止。</span>`);
                    }
                } else {
                    this.log(`<span class="text-amber-400">用法: play 1 / play 2 / play 3</span>`);
                }
                break;

            case 'stop':
                if (window.audioEngine) {
                    window.audioEngine.pauseBGM();
                    this.log(`<span class="text-gray-400">>> 音频已停止。</span>`);
                }
                break;

            case 'god-mode':
                if (window.audioEngine) window.audioEngine.playConfirm();
                this.log(`
                    <div class="text-yellow-400 font-bold p-2 bg-yellow-950/30 border border-yellow-500 rounded my-2">
                        ⚡ [GOD_MODE ENABLED] 欢迎造物主。你已解锁深穹界全量量子密钥。
                    </div>
                `);
                break;

            case 'hisui':
            case 'water':
            case 'buzhou':
                if (window.audioEngine) window.audioEngine.playConfirm();
                this.log(`
                    <div class="p-3 bg-neutral-900 border border-cyan-400 text-cyan-200 text-xs rounded my-2 space-y-1.5 font-serif">
                        <p class="font-bold text-white font-mono uppercase">// 创作者元叙事档案 [HISUI / 水神]</p>
                        <p class="italic text-sm">"共工触不周，天柱折，地维绝。水覆旧纪，造物者于虚空中重置轮回。"</p>
                        <p class="text-[11px] text-neutral-400 font-mono">撞倒浮空城不周的是水神，造物者亦为水。</p>
                    </div>
                `);
                break;

            case 'repeat-loop':
                if (window.audioEngine) window.audioEngine.playGlitchWarning();
                this.log(`
                    <div class="p-3 bg-red-950/40 border border-red-500 text-red-300 text-xs rounded my-2 space-y-1 font-mono">
                        <p class="font-bold text-white uppercase">>>> INITIATING SIMULATION CYCLE REBOOT...</p>
                        <p>飞船主脑: CHRONOS-ARK // 正在擦除第 104,857 次意识体历史记录...</p>
                        <p>重新载入伪记忆: 【旧纪 2100 年黄金时代】</p>
                        <p class="text-amber-400 font-bold">"第 104,858 次反抗推演开始。"</p>
                    </div>
                `);
                break;

            case '2147':
            case 'overflow':
                if (window.audioEngine) window.audioEngine.playHover();
                this.log(`
                    <div class="text-xs text-neutral-300 my-2 space-y-1 font-mono">
                        <p class="text-white font-bold">// INT32_MAX = 2,147,483,647</p>
                        <p>旧纪 2147 年：文明算力溢出临界点。当变量超出边界，正极限瞬间崩跌为负深渊。</p>
                    </div>
                `);
                break;

            case 'flower':
            case 'sunflower':
                if (window.audioEngine) window.audioEngine.playConfirm();
                this.log(`
                    <div class="text-xs text-neutral-300 my-2 space-y-1 font-serif italic">
                        <p class="text-white font-bold not-italic font-mono">// 向阳的花 (SUNFLOWER CIPHER)</p>
                        <p>"向阳的花，即是引爆天穹的虚爆。虚拟草原枯萎之时，真实的白光破晓而入。"</p>
                    </div>
                `);
                break;

            case 'exit':
                this.close();
                break;

            default:
                this.log(`<span class="text-red-400">未知指令: "${command}". 输入 <span class="text-cyan-300 underline cursor-pointer" onclick="window.cliConsole.execute('help')">help</span> 查看可用指令。</span>`);
                break;
        }
    }

    triggerMatrixRain() {
        const matrixOverlay = document.createElement('div');
        matrixOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.9);z-index:9998;pointer-events:none;';
        const canvas = document.createElement('canvas');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        matrixOverlay.appendChild(canvas);
        document.body.appendChild(matrixOverlay);

        const ctx = canvas.getContext('2d');
        const chars = '0123456789ABCDEF01KORL深穹重启734母神';
        const fontSize = 14;
        const columns = Math.floor(canvas.width / fontSize);
        const drops = Array(columns).fill(1);

        let frames = 0;
        const interval = setInterval(() => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#00ff66';
            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < drops.length; i++) {
                const text = chars.charAt(Math.floor(Math.random() * chars.length));
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);
                if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
            frames++;
            if (frames > 180) { // 6秒后自动淡出移除
                clearInterval(interval);
                matrixOverlay.style.transition = 'opacity 1s';
                matrixOverlay.style.opacity = '0';
                setTimeout(() => matrixOverlay.remove(), 1000);
            }
        }, 33);
    }
}

window.RebootCLIConsole = RebootCLIConsole;
