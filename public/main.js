/**
 * Bobaland: Chunyang Roll - Main Game
 * 
 * Core game loop, state management, and integration of all systems.
 */

// ============================================
// Game State
// ============================================

const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'levelComplete',
    GAME_OVER: 'gameOver',
    WIN: 'win'
};

// ============================================
// Game Class
// ============================================

class Game {
    constructor() {
        // Canvas setup
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // Game state
        this.state = GameState.MENU;
        this.currentLevel = 0;
        this.levelData = null;

        // Player
        this.player = null;
        this.camera = null;

        // Level state
        this.collectibles = [];
        this.collectedBoba = [];
        this.checkpointActive = false;
        this.checkpointPos = null;

        // Stats
        this.totalBobaCollected = 0;
        this.levelBobaCollected = 0;
        this.deaths = 0;
        this.levelStartTime = 0;
        this.levelTime = 0;
        this.totalTime = 0;
        this.sessionId = this.generateSessionId();

        // Input
        this.keys = {};
        this.mobileInput = { left: false, right: false, jump: false };

        // Timing
        this.lastTime = 0;
        this.accumulator = 0;
        this.gameTime = 0;

        // Animation time for sprites
        this.animTime = 0;

        // Initialize
        this.init();
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.showScreen('start-screen');

        // Start render loop (for menu animations)
        requestAnimationFrame(this.loop.bind(this));
    }

    setupCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.scale(dpr, dpr);

        this.canvasWidth = rect.width;
        this.canvasHeight = rect.height;

        if (this.camera) {
            this.camera.resize(this.canvasWidth, this.canvasHeight);
        }

