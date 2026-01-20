/**
 * Bobaland: Chunyang Roll - Physics Engine
 * 
 * Simple 2D physics for rolling ball gameplay:
 * - Circle vs AABB collision
 * - Circle vs line segment (for slopes)
 * - Gravity, friction, restitution (bounce)
 * - Moving platform support
 * - Jump with coyote time and input buffering
 */

// Physics constants
const PHYSICS = {
    // World
    gravity: 980,           // Pixels per second^2

    // Player
    playerRadius: 20,
    maxSpeed: 400,
    acceleration: 1200,
    friction: 0.92,         // Ground friction (multiplier)
    airFriction: 0.98,      // Air friction
    restitution: 0.3,       // Bounce factor

    // Jump mechanics
    jumpForce: 420,
    maxJumps: 2,            // Double jump
    coyoteTime: 120,        // ms - time after leaving platform where jump is still valid
    jumpBuffer: 120,        // ms - buffer window for jump input before landing

    // Platform-specific
    iceFriction: 0.99,      // Very slippery
    jellyRestitution: 0.8,  // Very bouncy

    // Fixed timestep
    fixedDelta: 1 / 120     // 120 physics updates per second
};

/**
 * Player physics state
 */
class PlayerPhysics {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = PHYSICS.playerRadius;

        // Ground state
        this.grounded = false;
        this.groundedLastFrame = false;
        this.groundNormal = { x: 0, y: -1 };
        this.currentPlatform = null;

        // Jump state
        this.jumpsRemaining = PHYSICS.maxJumps;
        this.lastGroundedTime = 0;
        this.jumpBufferTime = 0;
        this.hasJumpBuffered = false;

        // Rotation for visual effect
        this.rotation = 0;

