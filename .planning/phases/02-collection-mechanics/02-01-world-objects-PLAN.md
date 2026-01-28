---
wave: 1
depends_on: []
files_modified: [src/objects.js, src/game.js]
autonomous: true
---

# Plan: World Objects System

## Goal
Populate the level with colorful, varied objects of different sizes that the player can interact with.

## Tasks

<task id="1" name="Create GameObject base class">
Create `src/objects.js` with a base GameObject class that represents absorbable world objects.

Properties:
- x, y (position)
- radius (collision bounds - all objects use circular collision)
- baseRadius (original size for reference)
- color (pastel color from palette)
- shape ('sphere' | 'pill' | 'cube')
- absorbed (boolean, false by default)
- absorbProgress (0-1 for animation)

Methods:
- update(deltaTime) - handles animation state
- render(ctx) - draws the object
- getCollisionRadius() - returns current radius

<verify>
Objects class exists with all properties and methods defined.
Can instantiate: `new GameObject(100, 100, 20, 'sphere')`
</verify>
</task>

<task id="2" name="Implement shape rendering" depends_on="1">
Add rendering for 3 shape types in GameObject.render():

**Sphere:** Radial gradient (like player), lighter center, darker edge
**Pill:** Rounded rectangle (capsule shape), horizontal orientation  
**Cube:** Rounded square with soft corners (borderRadius ~30%)

All shapes should:
- Use pastel color palette matching game aesthetic
- Have subtle shadow offset (+3, +3)
- Include small highlight for depth

Color palette (soft pastels):
- #B5D8FF (sky blue)
- #C5FFB5 (mint green)  
- #FFE5B5 (peach)
- #E5B5FF (lavender)
- #B5FFEC (aqua)
- #FFB5B5 (coral)

<verify>
Each shape type renders correctly with gradients and shadows.
Visual style matches mochi aesthetic.
</verify>
</task>

<task id="3" name="Create ObjectManager class" depends_on="1">
Add ObjectManager class to `src/objects.js` to handle object spawning and management.

Properties:
- objects[] - array of all GameObjects
- minObjectRadius: 10
- maxObjectRadius: 80

Methods:
- spawnObjects(count, playerRadius, worldWidth, worldHeight) - creates random objects
- getObjects() - returns object array
- removeObject(obj) - removes from array
- update(deltaTime) - updates all objects
- render(ctx) - renders all objects (sorted by y for depth)

Spawning logic:
- Random position within world bounds (with padding)
- Random radius between min/max, weighted toward smaller
- Random shape from ['sphere', 'pill', 'cube']
- Random color from palette
- Don't spawn too close to center (player start area)

<verify>
ObjectManager can spawn 50+ objects without overlapping player start.
Objects distributed across world with size variety.
</verify>
</task>

<task id="4" name="Integrate objects into Game class" depends_on="3">
Update `src/game.js` to include ObjectManager:

1. Import ObjectManager
2. Add `this.objectManager = null` to constructor
3. Create objectManager in new `createObjects()` method
4. Call `objectManager.spawnObjects(50, playerRadius, width, height)` on create
5. Add `objectManager.update(deltaTime)` in update loop
6. Add `objectManager.render(ctx)` in render (before player, so player draws on top)

<verify>
Game starts with ~50 colorful objects visible on screen.
Objects are static (no movement yet - that's collection phase).
Player renders on top of objects.
</verify>
</task>

<task id="5" name="Size distribution tuning" depends_on="4">
Adjust object spawn distribution for good gameplay:

- 60% small (radius 10-25, absorbable early)
- 30% medium (radius 25-45, absorbable after some growth)
- 10% large (radius 45-80, goal objects)

Ensure at least some objects of each size tier exist.
Make small objects more clustered, large objects more spread out.

<verify>
Level feels populated but not cluttered.
Clear visual hierarchy of object sizes.
Player can see targets they can absorb vs ones they need to grow for.
</verify>
</task>

## must_haves

Goal: Level populated with objects of varying sizes

- [ ] Objects appear on screen in variety of sizes
- [ ] Objects have distinct shapes (sphere, pill, cube)
- [ ] Visual style matches soft pastel mochi aesthetic
- [ ] Small, medium, and large objects all present
- [ ] Objects don't spawn on player start position