        // Clear sprite cache on resize
        clearSpriteCache();
    }

    setupEventListeners() {
        // Keyboard
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Menu buttons
        document.getElementById('play-btn').addEventListener('click', () => this.startGame());
        document.getElementById('resume-btn').addEventListener('click', () => this.resume());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartLevel());
        document.getElementById('quit-btn').addEventListener('click', () => this.quitToMenu());
        document.getElementById('next-level-btn').addEventListener('click', () => this.nextLevel());
        document.getElementById('retry-btn').addEventListener('click', () => this.restartLevel());
        document.getElementById('play-again-btn').addEventListener('click', () => this.quitToMenu());
        document.getElementById('copy-token-btn').addEventListener('click', () => this.copyToken());

        // Mobile controls
        this.setupMobileControls();

        // Audio init on first interaction
        document.addEventListener('click', () => {
            Audio.init();
            Audio.resume();
        }, { once: true });

        document.addEventListener('touchstart', () => {
            Audio.init();
            Audio.resume();
        }, { once: true });
    }

    setupMobileControls() {
        const leftBtn = document.getElementById('mobile-left');
        const rightBtn = document.getElementById('mobile-right');
        const hopBtn = document.getElementById('mobile-hop');

        // Touch events for mobile buttons
        const setupTouch = (btn, key) => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.mobileInput[key] = true;
                Audio.resume();
            });
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.mobileInput[key] = false;
            });
            btn.addEventListener('touchcancel', (e) => {
                e.preventDefault();
                this.mobileInput[key] = false;
            });
        };

        setupTouch(leftBtn, 'left');
        setupTouch(rightBtn, 'right');
        setupTouch(hopBtn, 'jump');
    }

    onKeyDown(e) {
        this.keys[e.code] = true;

        // Prevent default for game keys
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
        }

        // State-specific keys
        if (this.state === GameState.PLAYING) {
            if (e.code === 'Escape') {
                this.pause();
            } else if (e.code === 'KeyR') {
                this.restartLevel();
            }
        } else if (this.state === GameState.PAUSED) {
            if (e.code === 'Escape') {
                this.resume();
            }
        }
    }

    onKeyUp(e) {
        this.keys[e.code] = false;
    }

    // ==========================================
    // Screen Management
    // ==========================================

    showScreen(screenId) {
        const screens = document.querySelectorAll('.screen');
        screens.forEach(s => s.classList.add('hidden'));
        document.getElementById(screenId).classList.remove('hidden');
    }

    showOverlay(overlayId) {
        document.getElementById(overlayId).classList.remove('hidden');
    }

    hideOverlay(overlayId) {
        document.getElementById(overlayId).classList.add('hidden');
    }

    // ==========================================
    // Game Flow
    // ==========================================

    startGame() {
        Audio.playClick();

        // Reset all stats
        this.currentLevel = 0;
        this.totalBobaCollected = 0;
        this.deaths = 0;
        this.totalTime = 0;
        this.sessionId = this.generateSessionId();

        this.loadLevel(0);
        this.showScreen('game-screen');
        this.state = GameState.PLAYING;
    }

    loadLevel(levelIndex) {
        this.levelData = getLevel(levelIndex);
        if (!this.levelData) {
            console.error('Level not found:', levelIndex);
            return;
        }

        // Create player at spawn
        this.player = new PlayerPhysics(
            this.levelData.spawn.x,
            this.levelData.spawn.y
        );

        // Create camera
        this.camera = new Camera(this.canvasWidth, this.canvasHeight);
        this.camera.snapTo(
            this.player.x,
            this.player.y,
            this.levelData.width,
            this.levelData.height
        );

        // Reset level state
        this.collectedBoba = new Array(this.levelData.collectibles.length).fill(false);
        this.levelBobaCollected = 0;
        this.checkpointActive = false;
        this.checkpointPos = null;
        this.levelStartTime = performance.now();
        this.levelTime = 0;

        // Clear particles
        Particles.clear();

        // Update HUD
        this.updateHUD();
    }

    restartLevel() {
        Audio.playClick();
        this.hideOverlay('pause-menu');
        this.hideOverlay('level-complete');

        if (this.checkpointActive && this.checkpointPos) {
            // Restart from checkpoint
            this.player.reset(this.checkpointPos.x, this.checkpointPos.y);
            this.camera.snapTo(
                this.player.x,
                this.player.y,
                this.levelData.width,
                this.levelData.height
            );
        } else {
            // Full restart
            this.loadLevel(this.currentLevel);
        }

        this.state = GameState.PLAYING;
    }

    nextLevel() {
        Audio.playClick();
        this.hideOverlay('level-complete');

        this.currentLevel++;

        if (this.currentLevel >= getLevelCount()) {
            // Game complete!
            this.onGameWin();
        } else {
            this.loadLevel(this.currentLevel);
            this.state = GameState.PLAYING;
        }
    }

    pause() {
        if (this.state !== GameState.PLAYING) return;

        Audio.playClick();
        this.state = GameState.PAUSED;
        this.showOverlay('pause-menu');
    }

    resume() {
        Audio.playClick();
        this.hideOverlay('pause-menu');
        this.state = GameState.PLAYING;
    }

    quitToMenu() {
        Audio.playClick();
        this.state = GameState.MENU;
        this.showScreen('start-screen');
        Particles.clear();
    }

    onPlayerDeath() {
        Audio.playFall();
        this.deaths++;

        // Emit particles at death location
        Particles.emitHazardHit(this.player.x, this.player.y);

        // Short delay then restart
        this.state = GameState.GAME_OVER;

        setTimeout(() => {
            if (this.state === GameState.GAME_OVER) {
                this.restartLevel();
            }
        }, 800);
    }

    onLevelComplete() {
        Audio.playLevelComplete();

        this.levelTime = (performance.now() - this.levelStartTime) / 1000;
        this.totalTime += this.levelTime;

        // Emit celebration particles
        Particles.emitLevelCompleteBurst(this.player.x, this.player.y);

        // Update overlay
        document.getElementById('complete-boba').textContent =
            `${this.levelBobaCollected}/${this.levelData.collectibles.length}`;
        document.getElementById('complete-time').textContent =
            this.formatTime(this.levelTime);

        this.state = GameState.LEVEL_COMPLETE;

        setTimeout(() => {
            this.showOverlay('level-complete');
        }, 500);
    }

    async onGameWin() {
        Audio.playWin();

        this.state = GameState.WIN;
        this.showScreen('win-screen');

        // Update final stats
        document.getElementById('final-boba').textContent = this.totalBobaCollected;
        document.getElementById('final-time').textContent = this.formatTime(this.totalTime);
        document.getElementById('final-deaths').textContent = this.deaths;

        // Request prize token from server
        try {
            const response = await fetch('/api/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    totalTimeMs: Math.round(this.totalTime * 1000),
                    bobaCollected: this.totalBobaCollected,
                    deaths: this.deaths,
                    levelCount: getLevelCount(),
                    sessionId: this.sessionId
                })
            });

            const data = await response.json();

            if (data.success) {
                document.getElementById('prize-token').value = data.token;
                document.getElementById('expiry-time').textContent =
                    `${data.expiryMinutes} minutes`;
            } else {
                document.getElementById('prize-token').value =
                    'Error generating token. Please ask staff for assistance.';
            }
        } catch (e) {
            console.error('Failed to get token:', e);
            document.getElementById('prize-token').value =
                'Could not connect to server. Please ask staff for assistance.';
        }

        // Start confetti
        this.startWinConfetti();
    }

    startWinConfetti() {
        // Create confetti in the DOM
        const container = document.getElementById('confetti');
        container.innerHTML = '';

        const colors = ['#FF69B4', '#00FFFF', '#FFD700', '#A8E6CF', '#FFB8B8'];

        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.animationDuration = (2 + Math.random() * 2) + 's';
            container.appendChild(confetti);
        }
    }

    copyToken() {
        const tokenArea = document.getElementById('prize-token');
        tokenArea.select();
        document.execCommand('copy');

        const btn = document.getElementById('copy-token-btn');
        btn.textContent = '✓ Copied!';
        setTimeout(() => {
            btn.textContent = '📋 Copy Token';
        }, 2000);

        Audio.playCollect();
    }

    // ==========================================
    // Game Loop
    // ==========================================

    loop(currentTime) {
        // Calculate delta time
        if (this.lastTime === 0) {
            this.lastTime = currentTime;
        }

        let dt = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // Cap delta time to prevent spiral of death
        if (dt > 0.1) dt = 0.1;

        // Update animation time
        this.animTime += dt;

        // Only update game physics when playing
        if (this.state === GameState.PLAYING) {
            this.gameTime += dt;
            this.levelTime = (currentTime - this.levelStartTime) / 1000;

            // Fixed timestep physics
            this.accumulator += dt;
            while (this.accumulator >= PHYSICS.fixedDelta) {
                this.fixedUpdate(PHYSICS.fixedDelta);
                this.accumulator -= PHYSICS.fixedDelta;
            }

            // Variable timestep updates
            this.update(dt);
        }

        // Always update particles
        Particles.update(dt);

        // Render (with interpolation factor for smooth movement)
        const alpha = this.accumulator / PHYSICS.fixedDelta;
        this.render(alpha);

        // Continue loop
        requestAnimationFrame(this.loop.bind(this));
    }

    fixedUpdate(dt) {
        if (!this.player || !this.levelData) return;

        // Get input
        const inputX = this.getInputX();
        const inputJump = this.getInputJump();

        this.player.setInput(inputX, inputJump);

        // Update player physics
        const result = this.player.update(
            dt,
            this.levelData.platforms,
            this.levelData.hazards,
            this.gameTime
        );

        // Handle physics results
        if (result.jumped) {
            Audio.playHop();
            Particles.emitJumpPuff(this.player.x, this.player.y + this.player.radius);
        }

        if (result.bounced) {
            Audio.playBounce();
        }

        if (result.hitHazard) {
            Audio.playHazard();
            Particles.emitHazardHit(this.player.x, this.player.y);
            // Knockback is handled in physics, but we might want to show feedback
        }

        // Check fall death
        if (this.player.checkFallDeath(this.levelData.height)) {
            this.onPlayerDeath();
            return;
        }

        // Check exit
        if (this.player.checkExitReached(this.levelData.exit)) {
            this.onLevelComplete();
            return;
        }

        // Check collectibles
        for (let i = 0; i < this.levelData.collectibles.length; i++) {
            if (!this.collectedBoba[i]) {
                const boba = this.levelData.collectibles[i];
                if (this.player.checkBobaCollision(boba, false)) {
                    this.collectedBoba[i] = true;
                    this.levelBobaCollected++;
                    this.totalBobaCollected++;
                    Audio.playCollect();
                    Particles.emitCollectSparkles(boba.x, boba.y);
                    this.updateHUD();
                }
            }
        }

        // Check checkpoint
        if (this.levelData.checkpoint && !this.checkpointActive) {
            if (this.player.checkCheckpointReached(this.levelData.checkpoint, false)) {
                this.checkpointActive = true;
                this.checkpointPos = { ...this.levelData.checkpoint };
                Audio.playCheckpoint();
                Particles.emitCheckpointActivate(this.checkpointPos.x, this.checkpointPos.y);
            }
        }
    }

    update(dt) {
        if (!this.camera || !this.player || !this.levelData) return;

        // Update camera
        this.camera.follow(
            this.player.x,
            this.player.y,
            this.levelData.width,
            this.levelData.height
        );

        // Emit portal particles
        if (this.levelData.exit) {
            Particles.emitPortalGlow(
                this.levelData.exit.x,
                this.levelData.exit.y,
                100, 80
            );
        }

        // Update timer HUD
        document.getElementById('timer').textContent = this.formatTime(this.levelTime);
    }

    render(alpha) {
        const ctx = this.ctx;

        // Clear canvas
        ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

        if (this.state === GameState.MENU) {
            // Menu background animation could go here
            return;
        }

        if (!this.levelData || !this.camera) return;

        // Draw background
        drawBackground(ctx, this.levelData, this.camera, this.animTime);

        // Apply camera transform
        ctx.save();
        ctx.translate(-this.camera.x, -this.camera.y);

        // Draw platforms
        for (const platform of this.levelData.platforms) {
            this.renderPlatform(ctx, platform);
        }

        // Draw hazards
        for (const hazard of this.levelData.hazards) {
            this.renderHazard(ctx, hazard);
        }

        // Draw collectibles
        for (let i = 0; i < this.levelData.collectibles.length; i++) {
            if (!this.collectedBoba[i]) {
                const boba = this.levelData.collectibles[i];
                drawBobaPearl(ctx, boba.x, boba.y, 15, this.animTime * 3 + i);
            }
        }

        // Draw checkpoint
        if (this.levelData.checkpoint) {
            drawCheckpoint(
                ctx,
                this.levelData.checkpoint.x,
                this.levelData.checkpoint.y,
                this.checkpointActive,
                this.animTime
            );
        }

        // Draw exit portal
        drawPortal(
            ctx,
            this.levelData.exit.x,
            this.levelData.exit.y,
            100, 80,
            this.animTime
        );

        // Draw player
        if (this.player) {
            drawPlayer(
                ctx,
                this.player.x,
                this.player.y,
                this.player.radius,
                this.player.rotation
            );
        }

        // Draw particles (world space)
        Particles.draw(ctx, this.camera);

        ctx.restore();
    }

    renderPlatform(ctx, platform) {
        // Calculate actual position (with movement)
        let x = platform.x;
        let y = platform.y;

        if (platform.moving) {
            if (platform.moveX) {
                x += Math.sin(this.gameTime * platform.speed) * platform.moveX;
            }
            if (platform.moveY) {
                y += Math.sin(this.gameTime * platform.speed) * platform.moveY;
            }
        }

        // Skip if not visible
        if (!this.camera.isVisible(x - 10, y - 10, platform.width + 20, platform.height + 20)) {
            return;
        }

        switch (platform.type) {
            case 'solid':
                drawSolidPlatform(ctx, x, y, platform.width, platform.height, platform.color);
                break;
            case 'cup':
                drawCupPlatform(ctx, x, y, platform.width, platform.height);
                break;
            case 'straw':
                drawStrawPlatform(ctx, x, y, platform.width, platform.height, platform.angle || 0);
                break;
            case 'ice':
                drawIcePlatform(ctx, x, y, platform.width, platform.height);
                break;
            case 'jelly':
                drawJellyPlatform(ctx, x, y, platform.width, platform.height, this.animTime * 4);
                break;
            default:
                drawSolidPlatform(ctx, x, y, platform.width, platform.height);
        }
    }

    renderHazard(ctx, hazard) {
        let x = hazard.x;

        // Handle moving hazards
        if (hazard.moveX) {
            x += Math.sin(this.gameTime * hazard.speed) * hazard.moveX;
        }

        switch (hazard.type) {
            case 'teaspill':
                drawTeaSpill(ctx, hazard.x, hazard.y, hazard.width, hazard.height);
                break;
            case 'blender':
                drawBlender(ctx, hazard.x, hazard.y, hazard.radius, this.gameTime * hazard.speed);
                break;
            case 'suction':
                drawSuction(ctx, hazard.x, hazard.y, hazard.radius, this.animTime);
                break;
            case 'rollingPearl':
                drawRollingPearl(ctx, x, hazard.y, hazard.radius, this.gameTime * hazard.speed * 3);
                break;
        }
    }

    // ==========================================
    // Input Helpers
    // ==========================================

    getInputX() {
        let x = 0;
        if (this.keys['ArrowLeft'] || this.keys['KeyA'] || this.mobileInput.left) {
            x -= 1;
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD'] || this.mobileInput.right) {
            x += 1;
        }
        return x;
    }

    getInputJump() {
        return this.keys['Space'] || this.keys['ArrowUp'] || this.keys['KeyW'] || this.mobileInput.jump;
    }

    // ==========================================
    // HUD
    // ==========================================

    updateHUD() {
        if (!this.levelData) return;

        // Level info
        document.getElementById('level-num').textContent = `Level ${this.currentLevel + 1}`;
        document.getElementById('level-name').textContent = this.levelData.name;

        // Boba count
        document.getElementById('boba-count').textContent =
            `${this.levelBobaCollected}/${this.levelData.collectibles.length}`;

        // Cup fill meter
        const totalPossible = getTotalPossibleBoba();
        const fillPercent = (this.totalBobaCollected / totalPossible) * 100;
        document.getElementById('cup-fill').style.height = `${fillPercent}%`;
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

// ============================================
// Initialize Game
// ============================================

let game;

window.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});
