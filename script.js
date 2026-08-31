// =============================================================================
// PING PONG ARCADE - MAIN SCRIPT
// Developed by pair-programming with AI assistant.
// Features:
//  - Mode 1: Synchronized Dual Rods (Solo Rally Practice)
//  - Mode 2: Independent 2-Player (P1 WASD vs P2 Arrow Keys)
//  - Ball speed / difficulty control (Easy, Medium, Hard, Insane, & Slider)
//  - Custom names displayed on rods and scoreboard
//  - Customizable target winning score (>10, e.g. 11, 15, 21)
//  - Realistic angular ball bounce physics (assisted by AI)
//  - Smooth 60 FPS requestAnimationFrame loop with multi-key state tracking
//  - Web Audio API sound effects & 2D canvas particle sparks
// =============================================================================

(function () {
    'use strict';

    // -------------------------------------------------------------------------
    // 1. DOM ELEMENTS
    // -------------------------------------------------------------------------
    const container = document.getElementById('container');
    const rod1 = document.getElementById('rod1');
    const rod2 = document.getElementById('rod2');
    const rod1Tag = document.getElementById('rod1Tag');
    const rod2Tag = document.getElementById('rod2Tag');
    const ball = document.getElementById('ball');

    // Particle FX canvas
    const fxCanvas = document.getElementById('fxCanvas');
    const ctx = fxCanvas.getContext('2d');

    // HUD Elements
    const hudModeBadge = document.getElementById('hudModeBadge');
    const hudDiffBadge = document.getElementById('hudDiffBadge');
    const soloScoreDisplay = document.getElementById('soloScoreDisplay');
    const versusScoreDisplay = document.getElementById('versusScoreDisplay');
    const currentRallyElem = document.getElementById('currentRally');
    const bestRallyElem = document.getElementById('bestRally');
    const p1ScoreLabel = document.getElementById('p1ScoreLabel');
    const p2ScoreLabel = document.getElementById('p2ScoreLabel');
    const p1ScoreElem = document.getElementById('p1Score');
    const p2ScoreElem = document.getElementById('p2Score');
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const soundIcon = document.getElementById('soundIcon');
    const pauseBtn = document.getElementById('pauseBtn');

    // Controls hints & touch buttons
    const controlsHint = document.getElementById('controlsHint');
    const hintSync = document.getElementById('hintSync');
    const hintVersus = document.getElementById('hintVersus');
    const hintP1Name = document.getElementById('hintP1Name');
    const hintP2Name = document.getElementById('hintP2Name');
    const touchP1Left = document.getElementById('touchP1Left');
    const touchP1Right = document.getElementById('touchP1Right');
    const touchP2Left = document.getElementById('touchP2Left');
    const touchP2Right = document.getElementById('touchP2Right');
    const touchServeBtn = document.getElementById('touchServeBtn');

    // Modals
    const startModal = document.getElementById('startModal');
    const pauseModal = document.getElementById('pauseModal');
    const gameOverModal = document.getElementById('gameOverModal');
    const startGameBtn = document.getElementById('startGameBtn');
    const resumeGameBtn = document.getElementById('resumeGameBtn');
    const restartMatchBtn = document.getElementById('restartMatchBtn');
    const exitToMenuBtn = document.getElementById('exitToMenuBtn');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const returnToMenuBtn = document.getElementById('returnToMenuBtn');

    // Custom Names & Settings Inputs
    const player1NameInput = document.getElementById('player1NameInput');
    const player2NameInput = document.getElementById('player2NameInput');
    const modeCards = document.querySelectorAll('.mode-card');
    const diffButtons = document.querySelectorAll('.diff-btn');
    const targetButtons = document.querySelectorAll('.target-btn');
    const customTargetWrap = document.getElementById('customTargetWrap');
    const customScoreInput = document.getElementById('customScoreInput');
    const targetScoreDisplay = document.getElementById('targetScoreDisplay');
    const ballSpeedSlider = document.getElementById('ballSpeedSlider');
    const pauseSpeedSlider = document.getElementById('pauseSpeedSlider');
    const pauseSpeedVal = document.getElementById('pauseSpeedVal');
    const speedLabelText = document.getElementById('speedLabelText');
    const targetScoreGroup = document.getElementById('targetScoreGroup');

    // Winner & Stats Elements
    const winnerHeading = document.getElementById('winnerHeading');
    const winnerSubtext = document.getElementById('winnerSubtext');
    const statScoreTitle = document.getElementById('statScoreTitle');
    const statFinalScore = document.getElementById('statFinalScore');
    const statMaxRally = document.getElementById('statMaxRally');
    const statSpeed = document.getElementById('statSpeed');
    const statTotalHits = document.getElementById('statTotalHits');

    // -------------------------------------------------------------------------
    // 2. AUDIO SYNTHESIZER (Web Audio API)
    // Lightweight synthesizer so the game doesn't depend on external audio files.
    // -------------------------------------------------------------------------
    class SoundManager {
        constructor() {
            this.audioCtx = null;
            this.muted = localStorage.getItem('pingpong_muted') === 'true';
            this.updateIcon();
        }

        initContext() {
            if (!this.audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) this.audioCtx = new AudioContextClass();
            }
            if (this.audioCtx && this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
        }

        toggleMute() {
            this.muted = !this.muted;
            localStorage.setItem('pingpong_muted', this.muted);
            this.updateIcon();
            if (!this.muted) {
                this.initContext();
                this.playTone(440, 'sine', 0.1, 0.15);
            }
        }

        updateIcon() {
            soundIcon.textContent = this.muted ? '🔇' : '🔊';
        }

        playTone(frequency, type = 'sine', duration = 0.1, volume = 0.2) {
            if (this.muted) return;
            this.initContext();
            if (!this.audioCtx) return;

            try {
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);
                gain.gain.setValueAtTime(volume, this.audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);

                osc.start();
                osc.stop(this.audioCtx.currentTime + duration);
            } catch (e) {
                // Audio safety fallback
            }
        }

        playPaddleHit(isRod1, rallyCount = 0) {
            if (this.muted) return;
            this.initContext();
            if (!this.audioCtx) return;

            try {
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                const baseFreq = isRod1 ? 440 : 330;
                const freq = baseFreq + Math.min(rallyCount * 14, 300);

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(freq * 1.4, this.audioCtx.currentTime + 0.08);

                gain.gain.setValueAtTime(0.25, this.audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.09);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);
                osc.start();
                osc.stop(this.audioCtx.currentTime + 0.09);
            } catch (e) {}
        }

        playWallBounce() {
            this.playTone(220, 'square', 0.05, 0.12);
        }

        playScorePoint() {
            if (this.muted) return;
            this.initContext();
            if (!this.audioCtx) return;

            [330, 440, 660].forEach((freq, i) => {
                setTimeout(() => {
                    this.playTone(freq, 'sine', 0.15, 0.2);
                }, i * 80);
            });
        }

        playWinFanfare() {
            if (this.muted) return;
            this.initContext();
            if (!this.audioCtx) return;

            [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
                setTimeout(() => {
                    this.playTone(freq, 'triangle', 0.24, 0.28);
                }, i * 90);
            });
        }

        playServe() {
            this.playTone(550, 'sine', 0.1, 0.18);
        }
    }

    const sound = new SoundManager();

    // -------------------------------------------------------------------------
    // 3. PARTICLE EFFECTS
    // AI helped write this lightweight 2D canvas particle spark system
    // -------------------------------------------------------------------------
    class ParticleEngine {
        constructor() {
            this.particles = [];
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }

        resize() {
            fxCanvas.width = window.innerWidth;
            fxCanvas.height = window.innerHeight;
        }

        createSparks(x, y, color, count = 16) {
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 1.5 + Math.random() * 5;
                this.particles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    radius: 2 + Math.random() * 3,
                    color: color,
                    alpha: 1,
                    decay: 0.02 + Math.random() * 0.03
                });
            }
        }

        createGoalFirework(x, y, color) {
            this.createSparks(x, y, color, 40);
        }

        updateAndRender() {
            ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.alpha -= p.decay;

                if (p.alpha <= 0) {
                    this.particles.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }
    }

    const fx = new ParticleEngine();

    // -------------------------------------------------------------------------
    // 4. GAME STATE & CONFIGURATION
    // -------------------------------------------------------------------------
    const GameState = {
        MENU: 'menu',
        PLAYING: 'playing',
        PAUSED: 'paused',
        WAITING_SERVE: 'waiting_serve',
        GAME_OVER: 'game_over'
    };

    const config = {
        mode: 'sync', // 'sync' or 'versus'
        difficulty: 'Medium',
        baseSpeed: 7,
        paddleWidth: 180,
        paddleSpeed: 9,
        targetScore: 5,
        ballRadius: 11,
        p1Name: localStorage.getItem('pingpong_p1_name') || 'Player 1',
        p2Name: localStorage.getItem('pingpong_p2_name') || 'Player 2'
    };

    const state = {
        current: GameState.MENU,
        ballX: 0,
        ballY: 0,
        ballSpeedX: 0,
        ballSpeedY: 0,
        currentRally: 0,
        maxRally: 0,
        totalHits: 0,
        p1Score: 0,
        p2Score: 0,
        servingPaddle: 2, // 1 for Top, 2 for Bottom
        lastTimestamp: 0
    };

    // Paddle positions and bounds
    const paddles = {
        p1: { x: 0, y: 90, width: 180, height: 20, minY: 70, maxY: 250 },
        p2: { x: 0, y: 0, width: 180, height: 20, minY: 0, maxY: 0 }
    };

    // Keyboard state tracking (AI suggested using a Set to handle multiple keys smoothly)
    const activeKeys = new Set();

    // High score persistence
    const STORE_BEST_RALLY = 'pingpong_best_rally';
    let storedBestRally = parseInt(localStorage.getItem(STORE_BEST_RALLY) || '0', 10);
    bestRallyElem.textContent = storedBestRally;

    // Difficulty presets
    const DIFFICULTY_PRESETS = {
        'Easy': { speed: 4, width: 220, paddleSpeed: 8 },
        'Medium': { speed: 7, width: 180, paddleSpeed: 9 },
        'Hard': { speed: 10, width: 150, paddleSpeed: 11 },
        'Insane': { speed: 14, width: 120, paddleSpeed: 13 }
    };

    // -------------------------------------------------------------------------
    // 5. CUSTOM NAMES HANDLER
    // Reads names, updates rod tags, scoreboard, and saves in localStorage
    // -------------------------------------------------------------------------
    function updatePlayerNames() {
        const p1 = player1NameInput.value.trim() || 'Player 1';
        const p2 = player2NameInput.value.trim() || 'Player 2';

        config.p1Name = p1;
        config.p2Name = p2;

        localStorage.setItem('pingpong_p1_name', config.p1Name);
        localStorage.setItem('pingpong_p2_name', config.p2Name);

        // Update tags on the rods
        rod1Tag.textContent = config.p1Name;
        rod2Tag.textContent = config.p2Name;

        // Update scoreboard labels
        p1ScoreLabel.textContent = config.p1Name.toUpperCase();
        p2ScoreLabel.textContent = config.p2Name.toUpperCase();

        // Update control hints
        hintP1Name.textContent = `${config.p1Name} (Top):`;
        hintP2Name.textContent = `${config.p2Name} (Bottom):`;
    }

    // -------------------------------------------------------------------------
    // 6. BOARD SETUP & POSITIONING
    // -------------------------------------------------------------------------
    function setupBoardPositions() {
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;

        // Rod 1 (Top)
        paddles.p1.width = config.paddleWidth;
        paddles.p1.x = (screenW - paddles.p1.width) / 2;
        paddles.p1.y = 90;
        paddles.p1.minY = 70;
        paddles.p1.maxY = Math.max(160, screenH * 0.32);

        // Rod 2 (Bottom)
        paddles.p2.width = config.paddleWidth;
        paddles.p2.x = (screenW - paddles.p2.width) / 2;
        paddles.p2.y = screenH - 40;
        paddles.p2.minY = Math.min(screenH - 180, screenH * 0.68);
        paddles.p2.maxY = screenH - 40;

        rod1.style.width = paddles.p1.width + 'px';
        rod2.style.width = paddles.p2.width + 'px';

        renderPaddles();
        resetBallToServe();
    }

    function renderPaddles() {
        rod1.style.left = paddles.p1.x + 'px';
        rod1.style.top = paddles.p1.y + 'px';
        rod2.style.left = paddles.p2.x + 'px';
        rod2.style.top = paddles.p2.y + 'px';
    }

    function resetBallToServe() {
        const targetPaddle = state.servingPaddle === 1 ? paddles.p1 : paddles.p2;

        state.ballX = targetPaddle.x + targetPaddle.width / 2;
        if (state.servingPaddle === 1) {
            state.ballY = targetPaddle.y + targetPaddle.height + config.ballRadius + 2;
        } else {
            state.ballY = targetPaddle.y - config.ballRadius - 2;
        }

        state.ballSpeedX = 0;
        state.ballSpeedY = 0;
        renderBall();
    }

    function renderBall() {
        ball.style.left = state.ballX + 'px';
        ball.style.top = state.ballY + 'px';
    }

    // -------------------------------------------------------------------------
    // 7. SERVE / LAUNCH BALL
    // -------------------------------------------------------------------------
    function serveBall() {
        if (state.current !== GameState.WAITING_SERVE) return;

        controlsHint.classList.add('faded');
        sound.playServe();

        const speed = config.baseSpeed;
        const directionY = state.servingPaddle === 1 ? 1 : -1;
        const angle = (Math.random() * 0.6 - 0.3) * Math.PI;

        state.ballSpeedX = speed * Math.sin(angle);
        state.ballSpeedY = speed * Math.cos(angle) * directionY;

        state.current = GameState.PLAYING;
    }

    // -------------------------------------------------------------------------
    // 8. GAME MODE & SPEED CONFIGURATION
    // -------------------------------------------------------------------------
    function setGameMode(mode) {
        config.mode = mode;
        modeCards.forEach(card => {
            card.classList.toggle('active', card.dataset.mode === mode);
        });

        if (mode === 'sync') {
            hudModeBadge.textContent = 'Mode: Sync';
            soloScoreDisplay.classList.remove('hidden');
            versusScoreDisplay.classList.add('hidden');
            hintSync.classList.remove('hidden');
            hintVersus.classList.add('hidden');
            targetScoreGroup.classList.add('hidden');
        } else {
            hudModeBadge.textContent = 'Mode: 2-Player';
            soloScoreDisplay.classList.add('hidden');
            versusScoreDisplay.classList.remove('hidden');
            hintSync.classList.add('hidden');
            hintVersus.classList.remove('hidden');
            targetScoreGroup.classList.remove('hidden');
        }
    }

    function setDifficulty(diffName) {
        config.difficulty = diffName;
        const preset = DIFFICULTY_PRESETS[diffName];
        if (preset) {
            config.baseSpeed = preset.speed;
            config.paddleWidth = preset.width;
            config.paddleSpeed = preset.paddleSpeed;
            ballSpeedSlider.value = preset.speed;
            pauseSpeedSlider.value = preset.speed;
            pauseSpeedVal.textContent = preset.speed;
            speedLabelText.textContent = `${diffName} (Speed ${preset.speed})`;
            hudDiffBadge.textContent = `Speed: ${diffName}`;

            diffButtons.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.name === diffName);
            });
        }
        setupBoardPositions();
    }

    function setCustomSpeed(speed) {
        config.baseSpeed = parseInt(speed, 10);
        ballSpeedSlider.value = config.baseSpeed;
        pauseSpeedSlider.value = config.baseSpeed;
        pauseSpeedVal.textContent = config.baseSpeed;
        speedLabelText.textContent = `Custom (Speed ${config.baseSpeed})`;
        hudDiffBadge.textContent = `Speed: ${config.baseSpeed}`;

        diffButtons.forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.speed, 10) === config.baseSpeed);
        });
    }

    // Handles winning points selection including numbers > 10
    function setTargetScore(score, isCustom = false) {
        config.targetScore = parseInt(score, 10) || 5;
        targetScoreDisplay.textContent = `${config.targetScore} Points`;

        targetButtons.forEach(btn => {
            if (isCustom) {
                btn.classList.toggle('active', btn.dataset.target === 'custom');
            } else {
                btn.classList.toggle('active', parseInt(btn.dataset.target, 10) === config.targetScore);
            }
        });

        if (isCustom) {
            customTargetWrap.classList.remove('hidden');
            customScoreInput.value = config.targetScore;
        } else {
            customTargetWrap.classList.add('hidden');
        }
    }

    // -------------------------------------------------------------------------
    // 9. INPUT HANDLING & PADDLE MOVEMENT
    // -------------------------------------------------------------------------
    window.addEventListener('keydown', (e) => {
        // Allow normal typing inside text inputs
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            return;
        }

        // Prevent browser page scroll on arrow keys / space
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }

        activeKeys.add(e.code);

        // Serve ball
        if ((e.code === 'Space' || e.code === 'Enter') && state.current === GameState.WAITING_SERVE) {
            serveBall();
        }

        // Pause toggle
        if (e.code === 'Escape') {
            if (state.current === GameState.PLAYING) pauseGame();
            else if (state.current === GameState.PAUSED) resumeGame();
        }
    });

    window.addEventListener('keyup', (e) => {
        activeKeys.delete(e.code);
    });

    // Touch controls helper
    function attachTouch(btn, key1, key2) {
        if (!btn) return;
        const press = (e) => { e.preventDefault(); activeKeys.add(key1); if (key2) activeKeys.add(key2); };
        const release = (e) => { e.preventDefault(); activeKeys.delete(key1); if (key2) activeKeys.delete(key2); };
        btn.addEventListener('touchstart', press, { passive: false });
        btn.addEventListener('touchend', release, { passive: false });
        btn.addEventListener('mousedown', press);
        btn.addEventListener('mouseup', release);
    }

    attachTouch(touchP1Left, 'KeyA', 'ArrowLeft');
    attachTouch(touchP1Right, 'KeyD', 'ArrowRight');
    attachTouch(touchP2Left, 'ArrowLeft', 'KeyA');
    attachTouch(touchP2Right, 'ArrowRight', 'KeyD');
    if (touchServeBtn) {
        touchServeBtn.addEventListener('click', () => {
            if (state.current === GameState.WAITING_SERVE) serveBall();
        });
    }

    function updatePaddles() {
        const screenW = window.innerWidth;
        const pSpeed = config.paddleSpeed;

        if (config.mode === 'sync') {
            // Mode 1: Synchronized movement
            const moveLeft = activeKeys.has('KeyA') || activeKeys.has('ArrowLeft');
            const moveRight = activeKeys.has('KeyD') || activeKeys.has('ArrowRight');

            if (moveLeft && !moveRight) {
                paddles.p1.x = Math.max(0, paddles.p1.x - pSpeed);
                paddles.p2.x = Math.max(0, paddles.p2.x - pSpeed);
            } else if (moveRight && !moveLeft) {
                const maxX = screenW - paddles.p1.width;
                paddles.p1.x = Math.min(maxX, paddles.p1.x + pSpeed);
                paddles.p2.x = Math.min(maxX, paddles.p2.x + pSpeed);
            }
        } else {
            // Mode 2: Independent controls
            // Player 1 (Top): WASD
            if (activeKeys.has('KeyA')) {
                paddles.p1.x = Math.max(0, paddles.p1.x - pSpeed);
            }
            if (activeKeys.has('KeyD')) {
                paddles.p1.x = Math.min(screenW - paddles.p1.width, paddles.p1.x + pSpeed);
            }
            if (activeKeys.has('KeyW')) {
                paddles.p1.y = Math.max(paddles.p1.minY, paddles.p1.y - pSpeed * 0.75);
            }
            if (activeKeys.has('KeyS')) {
                paddles.p1.y = Math.min(paddles.p1.maxY, paddles.p1.y + pSpeed * 0.75);
            }

            // Player 2 (Bottom): Arrow Keys
            if (activeKeys.has('ArrowLeft')) {
                paddles.p2.x = Math.max(0, paddles.p2.x - pSpeed);
            }
            if (activeKeys.has('ArrowRight')) {
                paddles.p2.x = Math.min(screenW - paddles.p2.width, paddles.p2.x + pSpeed);
            }
            if (activeKeys.has('ArrowUp')) {
                paddles.p2.y = Math.max(paddles.p2.minY, paddles.p2.y - pSpeed * 0.75);
            }
            if (activeKeys.has('ArrowDown')) {
                paddles.p2.y = Math.min(paddles.p2.maxY, paddles.p2.y + pSpeed * 0.75);
            }
        }

        renderPaddles();

        // While waiting for serve, keep ball positioned with the paddle
        if (state.current === GameState.WAITING_SERVE) {
            resetBallToServe();
        }
    }

    // -------------------------------------------------------------------------
    // 10. BALL PHYSICS & ANGULAR DEFLECTION
    // AI helped write the angle calculation based on hit offset from paddle center
    // -------------------------------------------------------------------------
    function updateBall() {
        if (state.current !== GameState.PLAYING) return;

        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        const radius = config.ballRadius;

        state.ballX += state.ballSpeedX;
        state.ballY += state.ballSpeedY;

        // Side Wall Collisions
        if (state.ballX - radius <= 0) {
            state.ballX = radius;
            state.ballSpeedX = Math.abs(state.ballSpeedX);
            sound.playWallBounce();
            fx.createSparks(state.ballX, state.ballY, '#00d2ff', 8);
        } else if (state.ballX + radius >= screenW) {
            state.ballX = screenW - radius;
            state.ballSpeedX = -Math.abs(state.ballSpeedX);
            sound.playWallBounce();
            fx.createSparks(state.ballX, state.ballY, '#ff2a70', 8);
        }

        // Rod 1 Collision (Top)
        const p1 = paddles.p1;
        const hitsP1X = state.ballX + radius >= p1.x && state.ballX - radius <= p1.x + p1.width;
        const hitsP1Y = (state.ballY - radius <= p1.y + p1.height) && (state.ballY - radius >= p1.y - 10) && state.ballSpeedY < 0;

        if (hitsP1X && hitsP1Y) {
            handleBounce(p1, 1);
        }

        // Rod 2 Collision (Bottom)
        const p2 = paddles.p2;
        const hitsP2X = state.ballX + radius >= p2.x && state.ballX - radius <= p2.x + p2.width;
        const hitsP2Y = (state.ballY + radius >= p2.y) && (state.ballY + radius <= p2.y + p2.height + 10) && state.ballSpeedY > 0;

        if (hitsP2X && hitsP2Y) {
            handleBounce(p2, -1);
        }

        // Goal Check
        if (state.ballY + radius < 0) {
            handleScore(2); // Rod 1 missed -> Player 2 scores
        } else if (state.ballY - radius > screenH) {
            handleScore(1); // Rod 2 missed -> Player 1 scores
        }

        renderBall();
    }

    // Angular deflection math
    function handleBounce(paddle, normalY) {
        state.currentRally++;
        state.totalHits++;
        if (state.currentRally > state.maxRally) {
            state.maxRally = state.currentRally;
        }

        currentRallyElem.textContent = state.currentRally;

        // Dynamic volley acceleration (up to +40% speed boost)
        const rallyBoost = Math.min(state.currentRally * 0.15, 6);
        const currentSpeed = config.baseSpeed + rallyBoost;

        // Offset from paddle center: -1 (left) to +1 (right)
        const paddleCenter = paddle.x + paddle.width / 2;
        const hitOffset = Math.max(-1, Math.min(1, (state.ballX - paddleCenter) / (paddle.width / 2)));

        // Max bounce angle: ~56 degrees
        const maxAngle = Math.PI / 3.2;
        const deflectionAngle = hitOffset * maxAngle;

        state.ballSpeedX = currentSpeed * Math.sin(deflectionAngle);
        state.ballSpeedY = currentSpeed * Math.cos(deflectionAngle) * normalY;

        const color = normalY > 0 ? '#00d2ff' : '#ff2a70';
        sound.playPaddleHit(normalY > 0, state.currentRally);
        fx.createSparks(state.ballX, state.ballY, color, 18);
    }

    // -------------------------------------------------------------------------
    // 11. SCORING & GAME OVER
    // -------------------------------------------------------------------------
    function handleScore(scorer) {
        sound.playScorePoint();
        const scoreColor = scorer === 1 ? '#00d2ff' : '#ff2a70';
        fx.createGoalFirework(state.ballX, state.ballY, scoreColor);

        if (config.mode === 'sync') {
            // Solo Mode: Rally finished
            if (state.currentRally > storedBestRally) {
                storedBestRally = state.currentRally;
                localStorage.setItem(STORE_BEST_RALLY, storedBestRally);
                bestRallyElem.textContent = storedBestRally;
            }

            state.servingPaddle = scorer === 1 ? 2 : 1;
            showGameOver(`RALLY ENDED`, `Highest rally streak: ${state.currentRally}`);
        } else {
            // 2-Player Mode: Point awarded
            if (scorer === 1) {
                state.p1Score++;
                p1ScoreElem.textContent = state.p1Score;
                state.servingPaddle = 2;
            } else {
                state.p2Score++;
                p2ScoreElem.textContent = state.p2Score;
                state.servingPaddle = 1;
            }

            // Check winning condition with custom target points
            if (state.p1Score >= config.targetScore) {
                showGameOver(`${config.p1Name.toUpperCase()} WINS!`, `${config.p1Name} won the match with ${state.p1Score} points!`);
            } else if (state.p2Score >= config.targetScore) {
                showGameOver(`${config.p2Name.toUpperCase()} WINS!`, `${config.p2Name} won the match with ${state.p2Score} points!`);
            } else {
                state.current = GameState.WAITING_SERVE;
                state.currentRally = 0;
                currentRallyElem.textContent = 0;
                controlsHint.classList.remove('faded');
                resetBallToServe();
            }
        }
    }

    function showGameOver(title, subtitle) {
        state.current = GameState.GAME_OVER;
        sound.playWinFanfare();

        winnerHeading.textContent = title;
        winnerSubtext.textContent = subtitle;

        if (config.mode === 'sync') {
            statScoreTitle.textContent = 'FINAL RALLY';
            statFinalScore.textContent = state.currentRally;
        } else {
            statScoreTitle.textContent = 'FINAL SCORE';
            statFinalScore.textContent = `${state.p1Score} - ${state.p2Score}`;
        }

        statMaxRally.textContent = state.maxRally;
        statSpeed.textContent = config.baseSpeed;
        statTotalHits.textContent = state.totalHits;

        gameOverModal.classList.add('active');
    }

    // -------------------------------------------------------------------------
    // 12. MATCH CONTROLS (START, PAUSE, RESUME)
    // -------------------------------------------------------------------------
    function startMatch() {
        updatePlayerNames();

        startModal.classList.remove('active');
        pauseModal.classList.remove('active');
        gameOverModal.classList.remove('active');

        state.currentRally = 0;
        state.maxRally = 0;
        state.totalHits = 0;
        state.p1Score = 0;
        state.p2Score = 0;
        state.servingPaddle = 2;

        currentRallyElem.textContent = 0;
        p1ScoreElem.textContent = 0;
        p2ScoreElem.textContent = 0;

        setupBoardPositions();
        controlsHint.classList.remove('faded');
        state.current = GameState.WAITING_SERVE;
    }

    function pauseGame() {
        if (state.current !== GameState.PLAYING && state.current !== GameState.WAITING_SERVE) return;
        state.current = GameState.PAUSED;
        pauseModal.classList.add('active');
    }

    function resumeGame() {
        pauseModal.classList.remove('active');
        state.current = state.ballSpeedX === 0 && state.ballSpeedY === 0 ? GameState.WAITING_SERVE : GameState.PLAYING;
    }

    function goToMainMenu() {
        pauseModal.classList.remove('active');
        gameOverModal.classList.remove('active');
        startModal.classList.add('active');
        state.current = GameState.MENU;
        setupBoardPositions();
    }

    // -------------------------------------------------------------------------
    // 13. ANIMATION LOOP
    // -------------------------------------------------------------------------
    function mainLoop(timestamp) {
        if (!state.lastTimestamp) state.lastTimestamp = timestamp;

        updatePaddles();
        updateBall();
        fx.updateAndRender();

        state.lastTimestamp = timestamp;
        requestAnimationFrame(mainLoop);
    }

    // -------------------------------------------------------------------------
    // 14. EVENT LISTENERS
    // -------------------------------------------------------------------------
    function initListeners() {
        // Names live typing
        player1NameInput.value = config.p1Name;
        player2NameInput.value = config.p2Name;
        player1NameInput.addEventListener('input', updatePlayerNames);
        player2NameInput.addEventListener('input', updatePlayerNames);

        // Sound & Pause
        soundToggleBtn.addEventListener('click', () => sound.toggleMute());
        pauseBtn.addEventListener('click', () => {
            if (state.current === GameState.PLAYING) pauseGame();
            else if (state.current === GameState.PAUSED) resumeGame();
        });

        // Mode cards
        modeCards.forEach(card => {
            card.addEventListener('click', () => {
                setGameMode(card.dataset.mode);
            });
        });

        // Difficulty presets
        diffButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                setDifficulty(btn.dataset.name);
            });
        });

        // Winning target points selector
        targetButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.dataset.target === 'custom') {
                    setTargetScore(customScoreInput.value, true);
                } else {
                    setTargetScore(btn.dataset.target, false);
                }
            });
        });

        // Custom Score Input
        customScoreInput.addEventListener('input', (e) => {
            let val = parseInt(e.target.value, 10);
            if (isNaN(val) || val < 1) val = 1;
            if (val > 100) val = 100;
            config.targetScore = val;
            targetScoreDisplay.textContent = `${config.targetScore} Points`;
        });

        // Speed sliders
        ballSpeedSlider.addEventListener('input', (e) => setCustomSpeed(e.target.value));
        pauseSpeedSlider.addEventListener('input', (e) => setCustomSpeed(e.target.value));

        // Action Buttons
        startGameBtn.addEventListener('click', () => {
            sound.initContext();
            startMatch();
        });

        resumeGameBtn.addEventListener('click', resumeGame);
        restartMatchBtn.addEventListener('click', startMatch);
        exitToMenuBtn.addEventListener('click', goToMainMenu);
        playAgainBtn.addEventListener('click', startMatch);
        returnToMenuBtn.addEventListener('click', goToMainMenu);

        // Click court to serve
        container.addEventListener('click', (e) => {
            if (state.current === GameState.WAITING_SERVE && !e.target.closest('.modal-overlay') && !e.target.closest('#hud')) {
                serveBall();
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            setupBoardPositions();
        });
    }

    // -------------------------------------------------------------------------
    // 15. INITIALIZATION
    // -------------------------------------------------------------------------
    function init() {
        initListeners();
        updatePlayerNames();
        setGameMode('sync');
        setDifficulty('Medium');
        setTargetScore(5);
        setupBoardPositions();
        requestAnimationFrame(mainLoop);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
