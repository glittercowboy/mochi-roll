---
wave: 2
depends_on: [01-01-canvas-ball-PLAN.md]
files_modified: [src/joystick.js, src/game.js]
autonomous: true
---

# Plan: Virtual Joystick Controls

## Goal
Implement touch-responsive virtual joystick that controls player ball movement smoothly.

## Tasks

<task id="1" name="Create Joystick class">
Create src/joystick.js with virtual joystick implementation.

Joystick properties:
- active: boolean (is touch currently happening)
- baseX, baseY: center of joystick base (where touch started)
- stickX, stickY: current stick position
- maxDistance: maximum stick travel from base (50px)
- touchId: track specific touch for multi-touch handling

Visual properties:
- Base: semi-transparent circle (radius 60px, gray with 30% opacity)
- Stick: smaller filled circle (radius 25px, darker gray with 50% opacity)

```javascript
export class Joystick {
  constructor() {
    this.active = false;
    this.baseX = 0;
    this.baseY = 0;
    this.stickX = 0;
    this.stickY = 0;
    this.maxDistance = 50;
    this.touchId = null;
  }
  
  // Returns normalized direction vector { x: -1 to 1, y: -1 to 1 }
  getDirection() {
    if (!this.active) return { x: 0, y: 0 };
    const dx = this.stickX - this.baseX;
    const dy = this.stickY - this.baseY;
    return {
      x: dx / this.maxDistance,
      y: dy / this.maxDistance
    };
  }
}
```

<verify>
- Joystick class exists and exports properly
- getDirection returns { x: 0, y: 0 } when inactive
- Properties initialize correctly
</verify>
</task>

<task id="2" name="Implement touch event handlers" depends_on="1">
Add touch event listeners to handle joystick interaction.

Events to handle:
- touchstart: Activate joystick at touch position
- touchmove: Update stick position, clamped to maxDistance
- touchend/touchcancel: Deactivate joystick

```javascript
handleTouchStart(e) {
  e.preventDefault();
  const touch = e.touches[0];
  this.active = true;
  this.touchId = touch.identifier;
  this.baseX = touch.clientX;
  this.baseY = touch.clientY;
  this.stickX = touch.clientX;
  this.stickY = touch.clientY;
}

handleTouchMove(e) {
  e.preventDefault();
  if (!this.active) return;
  
  // Find our tracked touch
  const touch = Array.from(e.touches).find(t => t.identifier === this.touchId);
  if (!touch) return;
  
  // Calculate distance from base
  let dx = touch.clientX - this.baseX;
  let dy = touch.clientY - this.baseY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Clamp to max distance
  if (distance > this.maxDistance) {
    dx = (dx / distance) * this.maxDistance;
    dy = (dy / distance) * this.maxDistance;
  }
  
  this.stickX = this.baseX + dx;
  this.stickY = this.baseY + dy;
}

handleTouchEnd(e) {
  // Check if our touch ended
  const stillActive = Array.from(e.touches).some(t => t.identifier === this.touchId);
  if (!stillActive) {
    this.active = false;
    this.touchId = null;
  }
}
```

Register on canvas:
```javascript
bindToElement(element) {
  element.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
  element.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
  element.addEventListener('touchend', (e) => this.handleTouchEnd(e));
  element.addEventListener('touchcancel', (e) => this.handleTouchEnd(e));
}
```

<verify>
- Touch on canvas activates joystick
- Joystick base appears at touch point
- Dragging moves stick (clamped to radius)
- Releasing deactivates joystick
- No default browser touch actions triggered
</verify>
</task>

<task id="3" name="Render joystick overlay" depends_on="2">
Add render method to draw joystick when active.

```javascript
render(ctx) {
  if (!this.active) return;
  
  // Draw base (outer circle)
  ctx.beginPath();
  ctx.arc(this.baseX, this.baseY, 60, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(128, 128, 128, 0.3)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(128, 128, 128, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Draw stick (inner circle)
  ctx.beginPath();
  ctx.arc(this.stickX, this.stickY, 25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
  ctx.fill();
}
```

