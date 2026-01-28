---
wave: 1
depends_on: []
files_modified: [index.html, src/game.js, src/player.js]
autonomous: true
---

# Plan: Canvas & Ball Foundation

## Goal
Set up mobile-responsive HTML5 canvas with a player ball that renders and can receive updates.

## Tasks

<task id="1" name="Create project structure">
Set up the basic project files and folder structure.

Create:
```
/home/lex/clawd/Projects/mochi-roll/
├── index.html       # Main entry point
├── src/
│   ├── game.js      # Game loop and state
│   └── player.js    # Player ball class
└── styles.css       # Optional, or inline in HTML
```

<verify>
- Directory structure exists
- All files are created (can be minimal placeholders)
</verify>
</task>

<task id="2" name="Create mobile-responsive HTML shell" depends_on="1">
Create index.html with mobile-optimized viewport and full-screen canvas.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <title>Mochi Roll</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #FFF5F5; /* Soft pastel background */
      touch-action: none; /* Prevent browser gestures */
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  </style>
</head>
<body>
  <canvas id="gameCanvas"></canvas>
  <script type="module" src="src/game.js"></script>
</body>
</html>
```

Key mobile optimizations:
- `user-scalable=no` prevents pinch zoom
- `touch-action: none` prevents scroll/swipe gestures
- `overflow: hidden` prevents scroll bars
- Canvas fills 100% width and height

<verify>
- Open index.html on mobile browser
- Canvas fills entire screen
- No scrolling or zooming possible
- Background color is soft pastel pink/white
</verify>
</task>

<task id="3" name="Create Player class" depends_on="1">
Create src/player.js with the player ball.

```javascript
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 25; // Starting size
    this.vx = 0; // Velocity x
    this.vy = 0; // Velocity y
    this.color = '#FFB5B5'; // Soft pastel pink
  }
  
  render(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    
    // Soft shadow/outline for depth
    ctx.strokeStyle = '#FF9B9B';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
```

<verify>
- Player class exports correctly
- Player has position, radius, velocity properties
- render() draws a filled circle with soft pastel color
</verify>
</task>

<task id="4" name="Create Game class with canvas setup" depends_on="2,3">
Create src/game.js with canvas initialization and game loop.

```javascript
import { Player } from './player.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.player = null;
    this.lastTime = 0;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  
  resize() {
    // Set canvas to device pixel ratio for sharpness
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    
    // Store logical dimensions
    this.width = rect.width;
    this.height = rect.height;
    
    // Center player on resize if exists
    if (this.player) {
      this.player.x = Math.min(this.player.x, this.width - this.player.radius);
      this.player.y = Math.min(this.player.y, this.height - this.player.radius);
    }
  }
  
  init() {
    // Create player in center
    this.player = new Player(this.width / 2, this.height / 2);
    this.lastTime = performance.now();
    this.loop();
  }
  
  loop() {
    const now = performance.now();
    const dt = (now - this.lastTime) / 1000; // Delta time in seconds
    this.lastTime = now;
    
    this.update(dt);
    this.render();
    
    requestAnimationFrame(() => this.loop());
  }
  
  update(dt) {
    // Movement will be added in next plan (joystick controls)
    // For now, just ensure player stays in bounds
    const p = this.player;
    p.x = Math.max(p.radius, Math.min(this.width - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(this.height - p.radius, p.y));
  }
  
  render() {
    // Clear with background color
    this.ctx.fillStyle = '#FFF5F5';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Draw player
    this.player.render(this.ctx);
  }
}

// Start game when DOM ready
const game = new Game();
game.init();
```

<verify>
- Game initializes without errors
- Canvas sizes correctly to viewport
- Player ball renders in center of screen
- Game loop runs at 60fps (smooth animation)
- Window resize adjusts canvas and keeps player in bounds
</verify>
</task>

<task id="5" name="Test on mobile and verify" depends_on="4">
Serve the files and test on actual mobile device.

Serve locally:
```bash
cd /home/lex/clawd/Projects/mochi-roll
python3 -m http.server 8080
```

Or use any static file server.

Test checklist:
- [ ] Open on mobile browser (Chrome/Safari)
- [ ] Canvas fills entire screen (no white bars)
- [ ] Pink ball visible in center
- [ ] No scroll bounce or zoom on pinch
- [ ] Looks sharp on retina display (devicePixelRatio handled)
- [ ] Works in both portrait and landscape

<verify>
- Game loads on mobile without errors
- Canvas fills viewport completely
- Ball renders centered and visible
- No unwanted browser behaviors
</verify>
</task>

## must_haves

Goal: Mobile-responsive canvas with visible player ball

- [ ] Canvas fills entire mobile viewport (VIS-01)
- [ ] No scrolling or zooming (VIS-01)
- [ ] Player ball renders at center (CORE-01 foundation)
- [ ] Game loop runs smoothly at 60fps (CORE-01 foundation)
- [ ] Resize handling works (portrait ↔ landscape)
