# 🧋 Bobaland: Chunyang Roll

A Pufflescape-style platformer game themed around boba tea, built for Chunyang Boba at Stanford. Players roll through floating platforms as a tapioca pearl, collecting boba and navigating boba-themed obstacles to earn a prize token.

![Bobaland Screenshot](screenshot.png)

## 🎮 Features

- **6 unique boba-themed levels** with increasing difficulty
- **Physics-based rolling mechanics** with slope handling and bouncy platforms
- **Mobile-friendly** with on-screen touch controls
- **Procedural art** - all graphics drawn in Canvas with a cohesive boba-cute style
- **Sound effects** - generated with Web Audio API (no external files)
- **Prize token system** - server-issued tokens with HMAC signing and expiration
- **Staff redemption portal** - verify and mark tokens as used

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ installed

### Installation

```bash
# Clone or download the project
cd boba-scape

# Install dependencies
npm install

# Start the server
npm start
```

### Play the Game
Open your browser to: **http://localhost:3000**

### Staff Redemption
Staff can verify prize tokens at: **http://localhost:3000/redeem**

## 🎯 How to Play

### Controls (Desktop)
| Key | Action |
|-----|--------|
| ← → (Arrow Keys) | Roll left/right |
| ↑ / Space | Hop (double jump available) |
| R | Restart level |
| Esc | Pause |

### Controls (Mobile)
Touch the on-screen buttons:
- **◀ ▶** - Roll left/right
- **↑** - Hop

### Objective
1. Roll through each level as a tapioca pearl
2. Collect golden boba pearls scattered throughout
3. Avoid hazards (blenders, suction vents, rolling pearls)
4. Reach the glowing exit portal
5. Complete all 6 levels to earn a prize token!

## 🗺️ Level Overview

| Level | Name | Theme | New Mechanics |
|-------|------|-------|---------------|
| 1 | Tea Garden | Garden | Basic platforming, cup/straw platforms |
| 2 | Ice Cube Canyon | Ice | Slippery ice platforms, moving platforms |
| 3 | Blender Madness | Blender | Spinning blender hazards |
| 4 | Suction Tunnel | Straw | Suction vents that pull the player |
| 5 | Pearl Rush | Pearl | Rolling pearl obstacles |
| 6 | Chunyang Summit | Summit | All mechanics combined |

## 📁 Project Structure

```
boba-scape/
├── server.js           # Express server with token endpoints
├── package.json        # Dependencies and scripts
├── .env               # Environment variables (create from .env.example)
├── .env.example       # Example environment file
├── data/
│   └── redeemed.json  # Tracks redeemed tokens (auto-created)
└── public/
    ├── index.html     # Game page
    ├── redeem.html    # Staff redemption page
    ├── style.css      # All styles
    ├── main.js        # Core game loop
    ├── physics.js     # Physics engine
    ├── sprites.js     # Procedural drawing
    ├── particles.js   # Particle effects
    ├── levels.js      # Level definitions
    └── audio.js       # Sound system
```

## ⚙️ Configuration

### Environment Variables (.env)

```env
# Secret key for signing tokens (CHANGE THIS!)
TOKEN_SECRET=your-super-secret-key-here

# Token expiration in minutes
TOKEN_EXPIRY_MINUTES=30

# Server port
PORT=3000
```

### Changing Token Expiry

Edit `TOKEN_EXPIRY_MINUTES` in `.env`:

```env
TOKEN_EXPIRY_MINUTES=60  # Tokens valid for 1 hour
```

## 🎨 Customizing Levels

Levels are defined in `public/levels.js`. Each level is an object with:

```javascript
{
    name: "Level Name",           // Display name
    theme: "garden",              // Visual theme
    width: 2000,                  // Level width in pixels
    height: 800,                  // Level height
    spawn: { x: 100, y: 500 },    // Player start position
    exit: { x: 1850, y: 200 },    // Exit portal position
    timeGoal: 30,                 // Target time in seconds
    requiredBoba: 5,              // Minimum boba to collect
    
    platforms: [
        // Platform types: 'solid', 'cup', 'straw', 'ice', 'jelly'
        { type: 'solid', x: 50, y: 600, width: 200, height: 40, color: '#5C3D2E' },
        { type: 'ice', x: 300, y: 550, width: 100, height: 80, moving: true, moveX: 80, speed: 0.8 },
    ],
    
    collectibles: [
        { x: 350, y: 500 },       // Boba pearl positions
    ],
    
    hazards: [
        { type: 'blender', x: 600, y: 580, radius: 60, speed: 2.5 },
        { type: 'suction', x: 950, y: 600, radius: 80, strength: 150 },
        { type: 'teaspill', x: 820, y: 520, width: 180, height: 20, friction: 0.05 },
        { type: 'rollingPearl', x: 1100, y: 500, radius: 30, moveX: 150, speed: 1.2 },
    ],
    
    checkpoint: { x: 900, y: 470 },  // Optional checkpoint
}
```

### Platform Types

| Type | Description | Special Properties |
|------|-------------|-------------------|
| `solid` | Normal platform | `color` |
| `cup` | Boba cup rim | Curved shape |
| `straw` | Striped straw bridge | `angle` (degrees) |
| `ice` | Slippery ice cube | Low friction, can be `moving` |
| `jelly` | Bouncy jelly | High bounce |

### Hazard Types

| Type | Description | Properties |
|------|-------------|------------|
| `teaspill` | Slippery puddle | `width`, `height`, `friction` |
| `blender` | Spinning blades | `radius`, `speed` |
| `suction` | Pulls player in | `radius`, `strength` |
| `rollingPearl` | Moving obstacle | `radius`, `moveX`, `speed` |

## 🎟️ Prize Token System

### How It Works

1. When a player beats all levels, the game calls `POST /api/complete`
2. Server generates a token containing:
   - Timestamp and nonce
   - Session ID and game stats
   - Expiration time
   - HMAC-SHA256 signature
3. Token is Base64 encoded and shown to the player
4. Staff paste the token at `/redeem` to verify
5. Once verified, token is marked as redeemed

### Security Features

- Tokens are signed with HMAC-SHA256 using the server secret
- Tokens expire after configurable time (default 30 min)
- Each token can only be redeemed once
- Redeemed tokens are persisted to disk

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/complete` | Issue a prize token |
| POST | `/api/verify` | Verify and redeem a token |
| GET | `/api/stats` | Get redemption statistics |

## 🔊 Audio

All sounds are generated procedurally using Web Audio API:

- **Hop** - Bouncy pop sound
- **Collect** - Satisfying ping
- **Hazard** - Thump/impact
- **Fall** - Descending whoosh
- **Level Complete** - Triumphant jingle
- **Win** - Celebratory fanfare
- **Bounce** - Jelly wobble

## 🐛 Troubleshooting

### Game not loading?
- Make sure the server is running (`npm start`)
- Check browser console for errors
- Try a hard refresh (Ctrl+Shift+R)

### Token verification failing?
- Check that `.env` file exists with `TOKEN_SECRET`
- Ensure server hasn't restarted (secrets must match)
- Verify token hasn't expired

### No sound?
- Click or tap anywhere on the page first (browser audio policy)
- Sound is generated client-side, no files needed

## 📄 License

MIT License - Feel free to modify for your own boba shop!

---

Made with 🧋 for Chunyang Boba at Stanford
