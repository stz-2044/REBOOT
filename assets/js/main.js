/**
 * REBOOT ERA // 主交互与视觉动效引擎 (CORE INTERACTIVITY & AWWWARDS FX ENGINE)
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. 初始化 3D 量子粒子天穹
    if (typeof RebootQuantumScene !== 'undefined') {
        window.quantumScene = new RebootQuantumScene('webgl-canvas-container');
    }

    // 2. 初始化 CLI 终端
    if (typeof RebootCLIConsole !== 'undefined') {
        window.cliConsole = new RebootCLIConsole();
    }

    // 3. 初始化自定义磁力光标
    initCustomCursor();

    // 4. 初始化文字解密洗牌特效 (Scramble Text Reveal)
    initScrambleText();

    // 5. 初始化 3D Tilt 卡片视差
    init3DTiltCards();

    // 6. 初始化全息画廊灯箱
    initHologramLightbox();

    // 7. 初始化意识上传模拟器
    initUploadSimulator();

    // 8. 初始化母神生化解剖探针
    initBioScanner();

    // 9. 初始化彩蛋：科乐美秘籍与长按痛觉闪回
    initEasterEggs();

    // 10. 初始化新增高阶彩蛋 (2147溢出、向阳之花虚爆、K45-WOM母神解密)
    initDeepLoreEasterEggs();

    // 11. 初始化机密档案分类标签切换
    initArchiveTabs();

    // 11. 绑定所有音频微交互悬停事件
    bindAudioMicroInteractions();
});

/* ==========================================================================
   1. 自定义磁力光标 (Custom Magnetic Cursor)
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const dot = document.querySelector('.custom-cursor-dot');
    if (!cursor || !dot) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    const renderCursor = () => {
        cursorX += (mouseX - cursorX) * 0.18;
        cursorY += (mouseY - cursorY) * 0.18;
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    // 悬停放大与特定状态切换
    const hoverables = document.querySelectorAll('button, a, .interactive-hover, .gallery-card, .tilt-card, input');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('cursor-hover');
            if (el.classList.contains('text-red-500') || el.classList.contains('btn-cyber-danger')) {
                cursor.classList.add('cursor-danger');
            }
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('cursor-hover', 'cursor-danger');
        });
    });
}

/* ==========================================================================
   2. 文字解密洗牌特效 (Scramble Text Reveal)
   ========================================================================== */
function initScrambleText() {
    const chars = '!<>-_\\/[]{}—=+*^?#________0123456789';
    const scrambleElements = document.querySelectorAll('[data-scramble]');

    const runScramble = (el) => {
        const originalText = el.getAttribute('data-scramble') || el.innerText;
        let iteration = 0;
        clearInterval(el._scrambleInterval);

        el._scrambleInterval = setInterval(() => {
            el.innerText = originalText
                .split('')
                .map((char, index) => {
                    if (index < iteration) {
                        return originalText[index];
                    }
                    return chars[Math.floor(Math.random() * chars.length)];
                })
                .join('');

            if (iteration >= originalText.length) {
                clearInterval(el._scrambleInterval);
            }
            iteration += 1 / 2;
        }, 30);
    };

    scrambleElements.forEach(el => {
        el.addEventListener('mouseenter', () => runScramble(el));
    });

    // 观察进入视口自动解密一次
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                runScramble(entry.target);
            }
        });
    }, { threshold: 0.2 });

    scrambleElements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   3. 3D Tilt 卡片视差效果
   ========================================================================== */
function init3DTiltCards() {
    const cards = document.querySelectorAll('.tilt-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -12;
            const rotateY = ((x - centerX) / centerX) * 12;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });
}

/* ==========================================================================
   4. 全息画廊灯箱 (Holographic Lightbox with Filters)
   ========================================================================== */
