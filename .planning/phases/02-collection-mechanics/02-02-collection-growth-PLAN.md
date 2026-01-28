---
wave: 2
depends_on: [02-01-world-objects]
files_modified: [src/game.js, src/player.js, src/objects.js]
autonomous: true
---

# Plan: Collection & Growth Mechanics

## Goal
Player can absorb smaller objects, grow bigger, and eventually absorb objects that previously blocked them.

## Tasks

<task id="1" name="Implement collision detection">
Add collision detection in Game.update() between player and all objects.

For each object that isn't absorbed:
```javascript
const dx = player.x - obj.x;
const dy = player.y - obj.y;
const distance = Math.sqrt(dx*dx + dy*dy);
const collisionDistance = player.radius + obj.radius;

if (distance < collisionDistance) {
    // Collision detected - handle based on size comparison
}
```

Create helper method: `checkCollisions()` called each frame.

<verify>
Console.log fires when player touches any object.
Collision detection works at all player sizes.
</verify>
</task>

<task id="2" name="Size comparison and absorption logic" depends_on="1">
In collision handler, determine outcome based on size ratio:

**Absorbable (player.radius >= obj.radius * 1.1):**
- Mark object as absorbed
- Trigger absorption animation
- Add to player's absorbed count

**Blocking (player.radius < obj.radius * 0.9):**
- Push player back out of collision
- Apply small bounce/knockback
- Brief screen shake or rumble (subtle)

**Near-equal size (0.9 to 1.1 ratio):**
- Slight resistance but can push through slowly
- Object gets nudged away slightly

Store on player: `absorbedCount`, `totalMassAbsorbed`

<verify>
Small objects get absorbed on contact.
Large objects block and bounce player.
Near-equal objects create resistance.
</verify>
</task>

<task id="3" name="Player growth system" depends_on="2">
Implement player growth when absorbing objects:

In Player class:
- `targetRadius` - radius we're growing toward
- `growthRate` - how fast radius approaches target (lerp factor)
- `grow(amount)` - increases targetRadius

Growth formula:
```javascript
// Each absorbed object adds ~10% of its radius to player
const growthAmount = obj.radius * 0.1;
player.grow(growthAmount);
```

In Player.update():
```javascript
// Smooth growth animation
this.radius += (this.targetRadius - this.radius) * this.growthRate * deltaTime;
```

Set growthRate ~= 3 for smooth but visible growth.

<verify>
Absorbing small object causes visible player growth.
Growth is smooth, not instant jump.
After absorbing several objects, player is noticeably larger.
</verify>
</task>

<task id="4" name="Absorption animation" depends_on="2">
Create satisfying absorption effect in GameObject:

When `absorbed = true`:
1. Object shrinks rapidly toward player position
2. Object moves toward player center
3. Object fades out as it shrinks
4. Once fully absorbed (radius < 1), remove from array

Animation properties:
- `absorbProgress` (0 to 1)
- `absorbSpeed` ~= 8 (completes in ~0.125s)
- Easing: ease-out for snappy feel

Render during absorption:
```javascript
if (this.absorbed) {
    const t = this.absorbProgress;
    const scale = 1 - t;  // shrinks to 0
    const alpha = 1 - t;  // fades out
    // Move toward player during animation
}
```

<verify>
Objects visually shrink and fly into player.
Animation feels satisfying and "sucky".
No pop-in or jarring transitions.
</verify>
</task>

<task id="5" name="Player growth visual feedback" depends_on="3">
Add visual feedback when player grows:

1. **Pulse effect:** Brief radius overshoot then settle
   - When grow() called, add to `pulseAmount`
   - Pulse decays over time
   - Rendered radius = radius + sin(pulsePhase) * pulseAmount

2. **Glow intensifies:** Brighter highlight during growth
   - Track `recentGrowth` (decays over ~0.5s)
   - Increase gradient brightness when recentGrowth > 0

3. **Subtle particles:** (optional) Small sparkles on absorption
   - 3-5 tiny circles that pop and fade
   - Match absorbed object's color

<verify>
Player visually "reacts" when absorbing.
Growth feels rewarding and juicy.
Effects don't obscure gameplay.
</verify>
</task>

<task id="6" name="Blocking collision response" depends_on="2">
Polish the blocking interaction when hitting large objects:

1. **Pushback:** Move player outside collision
   ```javascript
   const overlap = collisionDistance - distance;
   const pushX = (dx / distance) * overlap;
   const pushY = (dy / distance) * overlap;
   player.x += pushX;
   player.y += pushY;
   ```

2. **Velocity reflection:** Bounce off with dampening
   ```javascript
   const dot = player.velocityX * dx + player.velocityY * dy;
   player.velocityX -= 1.5 * dot * dx / (distance * distance);
   player.velocityY -= 1.5 * dot * dy / (distance * distance);
   // Apply 40% dampening
   player.velocityX *= 0.6;
   player.velocityY *= 0.6;
   ```

3. **Brief shake:** Subtle camera/player shake (2-3 frames)

<verify>
Player bounces off large objects naturally.
Can't clip through large objects.
Bounce feels physical, not glitchy.
</verify>
</task>

<task id="7" name="Progressive unlocking" depends_on="3,6">
Verify the core gameplay loop works:

Test sequence:
1. Start game - player is small (radius 30)
2. Absorb several small objects (radius 10-20)
3. Player grows to radius ~40
4. Objects that blocked before (radius 35-40) now absorbable
5. Continue growing until largest objects absorbable

Track player size milestones:
- Starting: 30
- Small growth: 40 (can absorb mediums)
- Medium growth: 60 (can absorb large-mediums)
- Large: 80+ (can absorb everything)

<verify>
Objects that blocked player earlier become absorbable after growth.
Clear sense of progression from small to large.
Eventually player can absorb all objects on screen.
</verify>
</task>

## must_haves

Goal: Player can absorb smaller objects and grow, creating the core Katamari feel

- [ ] Rolling into small object absorbs it with animation
- [ ] Player visibly grows after absorbing objects
- [ ] Large objects block/bounce the player
- [ ] Previously-blocking objects become absorbable after growth
- [ ] Absorption feels satisfying (animation, feedback)
- [ ] Growth feels rewarding (visual pulse/glow)
