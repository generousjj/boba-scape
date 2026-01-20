/**
 * Bobaland: Chunyang Roll - Sprite Drawing System
 * 
 * All game art is drawn procedurally using Canvas API.
 * Uses offscreen canvas caching for performance.
 * 
 * Style Guide:
 * - Warm tea browns, creamy milk tones
 * - Rounded, pillowy shapes with thick subtle outlines
 * - Highlights and simple shading gradients
 * - Consistent "boba-cute" aesthetic
 */

// Color palette
const COLORS = {
    // Tea/Brown tones
    teaDark: '#2D1810',
    teaBrown: '#5C3D2E',
    teaMedium: '#8B5E3C',
    teaLight: '#C4956A',

    // Cream/Milk
    cream: '#FFF8E7',
    creamDark: '#F5E6D3',
    milkTea: '#E8D4B8',

    // Pearls
    pearlDark: '#1A0F0A',
    pearlBrown: '#3D2317',
    pearlHighlight: '#6B4423',
    pearlShine: '#8B6914',

    // Accents
    mint: '#A8E6CF',
    pink: '#FFB8B8',
    sky: '#87CEEB',
    caramel: '#DAA520',
    honey: '#F4A460',

    // Special
    neonPink: '#FF69B4',
    neonCyan: '#00FFFF',

    // Ice
    iceLight: '#E8F4FC',
    iceMedium: '#C5E3F6',
    iceDark: '#9ED0ED',
    iceHighlight: '#FFFFFF',

    // Jelly
    jellyPink: '#FFB6C1',
    jellyHighlight: '#FFD1DC',
    jellyShadow: '#FF8FA3',

    // Straw
    strawOrange: '#FF6B35',
    strawStripe: '#FFFFFF',

    // Blender
    blenderMetal: '#B8B8B8',
    blenderBlade: '#8A8A8A',
    blenderDanger: '#FF4444'
};

// Sprite cache for performance
const spriteCache = new Map();

/**
 * Get or create cached sprite
 */
function getCachedSprite(key, width, height, drawFunction) {
    const cacheKey = `${key}_${width}_${height}`;

    if (!spriteCache.has(cacheKey)) {
        const offscreen = document.createElement('canvas');
        offscreen.width = width;
        offscreen.height = height;
        const ctx = offscreen.getContext('2d');
        drawFunction(ctx, width, height);
        spriteCache.set(cacheKey, offscreen);
    }

    return spriteCache.get(cacheKey);
}

/**
 * Clear sprite cache (call on resize)
 */
function clearSpriteCache() {
    spriteCache.clear();
}

// ============================================
// PLAYER - Tapioca Pearl Ball
// ============================================

