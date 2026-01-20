/**
 * Bobaland: Chunyang Roll - Server
 * 
 * Express server that:
 * - Serves static game files
 * - Issues signed completion tokens
 * - Provides token redemption verification for staff
 */

require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Configuration
const PORT = process.env.PORT || 3000;
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'default-secret-change-me';
const TOKEN_EXPIRY_MINUTES = parseInt(process.env.TOKEN_EXPIRY_MINUTES) || 30;

// Data directory and redeemed tokens file
const DATA_DIR = path.join(__dirname, 'data');
const REDEEMED_FILE = path.join(DATA_DIR, 'redeemed.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load or initialize redeemed tokens
let redeemedTokens = {};
if (fs.existsSync(REDEEMED_FILE)) {
    try {
        redeemedTokens = JSON.parse(fs.readFileSync(REDEEMED_FILE, 'utf8'));
    } catch (e) {
        console.error('Error loading redeemed tokens:', e);
        redeemedTokens = {};
    }
}

// Save redeemed tokens to file
function saveRedeemedTokens() {
    fs.writeFileSync(REDEEMED_FILE, JSON.stringify(redeemedTokens, null, 2));
}

// Generate HMAC signature for token data
function signToken(data) {
    const hmac = crypto.createHmac('sha256', TOKEN_SECRET);
    hmac.update(JSON.stringify(data));
    return hmac.digest('hex');
}

// Verify token signature
function verifySignature(data, signature) {
    const expectedSignature = signToken(data);
    return crypto.timingSafeEquals(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
    );
}

/**
 * POST /api/complete
 * Called when player wins the game
 * Returns a signed prize token
 */
app.post('/api/complete', (req, res) => {
    const { totalTimeMs, bobaCollected, deaths, levelCount, sessionId } = req.body;
    
    // Validate required fields
    if (!sessionId || typeof bobaCollected !== 'number' || typeof levelCount !== 'number') {
        return res.status(400).json({ error: 'Missing required game data' });
    }
    
    // Create token data
    const timestamp = Date.now();
    const nonce = crypto.randomBytes(16).toString('hex');
    const expiresAt = timestamp + (TOKEN_EXPIRY_MINUTES * 60 * 1000);
    
    const tokenData = {
        timestamp,
        nonce,
        expiresAt,
        sessionId,
        bobaCollected,
        levelCount,
        totalTimeMs: totalTimeMs || 0,
        deaths: deaths || 0
    };
    
    const signature = signToken(tokenData);
    
    // Encode token as base64 JSON with signature
    const fullToken = {
        data: tokenData,
        sig: signature
    };
    
    const encodedToken = Buffer.from(JSON.stringify(fullToken)).toString('base64');
    
    console.log(`Token issued: ${nonce.substring(0, 8)}... expires in ${TOKEN_EXPIRY_MINUTES} minutes`);
    
    res.json({
        success: true,
        token: encodedToken,
        expiresAt,
        expiryMinutes: TOKEN_EXPIRY_MINUTES
    });
});

/**
 * GET /redeem
 * Staff redemption page
 */
app.get('/redeem', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'redeem.html'));
});

/**
 * POST /api/verify
 * Verify and redeem a token
 */
app.post('/api/verify', (req, res) => {
    const { token } = req.body;
    
    if (!token) {
        return res.status(400).json({ valid: false, error: 'No token provided' });
    }
    
    try {
        // Decode token
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
        const { data, sig } = decoded;
        
        if (!data || !sig) {
            return res.json({ valid: false, error: 'Invalid token format' });
        }
        
        // Verify signature
        try {
            if (!verifySignature(data, sig)) {
                return res.json({ valid: false, error: 'Invalid signature - token may be forged' });
            }
        } catch (e) {
            return res.json({ valid: false, error: 'Signature verification failed' });
        }
        
        // Check expiration
        if (Date.now() > data.expiresAt) {
            return res.json({ valid: false, error: 'Token has expired' });
        }
        
        // Check if already redeemed
        if (redeemedTokens[data.nonce]) {
            return res.json({ 
                valid: false, 
                error: 'Token has already been redeemed',
                redeemedAt: redeemedTokens[data.nonce].redeemedAt
            });
        }
        
        // Mark as redeemed
        redeemedTokens[data.nonce] = {
            redeemedAt: new Date().toISOString(),
            data: {
                bobaCollected: data.bobaCollected,
                levelCount: data.levelCount,
                totalTimeMs: data.totalTimeMs,
                deaths: data.deaths
            }
        };
        saveRedeemedTokens();
        
        console.log(`Token redeemed: ${data.nonce.substring(0, 8)}...`);
        
        res.json({
            valid: true,
            message: '🧋 VALID PRIZE TOKEN! Give this customer their reward!',
            gameStats: {
                bobaCollected: data.bobaCollected,
                levelsCompleted: data.levelCount,
                totalTime: Math.round(data.totalTimeMs / 1000) + ' seconds',
                deaths: data.deaths
            }
        });
        
    } catch (e) {
        console.error('Token verification error:', e);
        res.json({ valid: false, error: 'Could not parse token' });
    }
});

/**
 * GET /api/stats
 * Get redemption statistics (for staff)
 */
app.get('/api/stats', (req, res) => {
    const totalRedemptions = Object.keys(redeemedTokens).length;
    const today = new Date().toISOString().split('T')[0];
    const todayRedemptions = Object.values(redeemedTokens)
        .filter(r => r.redeemedAt.startsWith(today)).length;
    
    res.json({
        totalRedemptions,
        todayRedemptions
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🧋 BOBALAND: CHUNYANG ROLL 🧋                          ║
║                                                           ║
║   Server running at: http://localhost:${PORT}              ║
║   Staff redemption:  http://localhost:${PORT}/redeem       ║
║                                                           ║
║   Token expiry: ${TOKEN_EXPIRY_MINUTES} minutes                             ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);
});
