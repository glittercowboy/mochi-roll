# Mochi Roll Roadmap

## Overview

**Total Phases:** 4  
**Total Requirements:** 18  
**Project Type:** Quick/Simple (single session)

---

## Phase 1: Movement Foundation

**Goal:** Player can roll around a mobile canvas with responsive joystick controls.

**Requirements:**
- **VIS-01**: Mobile-responsive canvas fills viewport
- **CORE-01**: Player ball moves smoothly in response to input
- **CTRL-01**: Virtual joystick overlay appears on touch
- **CTRL-02**: Joystick controls player ball direction and speed
- **CTRL-03**: Joystick works smoothly on mobile touch devices

**Success Criteria:**
1. User opens game on mobile and sees full-screen canvas with a ball
2. User touches screen and joystick appears under their thumb
3. User drags joystick and ball rolls smoothly in that direction
4. User releases and ball comes to a natural stop

---

## Phase 2: Collection Mechanics

**Goal:** Player can absorb smaller objects and grow, creating the core Katamari feel.

**Requirements:**
- **CORE-02**: Objects smaller than player can be absorbed on collision
- **CORE-03**: Player grows visually when absorbing objects
- **CORE-04**: Objects larger than player block movement (can't absorb yet)
- **CORE-05**: Level populated with objects of varying sizes
- **VIS-04**: Smooth animations for absorption effect
- **VIS-05**: Visual feedback when player grows

**Success Criteria:**
1. User sees various objects scattered across the level
2. User rolls into a small object and it gets absorbed (satisfying animation)
3. User notices their ball is now bigger after absorbing
4. User tries to absorb a larger object and gets blocked/bounced
5. User can eventually absorb objects that blocked them earlier (after growing)

---

## Phase 3: Game Loop

**Goal:** Game has a win condition and can be replayed.

**Requirements:**
- **LOOP-01**: Win condition triggers when player fills the screen
- **LOOP-02**: Win state displays with celebration/completion feel
- **LOOP-03**: Ability to restart after winning

**Success Criteria:**
1. User absorbs enough objects to grow very large
2. User sees a celebration screen when they reach the win size
3. User can tap to restart and play again from the beginning

---

## Phase 4: Polish

**Goal:** Game has the cozy, satisfying aesthetic with audio that completes the vibe.

**Requirements:**
- **VIS-02**: Soft gradient backgrounds with warm pastel palette
- **VIS-03**: Rounded shapes (spheres, pills, rounded cubes)
- **AUD-01**: Ambient background soundscape
- **AUD-02**: Satisfying collection sound on absorption

**Success Criteria:**
1. User sees warm pastel colors and soft gradients (not placeholder colors)
2. All objects have pleasing rounded shapes
3. User hears ambient music that feels cozy/chill
4. User hears a satisfying "plop" or chime when absorbing objects

---

## Dependency Graph

```
Phase 1 (Movement) 
    ↓
Phase 2 (Collection) ← Core game loop depends on movement
    ↓
Phase 3 (Game Loop) ← Win condition needs collection working
    ↓
Phase 4 (Polish) ← Visual/audio polish on working game
```

---

## Requirements Coverage

| REQ-ID | Phase | Description |
|--------|-------|-------------|
| VIS-01 | 1 | Mobile-responsive canvas |
| CORE-01 | 1 | Player moves smoothly |
| CTRL-01 | 1 | Joystick appears on touch |
| CTRL-02 | 1 | Joystick controls direction/speed |
| CTRL-03 | 1 | Joystick works on mobile |
| CORE-02 | 2 | Absorption on collision |
| CORE-03 | 2 | Player grows visually |
| CORE-04 | 2 | Larger objects block |
| CORE-05 | 2 | Level populated with objects |
| VIS-04 | 2 | Absorption animations |
| VIS-05 | 2 | Growth visual feedback |
| LOOP-01 | 3 | Win condition |
| LOOP-02 | 3 | Win state celebration |
| LOOP-03 | 3 | Restart ability |
| VIS-02 | 4 | Gradients, pastel palette |
| VIS-03 | 4 | Rounded shapes |
| AUD-01 | 4 | Ambient soundscape |
| AUD-02 | 4 | Collection sounds |

**Coverage: 18/18 (100%)**