function drawPlayer(ctx, x, y, radius, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Main pearl body
    const gradient = ctx.createRadialGradient(
        -radius * 0.3, -radius * 0.3, 0,
        0, 0, radius
    );
    gradient.addColorStop(0, COLORS.pearlHighlight);
    gradient.addColorStop(0.4, COLORS.pearlBrown);
    gradient.addColorStop(1, COLORS.pearlDark);

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Outer glow/rim
    ctx.strokeStyle = COLORS.pearlDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top shine highlight
    ctx.beginPath();
    ctx.ellipse(-radius * 0.25, -radius * 0.35, radius * 0.4, radius * 0.25, -0.3, 0, Math.PI * 2);
    const shineGradient = ctx.createRadialGradient(
        -radius * 0.25, -radius * 0.35, 0,
        -radius * 0.25, -radius * 0.35, radius * 0.4
    );
    shineGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
    shineGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shineGradient;
    ctx.fill();

    // Small sparkle
    ctx.beginPath();
    ctx.arc(-radius * 0.4, -radius * 0.5, radius * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();

    // Face - cute eyes
    const eyeOffset = radius * 0.2;
    const eyeY = -radius * 0.1;
    const eyeRadius = radius * 0.12;

    // Left eye
    ctx.beginPath();
    ctx.arc(-eyeOffset, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-eyeOffset - eyeRadius * 0.3, eyeY - eyeRadius * 0.3, eyeRadius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF';
    ctx.fill();

    // Right eye
    ctx.beginPath();
    ctx.arc(eyeOffset, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeOffset - eyeRadius * 0.3, eyeY - eyeRadius * 0.3, eyeRadius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF';
    ctx.fill();

    // Blush marks
    ctx.beginPath();
    ctx.ellipse(-radius * 0.45, radius * 0.15, radius * 0.12, radius * 0.08, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 150, 150, 0.5)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(radius * 0.45, radius * 0.15, radius * 0.12, radius * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// ============================================
// PLATFORMS
// ============================================

function drawSolidPlatform(ctx, x, y, width, height, color = COLORS.teaBrown) {
    ctx.save();

    const radius = Math.min(height * 0.4, 15);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    roundRect(ctx, x + 3, y + 3, width, height, radius);
    ctx.fill();

    // Main platform body
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, lightenColor(color, 20));
    gradient.addColorStop(0.3, color);
    gradient.addColorStop(1, darkenColor(color, 30));

    ctx.fillStyle = gradient;
    roundRect(ctx, x, y, width, height, radius);
    ctx.fill();

    // Top highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    roundRect(ctx, x + 2, y + 2, width - 4, height * 0.3, radius);
    ctx.fill();

    // Outline
    ctx.strokeStyle = darkenColor(color, 40);
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, width, height, radius);
    ctx.stroke();

    ctx.restore();
}

function drawCupPlatform(ctx, x, y, width, height) {
    ctx.save();

    // Cup body (curved sides)
    const topWidth = width;
    const bottomWidth = width * 0.75;
    const xOffset = (topWidth - bottomWidth) / 2;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 4);
    ctx.lineTo(x + topWidth + 4, y + 4);
    ctx.lineTo(x + topWidth - xOffset + 4, y + height + 4);
    ctx.lineTo(x + xOffset + 4, y + height + 4);
    ctx.closePath();
    ctx.fill();

    // Cup body gradient
    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, COLORS.cream);
    gradient.addColorStop(0.3, COLORS.creamDark);
    gradient.addColorStop(0.7, COLORS.cream);
    gradient.addColorStop(1, COLORS.milkTea);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + topWidth, y);
    ctx.lineTo(x + topWidth - xOffset, y + height);
    ctx.quadraticCurveTo(x + width / 2, y + height + 10, x + xOffset, y + height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Cup rim
    ctx.fillStyle = COLORS.teaLight;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y, width / 2, height * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.teaMedium;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Outline
    ctx.strokeStyle = COLORS.teaBrown;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + topWidth, y);
    ctx.lineTo(x + topWidth - xOffset, y + height);
    ctx.quadraticCurveTo(x + width / 2, y + height + 10, x + xOffset, y + height);
    ctx.closePath();
    ctx.stroke();

    // Interior tea color indication
    ctx.fillStyle = 'rgba(139, 94, 60, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + 5, width * 0.35, height * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawStrawPlatform(ctx, x, y, width, height, angle = 0) {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(angle * Math.PI / 180);

    const stripeWidth = 15;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    roundRect(ctx, -width / 2 + 3, -height / 2 + 3, width, height, height / 2);
    ctx.fill();

    // Main straw body
    ctx.fillStyle = COLORS.strawOrange;
    roundRect(ctx, -width / 2, -height / 2, width, height, height / 2);
    ctx.fill();

    // Stripes
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, -width / 2, -height / 2, width, height, height / 2);
    ctx.clip();

    ctx.fillStyle = COLORS.strawStripe;
    for (let i = -width; i < width * 2; i += stripeWidth * 2) {
        ctx.fillRect(-width / 2 + i, -height / 2, stripeWidth, height);
    }
    ctx.restore();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(-width / 2, -height / 2, width, height * 0.3);

    // Outline
    ctx.strokeStyle = darkenColor(COLORS.strawOrange, 30);
    ctx.lineWidth = 2;
    roundRect(ctx, -width / 2, -height / 2, width, height, height / 2);
    ctx.stroke();

    ctx.restore();
}

function drawIcePlatform(ctx, x, y, width, height) {
    ctx.save();

    const radius = 12;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 50, 0.2)';
    roundRect(ctx, x + 4, y + 4, width, height, radius);
    ctx.fill();

    // Ice body (translucent effect)
    const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
    gradient.addColorStop(0, COLORS.iceLight);
    gradient.addColorStop(0.4, COLORS.iceMedium);
    gradient.addColorStop(1, COLORS.iceDark);

    ctx.fillStyle = gradient;
    roundRect(ctx, x, y, width, height, radius);
    ctx.fill();

    // Internal crack lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + width * 0.2, y + height * 0.3);
    ctx.lineTo(x + width * 0.5, y + height * 0.5);
    ctx.lineTo(x + width * 0.4, y + height * 0.8);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + width * 0.6, y + height * 0.2);
    ctx.lineTo(x + width * 0.7, y + height * 0.4);
    ctx.stroke();

    // Highlight/shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(x + width * 0.25, y + height * 0.25, width * 0.15, height * 0.1, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x + width * 0.7, y + height * 0.6, width * 0.1, height * 0.08, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Outline
    ctx.strokeStyle = 'rgba(150, 200, 230, 0.8)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, width, height, radius);
    ctx.stroke();

    ctx.restore();
}