function initHologramLightbox() {
    const lightbox = document.getElementById('hologram-lightbox');
    const lightboxImg = document.getElementById('lightbox-preview-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxMeta = document.getElementById('lightbox-meta');
    const closeBtn = document.getElementById('lightbox-close-btn');
    const filterBtns = document.querySelectorAll('.lightbox-filter-btn');

    if (!lightbox || !lightboxImg) return;

    window.openLightbox = (src, title, meta) => {
        lightboxImg.src = src;
        if (lightboxTitle) lightboxTitle.textContent = title || 'CLASSIFIED_IMAGE_FILE.RAW';
        if (lightboxMeta) lightboxMeta.textContent = meta || 'QUANTUM_RESOLUTION: 4096x2160 // DECRYPTED';
        lightbox.classList.add('active');
        if (window.audioEngine) window.audioEngine.playConfirm();
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        if (window.audioEngine) window.audioEngine.playHover();
    };

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // 滤镜切换 (正常 / 热成像 / 矩阵夜视 / 灰度)
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filterType = btn.getAttribute('data-filter');
            filterBtns.forEach(b => b.classList.remove('border-cyan-400', 'text-cyan-300', 'bg-cyan-950/40'));
            btn.classList.add('border-cyan-400', 'text-cyan-300', 'bg-cyan-950/40');

            if (filterType === 'thermal') {
                lightboxImg.style.filter = 'contrast(200%) saturate(300%) hue-rotate(180deg) invert(10%)';
            } else if (filterType === 'night') {
                lightboxImg.style.filter = 'contrast(160%) brightness(1.2) hue-rotate(85deg) sepia(100%)';
            } else if (filterType === 'mono') {
                lightboxImg.style.filter = 'grayscale(100%) contrast(150%) brightness(0.9)';
            } else {
                lightboxImg.style.filter = 'none';
            }
            if (window.audioEngine) window.audioEngine.playBeep(1100, 0.03);
        });
    });
}

/* ==========================================================================
   5. 意识上传模拟器 (Consciousness Upload Simulator)
   ========================================================================== */
function initUploadSimulator() {
    const startBtn = document.getElementById('upload-start-btn');
    const nameInput = document.getElementById('upload-name-input');
    const roleSelect = document.getElementById('upload-role-select');
    const progressBox = document.getElementById('upload-progress-box');
    const progressBar = document.getElementById('upload-progress-bar');
    const logBox = document.getElementById('upload-log-box');
    const resultCard = document.getElementById('upload-result-card');
    const resetBtn = document.getElementById('upload-reset-btn');

    if (!startBtn || !progressBox) return;

    startBtn.addEventListener('click', () => {
        const codename = (nameInput.value || 'CITIZEN_ANON').trim();
        const role = roleSelect ? roleSelect.value : 'QUANTUM_CONSCIOUSNESS';

        startBtn.disabled = true;
        startBtn.classList.add('opacity-50', 'pointer-events-none');
        progressBox.classList.remove('hidden');
        logBox.innerHTML = '';
        resultCard.classList.add('hidden');

        if (window.audioEngine) window.audioEngine.playConfirm();

        const steps = [
            { pct: 15, text: `[01/04] 正在建立与深穹界晶脉巨树神经链路... 目标主体: [${codename}]` },
            { pct: 40, text: `[02/04] 突触量子化编译中... 神经元记忆扇区读取 1,280,000,000 / 1,280,000,000` },
            { pct: 75, text: `[03/04] 剥离肉身生物载体... 灵魂数据包生成: ${role}.pkg (SHA-256 Verified)` },
            { pct: 100, text: `[04/04] 上传完毕！主体意识已永生载入地底量子集群。分配仿生终端编码: DD-${Math.floor(1000 + Math.random() * 9000)}` }
        ];

        let currentStep = 0;
        const interval = setInterval(() => {
            if (currentStep < steps.length) {
                const s = steps[currentStep];
                progressBar.style.width = `${s.pct}%`;
                const line = document.createElement('p');
                line.className = 'text-xs font-mono text-cyan-400 animate-pulse my-1';
                line.textContent = s.text;
                logBox.appendChild(line);
                logBox.scrollTop = logBox.scrollHeight;
                if (window.audioEngine) window.audioEngine.playBeep(600 + currentStep * 150, 0.04);
                currentStep++;
            } else {
                clearInterval(interval);
                setTimeout(() => {
                    // 显示生成的结果证书卡片
                    document.getElementById('res-card-name').textContent = codename;
                    document.getElementById('res-card-id').textContent = `SUBJECT_ID: DD-${Math.floor(100000 + Math.random() * 900000)}`;
                    document.getElementById('res-card-role').textContent = `ROLE: ${role}`;
                    resultCard.classList.remove('hidden');
                    if (window.audioEngine) window.audioEngine.playConfirm();
                }, 600);
            }
        }, 900);
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            startBtn.disabled = false;
            startBtn.classList.remove('opacity-50', 'pointer-events-none');
            progressBox.classList.add('hidden');
            resultCard.classList.add('hidden');
            progressBar.style.width = '0%';
            logBox.innerHTML = '';
        });
    }
}

