---
wave: 1
depends_on: []
files_modified: [src/game.js, index.html]
autonomous: true
---

# Plan: Visual Polish - Warm Gradient Background

## Goal
Replace the flat dark background with a soft, warm pastel gradient that completes the cozy aesthetic.

## Tasks

<task id="1" name="Update background style in HTML">
Update the CSS body background from `#1a1a2e` to a warm pastel gradient.

Use a soft gradient like:
```css
background: linear-gradient(135deg, #FFF5F5 0%, #FFE4EC 50%, #E8F4FF 100%);
```

This gives a gentle warm-to-cool transition that feels cozy and matches the pastel object palette.

<verify>
Open index.html - body style shows gradient background instead of flat color.
</verify>
</task>

<task id="2" name="Update canvas render background" depends_on="1">
In `src/game.js` render() method, replace the flat `#1a1a2e` fillStyle with a canvas gradient.

Create a linear gradient in render():
```javascript
// Replace: this.ctx.fillStyle = '#1a1a2e';
// With: radial gradient from center, warm pastels
const bgGradient = this.ctx.createRadialGradient(
    this.width / 2, this.height / 2, 0,
    this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.7
);
bgGradient.addColorStop(0, '#FFF8F0');    // Warm cream center
bgGradient.addColorStop(0.5, '#FFE8E8');  // Soft pink
bgGradient.addColorStop(1, '#E8F0FF');    // Light blue edges
this.ctx.fillStyle = bgGradient;
```

This creates a warm, inviting glow from the center that emphasizes the player's position.

<verify>
Run the game - background shows soft radial gradient (warm center, cool edges) instead of dark flat color.
Colors should be: cream → pink → light blue
</verify>
</task>

<task id="3" name="Cache gradient for performance" depends_on="2">
Optimize by caching the gradient. Create it once in setupCanvas() and store it:

```javascript
// In setupCanvas() after setting dimensions:
this.bgGradient = this.createBackgroundGradient();

// New method:
createBackgroundGradient() {
    const gradient = this.ctx.createRadialGradient(
        this.width / 2, this.height / 2, 0,
        this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.7
    );
    gradient.addColorStop(0, '#FFF8F0');
    gradient.addColorStop(0.5, '#FFE8E8');
    gradient.addColorStop(1, '#E8F0FF');
    return gradient;
}

// In render():
this.ctx.fillStyle = this.bgGradient;
```

This prevents creating a new gradient object every frame.

<verify>
- Game still renders correctly after caching
- No visual difference from task 2 (gradient still shows)
- Console shows no performance warnings
</verify>
</task>

## must_haves

Goal: User sees warm pastel colors and soft gradients (not placeholder colors)

- [ ] Background shows gradient (not flat dark color)
- [ ] Colors are warm pastels (cream, pink, light blue)
- [ ] Gradient creates cozy, inviting feel
- [ ] Performance is not degraded (gradient is cached)
