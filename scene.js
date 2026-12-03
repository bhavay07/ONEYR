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

        const starsMesh = makeParticleLayer(starCount, 125, 0.78, 0.92, starTexture);
        const bokehMesh = makeParticleLayer(bokehCount, 95, 3.1, 0.45, bokehTexture);
        const warmDustMesh = makeParticleLayer(Math.round(bokehCount * 0.45), 80, 1.85, 0.36, bokehTexture);
        scene.add(starsMesh);
        scene.add(bokehMesh);
        scene.add(warmDustMesh);

        // 3D Swirling Cosmic Spiral Love Galaxy
        const galaxyCount = 720;
        const galGeo = new THREE.BufferGeometry();
        const galPos = new Float32Array(galaxyCount * 3);
        const galCol = new Float32Array(galaxyCount * 3);
        const arms = 3;
        for (let i = 0; i < galaxyCount; i++) {
            const radius = 5 + Math.pow(Math.random(), 0.78) * 38;
            const armAngle = ((i % arms) / arms) * Math.PI * 2;
            const spinAngle = radius * 0.24;
            const scatter = (Math.random() - 0.5) * (1.2 + radius * 0.14);
            const angle = armAngle + spinAngle;

            galPos[i * 3] = Math.cos(angle) * radius + scatter;
            galPos[i * 3 + 1] = (Math.random() - 0.5) * (2.6 + radius * 0.08);
            galPos[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * (1.2 + radius * 0.14);

            const col = palette[i % palette.length];
            galCol[i * 3] = col.r;
            galCol[i * 3 + 1] = col.g;
            galCol[i * 3 + 2] = col.b;
        }
        galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
        galGeo.setAttribute('color', new THREE.BufferAttribute(galCol, 3));
        const galaxyMat = new THREE.PointsMaterial({
            size: 1.05,
            map: starTexture,
            vertexColors: true,
            transparent: true,
            opacity: 0.68,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        const galaxyMesh = new THREE.Points(galGeo, galaxyMat);
        galaxyMesh.rotation.x = 0.52;
        galaxyMesh.rotation.z = -0.22;
        galaxyMesh.position.z = -12;
        scene.add(galaxyMesh);

        // Precessing Celestial Orbital Rings
        const orbitalRings = [];
        [
            { radius: 22, color: 0xf5cba7, opacity: 0.14, rx: 1.08, ry: 0.3, rz: 0.2 },
            { radius: 30, color: 0xfb719d, opacity: 0.11, rx: -0.92, ry: 0.4, rz: -0.35 }
        ].forEach((cfg) => {
            const pts = [];
            const segments = 96;
            for (let s = 0; s < segments; s++) {
                const a = (s / segments) * Math.PI * 2;
                pts.push(new THREE.Vector3(Math.cos(a) * cfg.radius, Math.sin(a) * cfg.radius, 0));
            }
            const rGeo = new THREE.BufferGeometry().setFromPoints(pts);
            const rMat = new THREE.LineBasicMaterial({
                color: cfg.color,
                transparent: true,
                opacity: cfg.opacity,
                blending: THREE.AdditiveBlending
            });
            const ring = new THREE.LineLoop(rGeo, rMat);
            ring.rotation.set(cfg.rx, cfg.ry, cfg.rz);
            ring.position.z = -10;
            orbitalRings.push(ring);
            scene.add(ring);
        });

        // Multi-Comet Meteor Shower System
        const meteors = [0, 1, 2].map((idx) => {
            const geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, -6.5, 3.1, 0]), 3));
            const mat = new THREE.LineBasicMaterial({
                color: idx % 2 === 0 ? 0xfde8d7 : 0xfda4af,
                transparent: true,
                opacity: 0,
                blending: THREE.AdditiveBlending
            });
            const line = new THREE.Line(geo, mat);
            scene.add(line);
            return {
                line,
                mat,
                active: false,
                start: 0,
                nextAt: 1.4 + idx * 2.7,
                origin: { x: -24, y: 18, z: -16 }
            };
        });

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
            starsMesh.material.opacity = 0.78 + Math.sin(elapsed * 1.1) * 0.14;

            bokehMesh.rotation.y = -elapsed * 0.018 * motionFactor;
            bokehMesh.rotation.z = elapsed * 0.008 * motionFactor;

            warmDustMesh.rotation.y = elapsed * 0.014 * motionFactor;
            warmDustMesh.position.y = Math.sin(elapsed * 0.35) * 1.6 * motionFactor;

            galaxyMesh.rotation.y = elapsed * 0.055 * motionFactor;
            orbitalRings[0].rotation.z += 0.0018 * motionFactor;
            orbitalRings[1].rotation.z -= 0.0013 * motionFactor;

            if (!prefersReducedMotion) {
                meteors.forEach((m) => {
                    if (!m.active && elapsed > m.nextAt) {
                        m.active = true;
                        m.start = elapsed;
                        m.origin = {
                            x: -32 + Math.random() * 26,
                            y: 12 + Math.random() * 18,
                            z: -8 - Math.random() * 20
                        };
                    }
                    if (m.active) {
                        const progress = (elapsed - m.start) / 0.9;
                        if (progress >= 1) {
                            m.active = false;
                            m.mat.opacity = 0;
                            m.nextAt = elapsed + 3.5 + Math.random() * 6.5;
                        } else {
                            m.line.position.set(
                                m.origin.x + progress * 44,
                                m.origin.y - progress * 21,
                                m.origin.z
                            );
                            m.mat.opacity = Math.sin(progress * Math.PI) * 0.9;
                        }
                    }
                });
            }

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

    // ============ AMBIENT FLOATING PETALS & FIREFLIES ============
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

        const fireflyCount = Math.max(8, Math.round(count * 0.75));
        for (let i = 0; i < fireflyCount; i++) {
            const orb = document.createElement('div');
            orb.className = 'firefly-orb';
            const size = 4 + Math.random() * 6;
            orb.style.width = `${size}px`;
            orb.style.height = `${size}px`;
            orb.style.left = `${Math.random() * 100}%`;
            orb.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 140}px`);
            orb.style.animationDuration = `${11 + Math.random() * 10}s`;
            orb.style.animationDelay = `${-Math.random() * 14}s`;
            container.appendChild(orb);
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

    // ============ POINTER SPARKLE TRAIL, CURSOR HALO & STARBURST ============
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

    window.spawnCelestialRipple = function spawnCelestialRipple(x, y) {
        if (prefersReducedMotion) return;
        const ripple = document.createElement('div');
        ripple.className = 'celestial-ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 880);
    };

    window.spawnStarburst = function spawnStarburst(x, y, count = 18, glyphs = ['✦', '✧', '♥', '✨', '💫']) {
        if (prefersReducedMotion) return;
        const colors = ['#fde8d7', '#fb719d', '#f5cba7', '#c084fc', '#ffffff'];
        for (let i = 0; i < count; i++) {
            const mote = document.createElement('div');
            mote.className = 'starburst-mote';
            mote.textContent = glyphs[i % glyphs.length];
            mote.style.left = `${x}px`;
            mote.style.top = `${y}px`;
            mote.style.fontSize = `${11 + Math.random() * 14}px`;
            mote.style.color = colors[i % colors.length];
            mote.style.textShadow = '0 0 14px rgba(251, 113, 157, 0.85)';
            document.body.appendChild(mote);

            requestAnimationFrame(() => {
                const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
                const dist = 55 + Math.random() * 130;
                const tx = Math.cos(angle) * dist;
                const ty = Math.sin(angle) * dist;
                mote.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(0.15) rotate(${(Math.random() - 0.5) * 320}deg)`;
                mote.style.opacity = '0';
            });
            setTimeout(() => mote.remove(), 1150);
        }
    };

    window.initPointerTrail = function initPointerTrail() {
        if (prefersReducedMotion) return;

        // Smooth ambient aurora cursor halo for desktop mouse
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            const halo = document.createElement('div');
            halo.className = 'cursor-halo';
            document.body.appendChild(halo);

            let mouseX = window.innerWidth / 2;
            let mouseY = window.innerHeight / 2;
            let curX = mouseX;
            let curY = mouseY;
            let haloActive = false;

            document.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                mouseX = e.clientX;
                mouseY = e.clientY;
                if (!haloActive) {
                    haloActive = true;
                    halo.classList.add('active');
                }
            }, { passive: true });

            document.addEventListener('pointerleave', () => {
                haloActive = false;
                halo.classList.remove('active');
            });

            (function updateHalo() {
                curX += (mouseX - curX) * 0.12;
                curY += (mouseY - curY) * 0.12;
                halo.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
                requestAnimationFrame(updateHalo);
            })();
        }

        let lastTime = 0;
        document.addEventListener('pointermove', (e) => {
            const now = performance.now();
            if (now - lastTime < 85) return;
            if (Math.random() > 0.48) {
                lastTime = now;
                window.spawnSparkle(e.clientX, e.clientY);
            }
        }, { passive: true });
    };
})();