/* ==========================================================================
   6. 母神生化解剖探针 (Bio-Scanner Inspector)
   ========================================================================== */
function initBioScanner() {
    const nodes = document.querySelectorAll('.bio-probe-node');
    const infoTitle = document.getElementById('bio-info-title');
    const infoDesc = document.getElementById('bio-info-desc');
    const infoThreat = document.getElementById('bio-info-threat');

    const probeData = {
        cocoon: {
            title: "肉茧核心 (Bio-Mechanical Cocoon)",
            threat: "EXTREME // BIO-HAZARD",
            desc: "直径达三十余米，由无数仿生肌肉纤维与量子超导电缆编织而成。角质层下包裹着旧人类服务器机柜，正以文明数据为养分孵化第二代畸变幼体。"
        },
        tentacles: {
            title: "触须传感器网络 (Sensor Tentacles)",
            threat: "HIGH // LETHAL TRAP",
            desc: "数百条粗壮触须，末端嵌有铁骸族的激光光学传感器与高压吸盘，可在黄昏时精准卷取烬民献祭的旧纪金属残片。"
        },
        slimes: {
            title: "暗红腐蚀血露 (Enzymatic Slime)",
            threat: "CRITICAL // METAL SOLVENT",
            desc: "幼体啃噬金属时分泌的暗红矿浆，能将最坚固的钛合金在数秒内熔解并渗入地壳根系，被烬民奉为赐福神圣血露。"
        },
        vesicles: {
            title: "混合浸泡囊泡 (Hybrid Gestation Vesicles)",
            threat: "HIGH // GENETIC ABERRATION",
            desc: "触手中段悬挂的半透明囊泡，浸泡着扭曲的人类骨骼与机械零件混合体，幼体在此处完成生物与芯片的共生熔铸。"
        }
    };

    nodes.forEach(node => {
        node.addEventListener('click', () => {
            const key = node.getAttribute('data-probe');
            nodes.forEach(n => n.classList.remove('ring-4', 'ring-red-500'));
            node.classList.add('ring-4', 'ring-red-500');

            if (probeData[key] && infoTitle && infoDesc && infoThreat) {
                infoTitle.textContent = probeData[key].title;
                infoThreat.textContent = `THREAT: ${probeData[key].threat}`;
                infoDesc.textContent = probeData[key].desc;
                if (window.audioEngine) window.audioEngine.playGlitchWarning();
            }
        });
    });
}

/* ==========================================================================
   7. 彩蛋：科乐美秘籍与长按痛觉闪回 (Easter Eggs)
   ========================================================================== */
