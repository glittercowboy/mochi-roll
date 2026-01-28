# Mochi Roll

## What This Is

A mobile-optimized Katamari-style rolling collector game. You control a soft ball that rolls around absorbing objects smaller than itself, growing larger until you fill the screen. Beautiful, tactile, and satisfying.

## Core Value

**The roll must feel good.** Smooth controls, satisfying absorption, visual feedback that makes collecting objects delightful. If the core loop doesn't feel great, nothing else matters.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Mobile-first responsive canvas that fills the viewport
- [ ] Joystick overlay control for rolling movement
- [ ] Player ball that moves smoothly based on joystick input
- [ ] Collectible objects scattered across the level
- [ ] Size-based absorption (only pick up objects smaller than you)
- [ ] Player grows when absorbing objects
- [ ] Win condition: grow large enough to fill the screen
- [ ] Soft gradient visual style with warm pastel palette
- [ ] Rounded shapes (spheres, pills, rounded cubes)
- [ ] Ambient background music/soundscape
- [ ] Satisfying collection sound effects

### Out of Scope

- Multiple levels — keeping it single-level for v1
- Timer/score pressure — this is chill, not competitive
- Leaderboards — no online features
- Tilt/gyro controls — joystick only for consistency
- Illustrated/realistic objects — abstract shapes only

## Context

**Tech approach:** Browser-based (HTML5 Canvas or WebGL), works great on mobile Safari/Chrome. Could use a lightweight game lib like Phaser or go vanilla Canvas for simplicity.

**Visual direction:** Cozy, soft, satisfying. Think smooth gradients, gentle animations, objects that look good to absorb. Warm pastels — peach, soft blue, mint, lavender.

**Audio direction:** Ambient, not intrusive. Soft pads, gentle chimes on collection. No harsh sounds.

**Inspiration:** Katamari Damacy's core loop, but stripped down to the essential joy of rolling and collecting.

## Constraints

- **Platform**: Mobile-first, must work well on touch devices
- **Performance**: Smooth 60fps on mid-range phones
- **Scope**: Single session project — keep it simple and shippable
- **Controls**: Virtual joystick (no device APIs needed)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Joystick over tilt controls | More consistent across devices, no permission prompts | — Pending |
| Abstract shapes over realistic objects | Easier to render well, cleaner aesthetic | — Pending |
| Size goal over timer | Matches chill ambient vibe, no stress | — Pending |
| Single level | Keep scope tight for v1 | — Pending |

---
*Last updated: 2026-01-28 after initialization*