        // Input
        this.inputX = 0;
        this.inputJump = false;
        this.inputJumpPressed = false;
    }

    /**
     * Set input state
     */
    setInput(inputX, inputJump) {
        const wasJumping = this.inputJump;
        this.inputX = inputX;
        this.inputJump = inputJump;
        this.inputJumpPressed = inputJump && !wasJumping;
    }

    /**
     * Reset to position
     */
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.grounded = false;
        this.jumpsRemaining = PHYSICS.maxJumps;
        this.rotation = 0;
    }

    /**
     * Fixed timestep update
     */
    update(dt, platforms, hazards, time) {
        const now = performance.now();

        // Store previous ground state
        this.groundedLastFrame = this.grounded;

        // Apply horizontal input
        if (this.inputX !== 0) {
            this.vx += this.inputX * PHYSICS.acceleration * dt;
        }

        // Apply gravity
        this.vy += PHYSICS.gravity * dt;

        // Clamp horizontal speed
        if (Math.abs(this.vx) > PHYSICS.maxSpeed) {
            this.vx = Math.sign(this.vx) * PHYSICS.maxSpeed;
        }

        // Apply friction
        const friction = this.grounded ?
            (this.currentPlatform?.type === 'ice' ? PHYSICS.iceFriction : PHYSICS.friction) :
            PHYSICS.airFriction;
        this.vx *= friction;

        // Very small velocities become 0
        if (Math.abs(this.vx) < 0.5) this.vx = 0;

        // Handle jump input
        if (this.inputJumpPressed) {
            this.jumpBufferTime = now;
            this.hasJumpBuffered = true;
        }

        // Check for buffered jump
        const canCoyoteJump = (now - this.lastGroundedTime) < PHYSICS.coyoteTime && this.jumpsRemaining === PHYSICS.maxJumps;
        const hasBufferedJump = this.hasJumpBuffered && (now - this.jumpBufferTime) < PHYSICS.jumpBuffer;

        if ((this.inputJumpPressed || hasBufferedJump) && (this.grounded || canCoyoteJump || this.jumpsRemaining > 0)) {
            this.vy = -PHYSICS.jumpForce;
            this.jumpsRemaining--;
            this.grounded = false;
            this.hasJumpBuffered = false;
            return { jumped: true };
        }

        // Update position
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Collision detection
        this.grounded = false;
        this.currentPlatform = null;

        for (const platform of platforms) {
            const collision = this.checkPlatformCollision(platform, time);
            if (collision) {
                this.resolvePlatformCollision(collision, platform);
            }
        }

        // Update grounded time
        if (this.grounded) {
            this.lastGroundedTime = now;
            this.jumpsRemaining = PHYSICS.maxJumps;
        }

        // Update rotation based on horizontal velocity
        this.rotation += this.vx * dt * 0.01;

        // Check hazard collisions
        for (const hazard of hazards) {
            if (this.checkHazardCollision(hazard, time)) {
                return { hitHazard: true, hazard };
            }
        }

        return {};
    }

    /**
     * Check collision with a platform
     */
    checkPlatformCollision(platform, time) {
        // Get platform position (accounting for movement)
        let px = platform.x;
        let py = platform.y;

        if (platform.moving) {
            if (platform.moveX) {
                px += Math.sin(time * platform.speed) * platform.moveX;
            }
            if (platform.moveY) {
                py += Math.sin(time * platform.speed) * platform.moveY;
            }
        }

        // Handle angled platforms (straw)
        if (platform.angle && platform.angle !== 0) {
            return this.checkAngledPlatformCollision(platform, px, py);
        }

        // Standard AABB vs circle
        const closestX = Math.max(px, Math.min(this.x, px + platform.width));
        const closestY = Math.max(py, Math.min(this.y, py + platform.height));

        const dx = this.x - closestX;
        const dy = this.y - closestY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.radius) {
            // Determine collision normal
            let nx = 0, ny = 0;

            if (distance > 0) {
                nx = dx / distance;
                ny = dy / distance;
            } else {
                // Player center is inside platform, push up
                ny = -1;
            }

            return {
                penetration: this.radius - distance,
                normal: { x: nx, y: ny },
                point: { x: closestX, y: closestY },
                platformX: px,
                platformY: py
            };
        }

        return null;
    }

    /**
     * Check collision with angled platform
     */
    checkAngledPlatformCollision(platform, px, py) {
        const angle = platform.angle * Math.PI / 180;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        // Transform player position to platform's local space
        const cx = px + platform.width / 2;
        const cy = py + platform.height / 2;

        const localX = cos * (this.x - cx) + sin * (this.y - cy);
        const localY = -sin * (this.x - cx) + cos * (this.y - cy);

        // Check against local AABB
        const halfW = platform.width / 2;
        const halfH = platform.height / 2;

        const closestX = Math.max(-halfW, Math.min(localX, halfW));
        const closestY = Math.max(-halfH, Math.min(localY, halfH));

        const dx = localX - closestX;
        const dy = localY - closestY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.radius) {
            // Transform normal back to world space
            let nx = 0, ny = -1;
            if (distance > 0) {
                const localNx = dx / distance;
                const localNy = dy / distance;
                nx = cos * localNx - sin * localNy;
                ny = sin * localNx + cos * localNy;
            } else {
                nx = -sin;
                ny = -cos;
            }

            return {
                penetration: this.radius - distance,
                normal: { x: nx, y: ny },
                point: { x: this.x - nx * this.radius, y: this.y - ny * this.radius },
                platformX: px,
                platformY: py
            };
        }

        return null;
    }

    /**
     * Resolve platform collision
     */
    resolvePlatformCollision(collision, platform) {
        // Push player out of platform
        this.x += collision.normal.x * collision.penetration;
        this.y += collision.normal.y * collision.penetration;

        // Check if this is a ground collision (normal pointing upward-ish)
        if (collision.normal.y < -0.5) {
            this.grounded = true;
            this.groundNormal = collision.normal;
            this.currentPlatform = platform;

            // Zero out downward velocity
            if (this.vy > 0) {
                this.vy = 0;
            }
        } else if (collision.normal.y > 0.5) {
            // Ceiling hit
            if (this.vy < 0) {
                this.vy = 0;
            }
        } else {
            // Wall hit
            // Apply bounce based on restitution
            const restitution = platform.type === 'jelly' ? PHYSICS.jellyRestitution : PHYSICS.restitution;
            this.vx = -this.vx * restitution;
        }

        // Jelly platforms bounce the player
        if (platform.type === 'jelly' && collision.normal.y < -0.5) {
            this.vy = -Math.abs(this.vy) * PHYSICS.jellyRestitution - 200;
            this.grounded = false;
            return { bounced: true };
        }
    }

    /**
     * Check hazard collision
     */
    checkHazardCollision(hazard, time) {
        switch (hazard.type) {
            case 'teaspill':
                return this.checkTeaSpillCollision(hazard);
            case 'blender':
                return this.checkBlenderCollision(hazard, time);
            case 'suction':
                this.applySuctionForce(hazard);
                return false;
            case 'rollingPearl':
                return this.checkRollingPearlCollision(hazard, time);
            default:
                return false;
        }
    }

    checkTeaSpillCollision(hazard) {
        // Tea spill affects friction but doesn't kill
        const cx = hazard.x + hazard.width / 2;
        const cy = hazard.y + hazard.height / 2;
        const dx = this.x - cx;
        const dy = this.y - cy;

        // Check if player is in the ellipse
        const rx = hazard.width / 2;
        const ry = hazard.height / 2;

        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) {
            // Apply low friction (already handled in platform logic)
            // Don't trigger hazard hit
        }
        return false;
    }

    checkBlenderCollision(hazard, time) {
        const dx = this.x - hazard.x;
        const dy = this.y - hazard.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.radius + hazard.radius * 0.8) {
            // Knock player back
            const angle = Math.atan2(dy, dx);
            this.vx = Math.cos(angle) * 400;
            this.vy = Math.sin(angle) * 400 - 200;
            return true;
        }
        return false;
    }

    applySuctionForce(hazard) {
        const dx = hazard.x - this.x;
        const dy = hazard.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < hazard.radius * 2 && distance > 0) {
            const strength = hazard.strength * (1 - distance / (hazard.radius * 2));
            this.vx += (dx / distance) * strength * PHYSICS.fixedDelta;
            this.vy += (dy / distance) * strength * PHYSICS.fixedDelta;
        }
    }

    checkRollingPearlCollision(hazard, time) {
        // Calculate current position of rolling pearl
        let hx = hazard.x;
        if (hazard.moveX) {
            hx += Math.sin(time * hazard.speed) * hazard.moveX;
        }

        const dx = this.x - hx;
        const dy = this.y - hazard.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.radius + hazard.radius) {
            // Knock player back
            const angle = Math.atan2(dy, dx);
            this.vx = Math.cos(angle) * 350;
            this.vy = Math.sin(angle) * 350 - 150;
            return true;
        }
        return false;
    }

    /**
     * Check if player fell off the world
     */
    checkFallDeath(levelHeight) {
        return this.y > levelHeight + 200;
    }

    /**
     * Check if player reached exit portal
     */
    checkExitReached(exit, portalWidth = 100, portalHeight = 80) {
        const dx = this.x - (exit.x + portalWidth / 2);
        const dy = this.y - (exit.y + portalHeight / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.radius + 30;
    }

    /**
     * Check if player collected a boba pearl
     */
    checkBobaCollision(boba, collected) {
        if (collected) return false;

        const dx = this.x - boba.x;
        const dy = this.y - boba.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.radius + 15;
    }

    /**
     * Check checkpoint reached
     */
    checkCheckpointReached(checkpoint, activated) {
        if (activated) return false;

        const dx = this.x - checkpoint.x;
        const dy = this.y - checkpoint.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < this.radius + 30;
    }
}

