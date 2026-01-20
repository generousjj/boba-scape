/**
 * Bobaland: Chunyang Roll - Particle System
 * 
 * Lightweight particle system for visual effects:
 * - Tea splashes
 * - Pearl sparkles
 * - Collection effects
 * - Jump puffs
 * - Celebration confetti
 */

class ParticleSystem {
    constructor(maxParticles = 300) {
        this.particles = [];
        this.maxParticles = maxParticles;
    }

    /**
     * Add a new particle
     */
    add(particle) {
        if (this.particles.length >= this.maxParticles) {
            // Remove oldest particle
            this.particles.shift();
        }
        this.particles.push(particle);
    }

    /**
     * Update all particles
     */
    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            // Update lifetime
            p.life -= dt;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            // Apply gravity if enabled
            if (p.gravity) {
                p.vy += p.gravity * dt;
            }

            // Apply friction if enabled
            if (p.friction) {
                p.vx *= p.friction;
                p.vy *= p.friction;
            }

            // Update position
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            // Update rotation if applicable
            if (p.rotationSpeed) {
                p.rotation = (p.rotation || 0) + p.rotationSpeed * dt;
            }

            // Update scale if applicable
            if (p.scaleDecay) {
                p.scale = Math.max(0, (p.scale || 1) - p.scaleDecay * dt);
            }
        }
    }

    /**
     * Draw all particles
     */
    draw(ctx, camera) {
        for (const p of this.particles) {
            const screenPos = camera.worldToScreen(p.x, p.y);

            // Skip if off screen
            if (screenPos.x < -50 || screenPos.x > ctx.canvas.width + 50 ||
                screenPos.y < -50 || screenPos.y > ctx.canvas.height + 50) {
                continue;
            }

            ctx.save();
            ctx.translate(screenPos.x, screenPos.y);

            if (p.rotation) {
                ctx.rotate(p.rotation);
            }

            const alpha = Math.min(1, p.life / (p.maxLife * 0.3));
            ctx.globalAlpha = alpha * (p.alpha || 1);

            const scale = p.scale || 1;

            // Draw based on particle type
            switch (p.type) {
                case 'sparkle':
                    this.drawSparkle(ctx, p, scale);
                    break;
                case 'splash':
                    this.drawSplash(ctx, p, scale);
                    break;
                case 'puff':
                    this.drawPuff(ctx, p, scale);
                    break;
                case 'confetti':
                    this.drawConfetti(ctx, p, scale);
                    break;
                case 'star':
                    this.drawStar(ctx, p, scale);
                    break;
                case 'pearl':
                    this.drawPearlParticle(ctx, p, scale);
                    break;
                default:
                    this.drawDefault(ctx, p, scale);
            }

            ctx.restore();
        }
    }

    drawSparkle(ctx, p, scale) {
        const size = p.size * scale;

        // Four-point star sparkle
        ctx.fillStyle = p.color || '#FFD700';
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.3, -size * 0.3);
        ctx.lineTo(size, 0);
        ctx.lineTo(size * 0.3, size * 0.3);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.3, size * 0.3);
        ctx.lineTo(-size, 0);
        ctx.lineTo(-size * 0.3, -size * 0.3);
        ctx.closePath();
        ctx.fill();
    }

    drawSplash(ctx, p, scale) {
        const size = p.size * scale;

        ctx.fillStyle = p.color || '#8B5E3C';
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
    }

    drawPuff(ctx, p, scale) {
        const size = p.size * scale;

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        gradient.addColorStop(0, p.color || 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
    }

    drawConfetti(ctx, p, scale) {
        const size = p.size * scale;

        ctx.fillStyle = p.color;
        ctx.fillRect(-size / 2, -size / 4, size, size / 2);
    }

    drawStar(ctx, p, scale) {
        const size = p.size * scale;
        const spikes = 5;
        const outerRadius = size;
        const innerRadius = size * 0.5;

        ctx.fillStyle = p.color || '#FFD700';
        ctx.beginPath();

        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / spikes - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();
        ctx.fill();
    }

    drawPearlParticle(ctx, p, scale) {
        const size = p.size * scale;

        const gradient = ctx.createRadialGradient(-size * 0.3, -size * 0.3, 0, 0, 0, size);
        gradient.addColorStop(0, '#6B4423');
        gradient.addColorStop(0.5, '#3D2317');
        gradient.addColorStop(1, '#1A0F0A');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();

        // Shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(-size * 0.3, -size * 0.3, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawDefault(ctx, p, scale) {
        const size = p.size * scale;
        ctx.fillStyle = p.color || '#FFF';
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * Clear all particles
     */
    clear() {
        this.particles = [];
    }

    // ==========================================
    // Effect Creators
    // ==========================================

    /**
     * Emit sparkles at position (for collecting boba)
     */
    emitCollectSparkles(x, y) {
        const count = 12;
        const colors = ['#FFD700', '#FFA500', '#FFFF00', '#DAA520'];

        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 100 + Math.random() * 150;

            this.add({
                type: 'sparkle',
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 50,
                size: 4 + Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 0.5 + Math.random() * 0.3,
                maxLife: 0.8,
                gravity: 200,
                rotationSpeed: (Math.random() - 0.5) * 10,
                scaleDecay: 1.5
            });
        }
    }

    /**
     * Emit tea splash particles
     */
    emitTeaSplash(x, y) {
        const count = 8;
        const colors = ['#8B5E3C', '#5C3D2E', '#C4956A'];

        for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;
            const speed = 150 + Math.random() * 100;

            this.add({
                type: 'splash',
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 3 + Math.random() * 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 0.4 + Math.random() * 0.3,
                maxLife: 0.7,
                gravity: 400
            });
        }
    }

    /**
     * Emit jump puff
     */
    emitJumpPuff(x, y) {
        const count = 5;

        for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.6;
            const speed = 30 + Math.random() * 40;

            this.add({
                type: 'puff',
                x: x + (Math.random() - 0.5) * 20,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 8 + Math.random() * 8,
                color: 'rgba(255, 248, 231, 0.6)',
                life: 0.3 + Math.random() * 0.2,
                maxLife: 0.5,
                scaleDecay: 3
            });
        }
    }

    /**
     * Emit landing dust
     */
    emitLandingDust(x, y) {
        const count = 6;

        for (let i = 0; i < count; i++) {
            const angle = Math.PI + (Math.random() - 0.5) * Math.PI * 0.5;
            const speed = 40 + Math.random() * 60;
            const side = i < count / 2 ? -1 : 1;

            this.add({
                type: 'puff',
                x: x + side * 10,
                y,
                vx: side * (20 + Math.random() * 30),
                vy: -20 - Math.random() * 30,
                size: 6 + Math.random() * 6,
                color: 'rgba(200, 180, 150, 0.5)',
                life: 0.25 + Math.random() * 0.15,
                maxLife: 0.4,
                scaleDecay: 2.5,
                gravity: 100
            });
        }
    }

    /**
     * Emit hazard hit particles
     */
    emitHazardHit(x, y) {
        const count = 15;
        const colors = ['#FF6B6B', '#FF4444', '#FFB6B6'];

        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 150 + Math.random() * 200;

            this.add({
                type: 'star',
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 100,
                size: 5 + Math.random() * 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 0.6 + Math.random() * 0.4,
                maxLife: 1,
                gravity: 300,
                rotationSpeed: (Math.random() - 0.5) * 15,
                scaleDecay: 1
            });
        }
    }

    /**
     * Emit celebration confetti
     */
    emitConfetti(canvasWidth, canvasHeight, camera) {
        const count = 50;
        const colors = [
            '#FF69B4', '#00FFFF', '#FFD700', '#FF6B6B',
            '#A8E6CF', '#FFB8B8', '#87CEEB', '#DDA0DD'
        ];

        for (let i = 0; i < count; i++) {
            this.add({
                type: 'confetti',
                x: camera.x + Math.random() * canvasWidth,
                y: camera.y - 50,
                vx: (Math.random() - 0.5) * 100,
                vy: 100 + Math.random() * 200,
                size: 8 + Math.random() * 8,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 3 + Math.random() * 2,
                maxLife: 5,
                gravity: 100,
                rotationSpeed: (Math.random() - 0.5) * 10,
                friction: 0.99
            });
        }
    }

    /**
     * Emit portal glow particles
     */
    emitPortalGlow(x, y, width, height) {
        if (Math.random() > 0.3) return;

        const centerX = x + width / 2;
        const centerY = y + height / 2;
        const angle = Math.random() * Math.PI * 2;
        const distance = 20 + Math.random() * 30;

        this.add({
            type: 'sparkle',
            x: centerX + Math.cos(angle) * distance,
            y: centerY + Math.sin(angle) * distance,
            vx: (Math.random() - 0.5) * 20,
            vy: -30 - Math.random() * 30,
            size: 3 + Math.random() * 3,
            color: Math.random() > 0.5 ? '#00FFFF' : '#FF69B4',
            life: 0.5 + Math.random() * 0.5,
            maxLife: 1,
            scaleDecay: 1,
            alpha: 0.8
        });
    }

    /**
     * Emit checkpoint activation particles
     */
    emitCheckpointActivate(x, y) {
        const count = 20;
        const colors = ['#00FFFF', '#FF69B4', '#FFFFFF'];

        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 80 + Math.random() * 100;

            this.add({
                type: 'sparkle',
                x,
                y: y - 30,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 50,
                size: 4 + Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 0.6 + Math.random() * 0.4,
                maxLife: 1,
                gravity: 150,
                rotationSpeed: (Math.random() - 0.5) * 8,
                scaleDecay: 1.2
            });
        }
    }

    /**
     * Emit level complete burst
     */
    emitLevelCompleteBurst(x, y) {
        // Big sparkle explosion
        const count = 30;
        const colors = ['#FFD700', '#FF69B4', '#00FFFF', '#A8E6CF'];

        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const speed = 200 + Math.random() * 300;

            this.add({
                type: 'star',
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 6 + Math.random() * 8,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1 + Math.random() * 0.5,
                maxLife: 1.5,
                gravity: 200,
                rotationSpeed: (Math.random() - 0.5) * 12,
                scaleDecay: 0.8
            });
        }

        // Pearl burst
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const speed = 100 + Math.random() * 150;

            this.add({
                type: 'pearl',
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 100,
                size: 8 + Math.random() * 6,
                life: 0.8 + Math.random() * 0.4,
                maxLife: 1.2,
                gravity: 400,
                rotationSpeed: (Math.random() - 0.5) * 6
            });
        }
    }
}

// Global particle system instance
const Particles = new ParticleSystem();