function drawJellyPlatform(ctx, x, y, width, height, wobble = 0) {
    ctx.save();

    // Wobble effect
    const wobbleAmt = Math.sin(wobble) * 3;

    // Shadow
    ctx.fillStyle = 'rgba(255, 100, 150, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + width / 2 + 3, y + height + 5, width / 2 + wobbleAmt, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jelly body
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, COLORS.jellyHighlight);
    gradient.addColorStop(0.3, COLORS.jellyPink);
    gradient.addColorStop(1, COLORS.jellyShadow);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.quadraticCurveTo(x + width / 2, y - 5 - wobbleAmt, x + width - 10, y);
    ctx.quadraticCurveTo(x + width + 5, y + height / 2, x + width - 10, y + height);
    ctx.quadraticCurveTo(x + width / 2, y + height + 5 + wobbleAmt, x + 10, y + height);
    ctx.quadraticCurveTo(x - 5, y + height / 2, x + 10, y);
    ctx.fill();

    // Top shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x + width * 0.35, y + height * 0.25, width * 0.25, height * 0.15, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Small sparkle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x + width * 0.25, y + height * 0.2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Outline
    ctx.strokeStyle = COLORS.jellyShadow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.quadraticCurveTo(x + width / 2, y - 5, x + width - 10, y);
    ctx.quadraticCurveTo(x + width + 5, y + height / 2, x + width - 10, y + height);
    ctx.quadraticCurveTo(x + width / 2, y + height + 5, x + 10, y + height);
    ctx.quadraticCurveTo(x - 5, y + height / 2, x + 10, y);
    ctx.stroke();

    ctx.restore();
}

// ============================================
// COLLECTIBLES
// ============================================

function drawBobaPearl(ctx, x, y, radius = 15, pulse = 0) {
    ctx.save();

    const scale = 1 + Math.sin(pulse) * 0.1;
    const r = radius * scale;

    // Glow
    const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    glowGradient.addColorStop(0, 'rgba(218, 165, 32, 0.4)');
    glowGradient.addColorStop(1, 'rgba(218, 165, 32, 0)');
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, Math.PI * 2);
    ctx.fill();

    // Pearl body
    const gradient = ctx.createRadialGradient(
        x - r * 0.3, y - r * 0.3, 0,
        x, y, r
    );
    gradient.addColorStop(0, COLORS.pearlShine);
    gradient.addColorStop(0.5, COLORS.pearlHighlight);
    gradient.addColorStop(1, COLORS.pearlBrown);

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Shine
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.2, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fill();

    // Sparkle
    ctx.beginPath();
    ctx.arc(x - r * 0.4, y - r * 0.4, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF';
    ctx.fill();

    ctx.restore();
}

// ============================================
// HAZARDS
// ============================================

