// Shared dreamy Three.js backdrop, ambient petals, music continuity & pointer sparkles
(function () {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ============ DREAMY THREE.JS SCENE ============
    window.initRomanticScene = function initRomanticScene(options = {}) {
        const canvas = document.getElementById('three-canvas');
        if (!canvas || typeof THREE === 'undefined') return;

        const starCount = options.starCount || 1500;
        const bokehCount = options.bokehCount || 130;
        const heartCount = options.heartCount || 22;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });

        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        camera.position.z = 38;

        // Soft circular bokeh glow sprite texture
        function createGlowTexture(innerStop, outerStop) {
            const size = 64;
            const c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            const ctx = c.getContext('2d');
            const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
            grad.addColorStop(0, innerStop);
            grad.addColorStop(0.35, outerStop);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
            const texture = new THREE.CanvasTexture(c);
            return texture;
        }

        const starTexture = createGlowTexture('rgba(255,255,255,1)', 'rgba(255,182,213,0.45)');
        const bokehTexture = createGlowTexture('rgba(255,235,220,0.85)', 'rgba(244,63,122,0.22)');

        const palette = [
            new THREE.Color(0xfb719d),
            new THREE.Color(0xf43f7a),
            new THREE.Color(0xc084fc),
            new THREE.Color(0xf5cba7),
            new THREE.Color(0xfde8d7)
        ];

        function makeParticleLayer(count, spread, size, opacity, texture) {
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);

            for (let i = 0; i < count * 3; i += 3) {
                positions[i] = (Math.random() - 0.5) * spread;
                positions[i + 1] = (Math.random() - 0.5) * spread;
                positions[i + 2] = (Math.random() - 0.5) * spread;

                const col = palette[Math.floor(Math.random() * palette.length)];
                colors[i] = col.r;
                colors[i + 1] = col.g;
                colors[i + 2] = col.b;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const mat = new THREE.PointsMaterial({
                size,
                map: texture,
                vertexColors: true,
                transparent: true,
                opacity,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });

            return new THREE.Points(geo, mat);
        }

        const starsMesh = makeParticleLayer(starCount, 125, 0.75, 0.9, starTexture);
        const bokehMesh = makeParticleLayer(bokehCount, 95, 2.8, 0.42, bokehTexture);
        scene.add(starsMesh);
        scene.add(bokehMesh);

        // Floating delicate 3D hearts
        const heartShape = new THREE.Shape();
        heartShape.moveTo(0, 0);
        heartShape.bezierCurveTo(0, -0.3, -0.6, -0.3, -0.6, 0);
        heartShape.bezierCurveTo(-0.6, 0.3, 0, 0.6, 0, 1);
        heartShape.bezierCurveTo(0, 0.6, 0.6, 0.3, 0.6, 0);
        heartShape.bezierCurveTo(0.6, -0.3, 0, -0.3, 0, 0);

        const heartGeo = new THREE.ShapeGeometry(heartShape);
        const hearts = [];

        for (let i = 0; i < heartCount; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: palette[Math.floor(Math.random() * palette.length)],
                transparent: true,
                opacity: 0.16 + Math.random() * 0.2,
                side: THREE.DoubleSide,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            const heart = new THREE.Mesh(heartGeo, mat);
            heart.position.set(
                (Math.random() - 0.5) * 72,
                (Math.random() - 0.5) * 72,
                (Math.random() - 0.5) * 60
            );
            heart.rotation.z = (Math.random() - 0.5) * 0.8;
            heart.rotation.y = Math.random() * Math.PI * 2;
            const s = 1.6 + Math.random() * 1.8;
            heart.scale.set(s, s, s);
            heart.userData = {
                baseY: heart.position.y,
                speed: 0.4 + Math.random() * 0.6,
                phase: Math.random() * Math.PI * 2,
                rotSpeed: 0.003 + Math.random() * 0.005
            };
            hearts.push(heart);
            scene.add(heart);
        }

        let targetX = 0;
        let targetY = 0;

        if (!prefersReducedMotion) {
            document.addEventListener('pointermove', (e) => {
                targetX = (e.clientX / window.innerWidth) * 2 - 1;
                targetY = -(e.clientY / window.innerHeight) * 2 + 1;
            }, { passive: true });
        }

        let rafId = null;
        const clock = new THREE.Clock();

        function animate() {
            if (document.hidden) {
                rafId = null;
                return;
            }
            rafId = requestAnimationFrame(animate);

            const elapsed = clock.getElapsedTime();
            const motionFactor = prefersReducedMotion ? 0.08 : 1;

            starsMesh.rotation.y = elapsed * 0.025 * motionFactor;
            starsMesh.rotation.x = elapsed * 0.012 * motionFactor;

            bokehMesh.rotation.y = -elapsed * 0.018 * motionFactor;
            bokehMesh.rotation.z = elapsed * 0.008 * motionFactor;

            hearts.forEach((h) => {
                h.rotation.y += h.userData.rotSpeed * motionFactor;
                h.position.y = h.userData.baseY + Math.sin(elapsed * h.userData.speed + h.userData.phase) * 1.4 * motionFactor;
            });

            camera.position.x += (targetX * 5.5 - camera.position.x) * 0.04;
            camera.position.y += (targetY * 4.5 - camera.position.y) * 0.04;
            camera.lookAt(scene.position);

            renderer.render(scene, camera);
        }

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && !rafId) {
                clock.getDelta();
                animate();
            }
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        animate();
    };

    // ============ AMBIENT FLOATING PETALS ============
    window.initAmbientPetals = function initAmbientPetals(count = 14) {
        if (prefersReducedMotion) return;
        const container = document.getElementById('petalsLayer');
        if (!container) return;

        const colors = [
            'linear-gradient(135deg, rgba(251, 113, 157, 0.55), rgba(244, 63, 122, 0.15))',
            'linear-gradient(135deg, rgba(245, 203, 167, 0.5), rgba(253, 232, 215, 0.12))',
            'linear-gradient(135deg, rgba(192, 132, 252, 0.45), rgba(251, 113, 157, 0.12))'
        ];

        for (let i = 0; i < count; i++) {
            const petal = document.createElement('div');
            petal.className = 'ambient-petal';
            const size = 8 + Math.random() * 10;
            petal.style.width = `${size}px`;
            petal.style.height = `${size * 1.25}px`;
            petal.style.left = `${Math.random() * 100}%`;
            petal.style.background = colors[i % colors.length];
            petal.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 160}px`);
            petal.style.setProperty('--spin', `${(Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 240)}deg`);
            petal.style.animationDuration = `${14 + Math.random() * 12}s`;
            petal.style.animationDelay = `${-Math.random() * 18}s`;
            container.appendChild(petal);
        }
    };

    // ============ MUSIC PLAYER WITH CONTINUITY ============
    window.initMusicPlayer = function initMusicPlayer() {
        const music = document.getElementById('bgMusic');
        const musicBtn = document.getElementById('musicBtn');
        const statusEl = document.getElementById('musicStatus');
        if (!music || !musicBtn) return null;

        let isPlaying = false;
        const savedTime = parseFloat(sessionStorage.getItem('rii_music_time') || '0');
        const shouldResume = sessionStorage.getItem('rii_music_playing') === 'true';

        if (!Number.isNaN(savedTime) && savedTime > 0) {
            music.addEventListener('loadedmetadata', () => {
                if (savedTime < music.duration) {
                    music.currentTime = savedTime;
                }
            }, { once: true });
        }

        function updateUI(playing) {
            isPlaying = playing;
            musicBtn.classList.toggle('playing', playing);
            musicBtn.setAttribute('aria-pressed', String(playing));
            if (statusEl) {
                statusEl.textContent = playing ? 'Playing' : 'Tap for music';
            }
        }

        function saveState() {
            sessionStorage.setItem('rii_music_playing', String(isPlaying));
            sessionStorage.setItem('rii_music_time', String(music.currentTime || 0));
        }

        music.volume = 0.42;

        function tryPlay() {
            return music.play().then(() => {
                updateUI(true);
                saveState();
            }).catch(() => {
                updateUI(false);
            });
        }

        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isPlaying) {
                music.pause();
                updateUI(false);
                saveState();
            } else {
                tryPlay();
            }
        });

        window.addEventListener('pagehide', saveState);
        music.addEventListener('timeupdate', () => {
            if (isPlaying) {
                sessionStorage.setItem('rii_music_time', String(music.currentTime));
            }
        });

        if (shouldResume) {
            tryPlay();
        } else {
            tryPlay();
        }

        return {
            saveState,
            ensurePlaying: () => {
                if (!isPlaying) return tryPlay();
                return Promise.resolve();
            }
        };
    };

    // ============ POINTER SPARKLE TRAIL & BURST ============
    window.spawnSparkle = function spawnSparkle(x, y, glyphs = ['✦', '♥', '✧', '✨']) {
        if (prefersReducedMotion) return;
        const el = document.createElement('div');
        el.className = 'sparkle-particle';
        el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.fontSize = `${12 + Math.random() * 10}px`;
        el.style.color = ['#fda4af', '#f5cba7', '#c084fc', '#fb719d'][Math.floor(Math.random() * 4)];
        el.style.textShadow = '0 0 12px rgba(251, 113, 157, 0.7)';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1150);
    };

    window.initPointerTrail = function initPointerTrail() {
        if (prefersReducedMotion) return;
        let lastTime = 0;
        document.addEventListener('pointermove', (e) => {
            const now = performance.now();
            if (now - lastTime < 95) return;
            if (Math.random() > 0.55) {
                lastTime = now;
                window.spawnSparkle(e.clientX, e.clientY);
            }
        }, { passive: true });
    };
})();