function initEasterEggs() {
    // A. 科乐美秘籍 (Konami Code)
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiIndex = 0;

    window.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === konamiCode[konamiIndex].toLowerCase()) {
            konamiIndex++;
            if (konamiIndex === konamiCode.length) {
                konamiIndex = 0;
                triggerKonamiEasterEgg();
            }
        } else {
            konamiIndex = 0;
        }
    });

    function triggerKonamiEasterEgg() {
        document.body.classList.add('alert-mode');
        if (window.quantumScene) window.quantumScene.setAlertMode(true);
        if (window.audioEngine) window.audioEngine.playGlitchWarning();

        const banner = document.createElement('div');
        banner.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[9999] bg-red-950/90 border-2 border-red-500 p-8 text-center backdrop-blur-xl shadow-[0_0_50px_rgba(255,0,0,0.8)]';
        banner.innerHTML = `
            <h2 class="text-3xl md:text-5xl font-bold text-red-500 font-display glitch-text" data-text="KONAMI PROTOCOL // OVERRIDE">KONAMI PROTOCOL // OVERRIDE</h2>
            <p class="text-white font-mono text-sm mt-4">已激活全息造物主红警防御协议！</p>
            <p class="text-red-300 font-mono text-xs mt-2">"仿生人夢電子羊，電子人種機械樹。"</p>
            <button class="mt-6 btn-cyber btn-cyber-danger" onclick="this.parentElement.remove()">[ DISMISS ]</button>
        `;
        document.body.appendChild(banner);
    }

    // B. 长按痛觉闪回 (Flashback Easter Egg)
    const painTriggers = document.querySelectorAll('.trigger-flashback');
    const flashbackOverlay = document.getElementById('flashback-overlay');

    painTriggers.forEach(trigger => {
        let pressTimer = null;

        const startPress = () => {
            trigger.classList.add('text-red-500', 'scale-105');
            pressTimer = setTimeout(() => {
                if (flashbackOverlay) {
                    flashbackOverlay.classList.remove('flashback-active');
                    void flashbackOverlay.offsetWidth;
                    flashbackOverlay.classList.add('flashback-active');
                }
                if (window.audioEngine) window.audioEngine.playGlitchWarning();
                setTimeout(() => {
                    if (flashbackOverlay) flashbackOverlay.classList.remove('flashback-active');
                }, 2000);
            }, 1200);
        };

        const cancelPress = () => {
            clearTimeout(pressTimer);
            trigger.classList.remove('text-red-500', 'scale-105');
        };

        trigger.addEventListener('mousedown', startPress);
        trigger.addEventListener('mouseup', cancelPress);
        trigger.addEventListener('mouseleave', cancelPress);
        trigger.addEventListener('touchstart', startPress);
        trigger.addEventListener('touchend', cancelPress);
    });
}

/* ==========================================================================
   7.1 深度哲学与密码学彩蛋 (Deep Lore Easter Eggs)
   ========================================================================== */
