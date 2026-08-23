/**
 * REBOOT ERA // THREE.JS 3D 量子晶脉与微光粒子天穹 (CINEMATIC STARFIELD SCENE)
 * 渲染深邃极简星云尘埃，作为背景氛围底衬，衬托高清概念艺术图
 */

class RebootQuantumScene {
    constructor(containerId = 'webgl-canvas-container') {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        
        this.particles = null;
        this.particleCount = 800; // 适当收敛密度
        this.gridMesh = null;

        this.mouseX = 0;
        this.mouseY = 0;
        this.targetMouseX = 0;
        this.targetMouseY = 0;

        this.isRedAlert = false;
        this.animationFrameId = null;

        this.init();
    }

    init() {
        if (typeof THREE === 'undefined') {
            console.warn('Three.js not loaded. Skipping 3D neural scene.');
            return;
        }

        // 1. Scene & Camera
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x060709, 0.0015);

        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            1,
            3000
        );
        this.camera.position.z = 800;

        // 2. Renderer
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        // 3. Create Particle Field & Minimal Grid
        this.createNeuralParticles();
        this.createCyberGrid();

        // 4. Listeners
        window.addEventListener('resize', this.onWindowResize.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));

        // 5. Start Loop
        this.animate();
    }

    createNeuralParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleCount * 3);
        const scales = new Float32Array(this.particleCount);
        const colors = new Float32Array(this.particleCount * 3);

        const color1 = new THREE.Color(0xffffff); // 纯白
        const color2 = new THREE.Color(0x8a99a8); // 钛银灰
        const color3 = new THREE.Color(0x475569); // 深灰

        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            const radius = 900 * Math.sqrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;
            const y = (Math.random() - 0.5) * 1600;

            positions[i3] = radius * Math.cos(theta);
            positions[i3 + 1] = y;
            positions[i3 + 2] = radius * Math.sin(theta) + (Math.random() - 0.5) * 400;

            scales[i] = Math.random() * 3 + 1.2;

            // 优雅黑白灰微光渐变
            const mixedColor = Math.random() > 0.4 ? color1.clone().lerp(color2, Math.random()) : color3;
            colors[i3] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // 柔和微光粒子
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.3, 'rgba(255,255,255,0.6)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 32, 32);

        const particleTexture = new THREE.CanvasTexture(canvas);

        const material = new THREE.PointsMaterial({
            size: 6,
            map: particleTexture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            vertexColors: true,
            opacity: 0.65
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    createCyberGrid() {
        const gridGeo = new THREE.PlaneGeometry(2400, 2400, 24, 24);
        const gridMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            wireframe: true,
            transparent: true,
            opacity: 0.02
        });
        this.gridMesh = new THREE.Mesh(gridGeo, gridMat);
        this.gridMesh.rotation.x = Math.PI / 2;
        this.gridMesh.position.y = -600;
        this.scene.add(this.gridMesh);
    }

    onMouseMove(event) {
        this.targetMouseX = (event.clientX - window.innerWidth / 2) * 0.3;
        this.targetMouseY = (event.clientY - window.innerHeight / 2) * 0.3;
    }

    onWindowResize() {
        if (!this.camera || !this.renderer) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    setAlertMode(isAlert) {
        this.isRedAlert = isAlert;
        if (!this.particles) return;

        const colors = this.particles.geometry.attributes.color.array;
        const alertColor = new THREE.Color(0xe63946);
        const normalColor = new THREE.Color(0xffffff);

        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            const targetColor = isAlert ? alertColor : (Math.random() > 0.3 ? normalColor : new THREE.Color(0x8a99a8));
            colors[i3] = targetColor.r;
            colors[i3 + 1] = targetColor.g;
            colors[i3 + 2] = targetColor.b;
        }
        this.particles.geometry.attributes.color.needsUpdate = true;

        if (this.gridMesh) {
            this.gridMesh.material.color.setHex(isAlert ? 0xe63946 : 0xffffff);
            this.gridMesh.material.opacity = isAlert ? 0.05 : 0.02;
        }
    }

    animate() {
        this.animationFrameId = requestAnimationFrame(this.animate.bind(this));

        this.mouseX += (this.targetMouseX - this.mouseX) * 0.04;
        this.mouseY += (this.targetMouseY - this.mouseY) * 0.04;

        if (this.particles) {
            this.particles.rotation.y += this.isRedAlert ? 0.0015 : 0.0004;
            this.particles.rotation.x = this.mouseY * 0.0002;
            this.particles.rotation.z = this.mouseX * 0.00015;
        }

        if (this.gridMesh) {
            this.gridMesh.position.x = -this.mouseX * 0.15;
            this.gridMesh.position.z = -this.mouseY * 0.15;
        }

        this.camera.position.x += (this.mouseX - this.camera.position.x) * 0.02;
        this.camera.position.y += (-this.mouseY - this.camera.position.y) * 0.02;
        this.camera.lookAt(this.scene.position);

        this.renderer.render(this.scene, this.camera);
    }
}

window.RebootQuantumScene = RebootQuantumScene;