Update Game to integrate joystick:
```javascript
import { Joystick } from './joystick.js';

// In constructor:
this.joystick = new Joystick();

// After canvas setup:
this.joystick.bindToElement(this.canvas);

// In render():
render() {
  // Clear canvas
  this.ctx.fillStyle = '#FFF5F5';
  this.ctx.fillRect(0, 0, this.width, this.height);
  
  // Draw player
  this.player.render(this.ctx);
  
  // Draw joystick overlay (on top)
  this.joystick.render(this.ctx);
}
```

<verify>
- Joystick visually appears on touch
- Base and stick circles are visible
- Stick moves within base as finger drags
- Joystick disappears on release
- Colors are subtle and don't distract
</verify>
</task>

<task id="4" name="Connect joystick to player movement" depends_on="3">
Use joystick direction to apply velocity to player.

In Game.update(dt):
```javascript
update(dt) {
  // Get joystick input
  const dir = this.joystick.getDirection();
  
  // Apply acceleration based on joystick
  const acceleration = 15; // tune for feel
  this.player.vx += dir.x * acceleration * dt * 60;
  this.player.vy += dir.y * acceleration * dt * 60;
  
  // Cap max velocity
  const maxSpeed = 8;
  const speed = Math.sqrt(this.player.vx ** 2 + this.player.vy ** 2);
  if (speed > maxSpeed) {
    this.player.vx = (this.player.vx / speed) * maxSpeed;
    this.player.vy = (this.player.vy / speed) * maxSpeed;
  }
  
  // Friction (stronger when not pressing joystick)
  if (dir.x === 0 && dir.y === 0) {
    this.player.vx *= 0.95;
    this.player.vy *= 0.95;
  } else {
    // Lighter friction when actively moving
    this.player.vx *= 0.98;
    this.player.vy *= 0.98;
  }
  
  // Stop completely at very low speeds
  if (Math.abs(this.player.vx) < 0.01) this.player.vx = 0;
  if (Math.abs(this.player.vy) < 0.01) this.player.vy = 0;
  
  // Update position
  this.player.x += this.player.vx;
  this.player.y += this.player.vy;
  
  // Clamp to bounds
  const p = this.player;
  p.x = Math.max(p.radius, Math.min(this.width - p.radius, p.x));
  p.y = Math.max(p.radius, Math.min(this.height - p.radius, p.y));
}
```

<verify>
- Touching and dragging joystick moves ball
- Ball moves in direction joystick is pushed
- Ball speed proportional to joystick distance from center
- Ball accelerates smoothly, not jerky
</verify>
</task>

<task id="5" name="Tune feel and verify mobile experience" depends_on="4">
Test on mobile and tune constants for good feel.

Tuning parameters:
- `acceleration`: How quickly ball responds (try 10-20)
- `maxSpeed`: Maximum ball velocity (try 6-10)
- `friction`: How quickly ball stops (try 0.92-0.98)
- `maxDistance`: Joystick travel range (try 40-60px)
- Joystick visual sizes: base radius, stick radius

Test checklist:
- [ ] Touch anywhere on screen to summon joystick
- [ ] Joystick appears directly under thumb
- [ ] Small movements = slow rolling
- [ ] Full joystick extension = max speed
- [ ] Release = ball glides to natural stop
- [ ] Movement feels responsive, not floaty or twitchy
- [ ] Works in portrait and landscape
- [ ] Ball bounces off screen edges

Add wall collision response:
```javascript
// Bounce off walls (if desired) or just clamp
if (p.x <= p.radius || p.x >= this.width - p.radius) {
  p.vx *= -0.5; // Bounce with energy loss
}
if (p.y <= p.radius || p.y >= this.height - p.radius) {
  p.vy *= -0.5;
}
```

<verify>
- Ball movement feels "mochi-like" (soft, responsive)
- No jitter when ball is stopped
- Works smoothly on actual mobile device
- No lag or stuttering
- Joystick is comfortable to use with thumb
</verify>
</task>

## must_haves

Goal: Joystick controls player ball direction and speed smoothly

- [ ] User touches screen → joystick appears at touch point (CTRL-01)
- [ ] User drags joystick → ball moves in that direction (CTRL-02)
- [ ] Joystick distance from center → controls ball speed (CTRL-02)
- [ ] User releases → ball coasts to natural stop (CORE-01)
- [ ] Controls work smoothly on mobile touch devices (CTRL-03)
- [ ] No default touch behaviors (scroll, zoom) interfere
