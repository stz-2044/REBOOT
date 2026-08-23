/**
 * REBOOT ERA // THREE.JS 3D 量子晶脉粒子天穹 (BALANCED CINEMATIC PARTICLE ENGINE)
 * 渲染兼顾深邃存在感与通透科技感的量子星尘粒子流，完美平衡背景氛围与前景原画
 */

class RebootQuantumScene {
    constructor(containerId = 'webgl-canvas-container') {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        
        this.particles = null;
        this.particleCount = 1050; // 介于第一轮(1200)与第二轮(800)之间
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
        this.scene.fog = new THREE.FogExp2(0x060709, 0.0016);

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

        // 3. Create Particle Field & Grid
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

        // 平衡色彩：纯净白 + 冰川冰蓝 + 钛银灰 + 极微弱的深空青蓝
        const colorPure = new THREE.Color(0xffffff);
        const colorIceCyan = new THREE.Color(0x6fe7f7);
        const colorTitanium = new THREE.Color(0xb0c4de);
        const colorDeep = new THREE.Color(0x2d4b68);

        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            const radius = 950 * Math.sqrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;
            const y = (Math.random() - 0.5) * 1650;

            positions[i3] = radius * Math.cos(theta);
            positions[i3 + 1] = y;
            positions[i3 + 2] = radius * Math.sin(theta) + (Math.random() - 0.5) * 450;

            scales[i] = Math.random() * 3.5 + 1.5;

            // 比例分配
            const rand = Math.random();
            let mixedColor;
            if (rand > 0.6) {
                mixedColor = colorPure.clone().lerp(colorIceCyan, Math.random() * 0.7);
            } else if (rand > 0.2) {
                mixedColor = colorTitanium.clone().lerp(colorDeep, Math.random() * 0.5);
            } else {
                mixedColor = colorIceCyan;
            }

            colors[i3] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // 生成具有核心高亮和柔和光晕的粒子纹理
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.25, 'rgba(180,240,255,0.85)');
        gradient.addColorStop(0.6, 'rgba(110,230,247,0.3)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 32, 32);

        const particleTexture = new THREE.CanvasTexture(canvas);

        const material = new THREE.PointsMaterial({
            size: 7.5,
            map: particleTexture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            vertexColors: true,
            opacity: 0.85
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    createCyberGrid() {
        const gridGeo = new THREE.PlaneGeometry(2400, 2400, 28, 28);
        const gridMat = new THREE.MeshBasicMaterial({
            color: 0x6fe7f7,
            wireframe: true,
            transparent: true,
            opacity: 0.035
        });
        this.gridMesh = new THREE.Mesh(gridGeo, gridMat);
        this.gridMesh.rotation.x = Math.PI / 2;
        this.gridMesh.position.y = -600;
        this.scene.add(this.gridMesh);
    }

    onMouseMove(event) {
        this.targetMouseX = (event.clientX - window.innerWidth / 2) * 0.35;
        this.targetMouseY = (event.clientY - window.innerHeight / 2) * 0.35;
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
        const normalIce = new THREE.Color(0x6fe7f7);
        const normalWhite = new THREE.Color(0xffffff);

        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            const targetColor = isAlert ? alertColor : (Math.random() > 0.4 ? normalWhite : normalIce);
            colors[i3] = targetColor.r;
            colors[i3 + 1] = targetColor.g;
            colors[i3 + 2] = targetColor.b;
        }
        this.particles.geometry.attributes.color.needsUpdate = true;

        if (this.gridMesh) {
            this.gridMesh.material.color.setHex(isAlert ? 0xe63946 : 0x6fe7f7);
            this.gridMesh.material.opacity = isAlert ? 0.06 : 0.035;
        }
    }

    animate() {
        this.animationFrameId = requestAnimationFrame(this.animate.bind(this));

        this.mouseX += (this.targetMouseX - this.mouseX) * 0.045;
        this.mouseY += (this.targetMouseY - this.mouseY) * 0.045;

        if (this.particles) {
            this.particles.rotation.y += this.isRedAlert ? 0.002 : 0.0006;
            this.particles.rotation.x = this.mouseY * 0.00025;
            this.particles.rotation.z = this.mouseX * 0.00018;
        }

        if (this.gridMesh) {
            this.gridMesh.position.x = -this.mouseX * 0.18;
            this.gridMesh.position.z = -this.mouseY * 0.18;
        }

        this.camera.position.x += (this.mouseX - this.camera.position.x) * 0.025;
        this.camera.position.y += (-this.mouseY - this.camera.position.y) * 0.025;
        this.camera.lookAt(this.scene.position);

        this.renderer.render(this.scene, this.camera);
    }
}

window.RebootQuantumScene = RebootQuantumScene;