function drawTeaSpill(ctx, x, y, width, height) {
    ctx.save();

    // Spill puddle shape
    const gradient = ctx.createRadialGradient(
        x + width / 2, y + height / 2, 0,
        x + width / 2, y + height / 2, width / 2
    );
    gradient.addColorStop(0, 'rgba(139, 94, 60, 0.7)');
    gradient.addColorStop(0.7, 'rgba(92, 61, 46, 0.5)');
    gradient.addColorStop(1, 'rgba(92, 61, 46, 0.2)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shine highlights
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x + width * 0.35, y + height * 0.35, width * 0.15, height * 0.1, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawBlender(ctx, x, y, radius, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);

    // Danger glow
    const glowGradient = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * 1.5);
    glowGradient.addColorStop(0, 'rgba(255, 68, 68, 0.4)');
    glowGradient.addColorStop(1, 'rgba(255, 68, 68, 0)');
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.blenderMetal;
    ctx.fill();
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Blades
    ctx.rotate(rotation);
    const bladeCount = 4;
    for (let i = 0; i < bladeCount; i++) {
        ctx.save();
        ctx.rotate((i / bladeCount) * Math.PI * 2);

        // Blade
        ctx.beginPath();
        ctx.moveTo(radius * 0.2, -radius * 0.08);
        ctx.lineTo(radius * 0.9, -radius * 0.15);
        ctx.lineTo(radius, 0);
        ctx.lineTo(radius * 0.9, radius * 0.1);
        ctx.lineTo(radius * 0.2, radius * 0.05);
        ctx.closePath();

        const bladeGradient = ctx.createLinearGradient(0, -radius * 0.15, 0, radius * 0.1);
        bladeGradient.addColorStop(0, COLORS.blenderMetal);
        bladeGradient.addColorStop(0.5, COLORS.blenderBlade);
        bladeGradient.addColorStop(1, '#555');
        ctx.fillStyle = bladeGradient;
        ctx.fill();

        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    ctx.restore();
}

function drawSuction(ctx, x, y, radius, pulse = 0) {
    ctx.save();

    const intensity = 0.3 + Math.sin(pulse * 3) * 0.2;

    // Suction spiral effect
    for (let i = 3; i >= 0; i--) {
        const r = radius * (0.3 + i * 0.2);
        const alpha = intensity * (1 - i * 0.2);

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(135, 206, 235, ${alpha})`;
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    // Center
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.sky;
    ctx.fill();

    // Arrows pointing inward
    const arrowCount = 6;
    for (let i = 0; i < arrowCount; i++) {
        const angle = (i / arrowCount) * Math.PI * 2 + pulse;
        const dist = radius * 0.7;
        const ax = x + Math.cos(angle) * dist;
        const ay = y + Math.sin(angle) * dist;

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle + Math.PI);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, -5);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-8, 5);
        ctx.closePath();
        ctx.fillStyle = `rgba(135, 206, 235, ${0.6 + Math.sin(pulse * 2 + i) * 0.3})`;
        ctx.fill();

        ctx.restore();
    }

    ctx.restore();
}

function drawRollingPearl(ctx, x, y, radius, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(3, radius * 0.8, radius * 0.9, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pearl body (darker/more dangerous looking)
    const gradient = ctx.createRadialGradient(
        -radius * 0.3, -radius * 0.3, 0,
        0, 0, radius
    );
    gradient.addColorStop(0, '#4A3020');
    gradient.addColorStop(0.6, '#2A1810');
    gradient.addColorStop(1, '#1A0A05');

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Motion lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.6, angle, angle + 0.5);
        ctx.stroke();
    }

    // Danger shine
    ctx.beginPath();
    ctx.ellipse(-radius * 0.3, -radius * 0.4, radius * 0.3, radius * 0.15, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 100, 100, 0.4)';
    ctx.fill();

    // Outline
    ctx.strokeStyle = '#500';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

// ============================================
// SPECIAL ELEMENTS
// ============================================

function drawPortal(ctx, x, y, width, height, time = 0) {
    ctx.save();

    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const radius = Math.min(width, height) / 2;

    // Outer glow
    const glowGradient = ctx.createRadialGradient(centerX, centerY, radius * 0.5, centerX, centerY, radius * 2);
    glowGradient.addColorStop(0, 'rgba(0, 255, 255, 0.6)');
    glowGradient.addColorStop(0.5, 'rgba(255, 105, 180, 0.3)');
    glowGradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
    ctx.fill();

    // Cup lid shape
    ctx.fillStyle = COLORS.teaLight;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radius, radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swirl effect
    ctx.save();
    ctx.translate(centerX, centerY);

    for (let i = 0; i < 3; i++) {
        ctx.rotate(time * 2 + i * Math.PI * 2 / 3);
        ctx.beginPath();
        ctx.arc(radius * 0.4, 0, radius * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? COLORS.neonCyan : COLORS.neonPink;
        ctx.fill();
    }

    ctx.restore();

    // Center hole
    const holeGradient = ctx.createRadialGradient(centerX, centerY - 5, 0, centerX, centerY, radius * 0.5);
    holeGradient.addColorStop(0, COLORS.teaDark);
    holeGradient.addColorStop(1, COLORS.teaBrown);
    ctx.fillStyle = holeGradient;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY - 5, radius * 0.3, radius * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawCheckpoint(ctx, x, y, active = false, time = 0) {
    ctx.save();

    const width = 40;
    const height = 60;

    // Flag pole
    ctx.fillStyle = COLORS.teaBrown;
    ctx.fillRect(x - 3, y - height, 6, height);

    // Flag (mini cup)
    const flagWidth = 30;
    const flagHeight = 25;

    if (active) {
        // Glowing active state
        const glow = ctx.createRadialGradient(x + flagWidth / 2, y - height + flagHeight / 2, 0, x + flagWidth / 2, y - height + flagHeight / 2, flagWidth);
        glow.addColorStop(0, 'rgba(0, 255, 255, 0.5)');
        glow.addColorStop(1, 'rgba(0, 255, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x + flagWidth / 2, y - height + flagHeight / 2, flagWidth, 0, Math.PI * 2);
        ctx.fill();
    }

    // Mini cup flag
    ctx.fillStyle = active ? COLORS.neonCyan : COLORS.cream;
    ctx.beginPath();
    ctx.moveTo(x + 3, y - height);
    ctx.lineTo(x + flagWidth, y - height + 5);
    ctx.lineTo(x + flagWidth - 5, y - height + flagHeight);
    ctx.lineTo(x + 3, y - height + flagHeight - 5);
    ctx.closePath();
    ctx.fill();

    // Cup detail
    ctx.strokeStyle = active ? COLORS.neonPink : COLORS.teaMedium;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wave effect if active
    if (active) {
        const wave = Math.sin(time * 5) * 3;
        ctx.beginPath();
        ctx.arc(x + flagWidth / 2 + wave, y - height + flagHeight / 2, 5, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.neonPink;
        ctx.fill();
    }

    ctx.restore();
}

// ============================================
// BACKGROUNDS & DECORATIONS
// ============================================

function drawBackground(ctx, level, camera, time) {
    const { width, height, backgroundColor, theme } = level;

    // Base gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);

    switch (theme) {
        case 'garden':
            gradient.addColorStop(0, '#1a3a1a');
            gradient.addColorStop(0.5, '#1a2f1a');
            gradient.addColorStop(1, '#0f1f0f');
            break;
        case 'ice':
            gradient.addColorStop(0, '#1a3545');
            gradient.addColorStop(0.5, '#1a2535');
            gradient.addColorStop(1, '#0f1525');
            break;
        case 'blender':
            gradient.addColorStop(0, '#3a1a3a');
            gradient.addColorStop(0.5, '#2a1a2a');
            gradient.addColorStop(1, '#1a0a1a');
            break;
        case 'straw':
            gradient.addColorStop(0, '#1a2a3a');
            gradient.addColorStop(0.5, '#1a1a2a');
            gradient.addColorStop(1, '#0a0a1a');
            break;
        case 'pearl':
            gradient.addColorStop(0, '#3a2a1a');
            gradient.addColorStop(0.5, '#2a1a1a');
            gradient.addColorStop(1, '#1a0a0a');
            break;
        case 'summit':
            gradient.addColorStop(0, '#1a2a4a');
            gradient.addColorStop(0.5, '#0a1a2a');
            gradient.addColorStop(1, '#050a15');
            break;
        default:
            gradient.addColorStop(0, '#2D1810');
            gradient.addColorStop(1, '#1A0A05');
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Parallax floating elements
    drawParallaxLayer(ctx, camera, time, 0.2, drawFloatingCup);
    drawParallaxLayer(ctx, camera, time, 0.4, drawFloatingPearl);
    drawParallaxLayer(ctx, camera, time, 0.6, drawFloatingSteam);
}

function drawParallaxLayer(ctx, camera, time, parallax, drawFunc) {
    const offsetX = -camera.x * parallax;
    const offsetY = -camera.y * parallax * 0.5;

    ctx.save();
    ctx.translate(offsetX % 400, offsetY % 300);

    for (let x = -100; x < ctx.canvas.width + 200; x += 400) {
        for (let y = -100; y < ctx.canvas.height + 200; y += 300) {
            drawFunc(ctx, x, y, time + x * 0.01 + y * 0.01);
        }
    }

    ctx.restore();
}

function drawFloatingCup(ctx, x, y, time) {
    const bobY = Math.sin(time) * 10;
    const alpha = 0.15;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.cream;
    ctx.beginPath();
    ctx.moveTo(x, y + bobY);
    ctx.lineTo(x + 30, y + bobY);
    ctx.lineTo(x + 25, y + 40 + bobY);
    ctx.lineTo(x + 5, y + 40 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
}

function drawFloatingPearl(ctx, x, y, time) {
    const bobY = Math.sin(time * 1.3) * 8;
    const alpha = 0.2;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.pearlBrown;
    ctx.beginPath();
    ctx.arc(x + 60, y + 80 + bobY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
}

function drawFloatingSteam(ctx, x, y, time) {
    const rise = (time * 20) % 100;
    const alpha = 0.1 * (1 - rise / 100);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(x + 120, y + 150 - rise, 8 + rise * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

function darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}