/**
 * Camera with smooth following
 */
class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.targetX = 0;
        this.targetY = 0;
        this.smoothing = 0.08;
    }

    /**
     * Update camera to follow target
     */
    follow(targetX, targetY, levelWidth, levelHeight) {
        // Center camera on target
        this.targetX = targetX - this.width / 2;
        this.targetY = targetY - this.height / 2;

        // Clamp to level bounds
        this.targetX = Math.max(0, Math.min(this.targetX, levelWidth - this.width));
        this.targetY = Math.max(0, Math.min(this.targetY, levelHeight - this.height));

        // Smooth interpolation
        this.x += (this.targetX - this.x) * this.smoothing;
        this.y += (this.targetY - this.y) * this.smoothing;
    }

    /**
     * Immediately snap to position
     */
    snapTo(targetX, targetY, levelWidth, levelHeight) {
        this.x = targetX - this.width / 2;
        this.y = targetY - this.height / 2;
        this.x = Math.max(0, Math.min(this.x, levelWidth - this.width));
        this.y = Math.max(0, Math.min(this.y, levelHeight - this.height));
        this.targetX = this.x;
        this.targetY = this.y;
    }

    /**
     * Resize camera viewport
     */
    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    /**
     * Transform world coordinates to screen
     */
    worldToScreen(x, y) {
        return {
            x: x - this.x,
            y: y - this.y
        };
    }

    /**
     * Check if a rectangle is visible on screen
     */
    isVisible(x, y, width, height) {
        return !(x + width < this.x ||
            x > this.x + this.width ||
            y + height < this.y ||
            y > this.y + this.height);
    }
}