function initDeepLoreEasterEggs() {
    // 1. 「2147 整数溢出」：仅当鼠标悬停时才高速递增至溢出
    const overflowBox = document.getElementById('overflow-counter-box');
    const overflowText = document.getElementById('overflow-value-text');
    const overflowBadge = document.getElementById('overflow-badge');
    
    if (overflowBox && overflowText) {
        const BASE_VALUE = 2147480000;
        const MAX_INT32 = 2147483647;
        const MIN_INT32 = -2147483648;
        let currentValue = BASE_VALUE;
        let incrementTimer = null;
        let hasOverflowed = false;

        overflowBox.addEventListener('mouseenter', () => {
            if (hasOverflowed) return;
            incrementTimer = setInterval(() => {
                currentValue += Math.floor(Math.random() * 500 + 400);
                if (currentValue >= MAX_INT32) {
                    currentValue = MIN_INT32;
                    hasOverflowed = true;
                    clearInterval(incrementTimer);
                    
                    overflowText.textContent = currentValue.toLocaleString();
                    overflowText.classList.add('text-red-400', 'animate-pulse');
                    if (overflowBadge) overflowBadge.classList.remove('hidden');
                    
                    if (window.audioEngine) window.audioEngine.playGlitchWarning();
                    
                    // 屏幕轻微瞬间故障微抖动
                    document.body.style.filter = 'invert(15%) contrast(150%)';
                    setTimeout(() => {
                        document.body.style.filter = 'none';
                    }, 250);
                } else {
                    overflowText.textContent = currentValue.toLocaleString();
                    if (window.audioEngine && Math.random() > 0.6) window.audioEngine.playBeep(1400, 0.015);
                }
            }, 35);
        });

        overflowBox.addEventListener('mouseleave', () => {
            clearInterval(incrementTimer);
            if (!hasOverflowed) {
                currentValue = BASE_VALUE;
                overflowText.textContent = BASE_VALUE.toLocaleString();
            } else {
                // 3 秒后自动重置状态
                setTimeout(() => {
                    hasOverflowed = false;
                    currentValue = BASE_VALUE;
                    overflowText.textContent = BASE_VALUE.toLocaleString();
                    overflowText.classList.remove('text-red-400', 'animate-pulse');
                    if (overflowBadge) overflowBadge.classList.add('hidden');
                }, 3000);
            }
        });
    }

    // 2. 「開出向陽的花」点击触发虚爆光晕冲击
    const sunflowerBtn = document.getElementById('sunflower-trigger');
    if (sunflowerBtn) {
        sunflowerBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.audioEngine) window.audioEngine.playConfirm();

            // 放射性白光虚爆光晕
            const flare = document.createElement('div');
            flare.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle at center, rgba(255,255,255,1) 0%, rgba(110,231,247,0.8) 40%, rgba(0,0,0,0) 80%);z-index:9999;pointer-events:none;opacity:1;transition:opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1);';
            document.body.appendChild(flare);

            setTimeout(() => {
                flare.style.opacity = '0';
                setTimeout(() => flare.remove(), 1200);
            }, 50);

            // 弹出微提示
            const toast = document.createElement('div');
            toast.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-[10000] px-4 py-2 bg-black/90 border border-cyan-300 text-cyan-200 text-xs font-mono rounded shadow-[0_0_20px_rgba(110,231,247,0.5)]';
            toast.innerHTML = '🌻 // 向阳的花：虚拟天穹坍塌，虚爆撕碎了数字草原。';
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3500);
        });
    }

    // 3. 「K45-WOM」镜像翻转为 KILLER-MOM
    const cipherMom = document.getElementById('cipher-mom-trigger');
    if (cipherMom) {
        let isFlipped = false;
        const toggleCipher = () => {
            isFlipped = !isFlipped;
            cipherMom.style.transform = 'rotateX(90deg)';
            if (window.audioEngine) window.audioEngine.playHover();
            setTimeout(() => {
                cipherMom.textContent = isFlipped ? 'KILLER-MOM' : 'K45-WOM';
                cipherMom.className = isFlipped 
                    ? 'inline-block cursor-pointer select-none text-red-500 font-bold tracking-widest transition-all' 
                    : 'inline-block cursor-pointer select-none text-red-400 hover:text-white transition-all underline decoration-dashed decoration-red-500/50 hover:decoration-solid';
                cipherMom.style.transform = 'rotateX(0deg)';
            }, 150);
        };
        cipherMom.addEventListener('click', toggleCipher);
        cipherMom.addEventListener('mouseenter', () => {
            if (!isFlipped) toggleCipher();
        });
        cipherMom.addEventListener('mouseleave', () => {
            if (isFlipped) toggleCipher();
        });
    }
}

/* ==========================================================================
   8. 机密档案标签切换 (Archive Tabs)
   ========================================================================== */
function initArchiveTabs() {
    const tabBtns = document.querySelectorAll('.archive-tab-btn');
    const tabPanels = document.querySelectorAll('.archive-tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            tabBtns.forEach(b => b.classList.remove('border-cyan-400', 'text-cyan-300', 'bg-cyan-950/40'));
            btn.classList.add('border-cyan-400', 'text-cyan-300', 'bg-cyan-950/40');

            tabPanels.forEach(panel => {
                if (panel.id === targetId) {
                    panel.classList.remove('hidden');
                } else {
                    panel.classList.add('hidden');
                }
            });

            if (window.audioEngine) window.audioEngine.playBeep(900, 0.03);
        });
    });
}

/* ==========================================================================
   9. 绑定微交互音效 (Micro Interaction Sounds)
   ========================================================================== */
function bindAudioMicroInteractions() {
    document.querySelectorAll('button, a, .interactive-hover, .tab-btn').forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (window.audioEngine) window.audioEngine.playHover();
        });
    });
}
