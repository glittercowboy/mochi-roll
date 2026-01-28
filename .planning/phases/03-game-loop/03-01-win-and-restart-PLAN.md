---
wave: 1
depends_on: []
files_modified: [src/game.js, src/player.js, src/winscreen.js]
autonomous: true
---

# Plan: Win Condition and Game Restart

## Goal
Game detects when player has grown large enough to fill most of the screen, shows a celebratory win screen, and allows restart to play again.

## Tasks

<task id="1" name="Add win condition check to Game class">
Add win detection logic to `Game.update()`. Player wins when their diameter covers a significant portion of the screen (e.g., radius >= 40% of the smaller screen dimension).

Implementation:
- Add `gameState` property: 'playing' | 'won'
- Add `winThresholdRatio` constant (0.4 = 40% of min(width, height))
- In `update()`, after player growth, check: `player.radius >= Math.min(width, height) * winThresholdRatio`
- When triggered, set `gameState = 'won'` and stop the game loop update logic (but keep rendering)
- Add getter `isWon()` for checking state

Location: `src/game.js`

<verify>
When player absorbs enough objects to reach 40% of screen dimension, `game.gameState` becomes 'won' and physics/collisions stop updating.
</verify>
</task>

<task id="2" name="Create WinScreen component" depends_on="1">
Create new `WinScreen` class that renders a celebratory overlay when player wins.

Implementation in `src/winscreen.js`:
- Export `WinScreen` class
- Constructor takes (width, height)
- Properties: `visible`, `animationProgress` (0-1), `particles[]`
- `show()` method: sets visible=true, starts animation, spawns confetti particles
- `update(deltaTime)`: animate progress, update particles
- `render(ctx)`: 
  - Semi-transparent overlay (soft pastel wash)
  - "You Won!" text with scale-in animation
  - Player's final size displayed: "You grew to Xpx!"
  - "Tap to play again" prompt (pulsing)
  - Falling confetti particles in pastel colors
- Pastel aesthetic: use soft gradients, rounded feel

<verify>
WinScreen renders overlay with animated "You Won!" text, final size, restart prompt, and confetti particles.
</verify>
</task>

<task id="3" name="Integrate WinScreen into Game" depends_on="2">
Wire up WinScreen to Game class for display and interaction.

Implementation in `src/game.js`:
- Import WinScreen
- Create `this.winScreen = new WinScreen(width, height)` in constructor
- When `gameState` becomes 'won', call `this.winScreen.show(this.player.radius)`
- In `render()`: if gameState === 'won', render winScreen after everything else
- In `update()`: if gameState === 'won', only update winScreen (for animations)
- Handle resize: update winScreen dimensions

<verify>
When player wins, game shows animated WinScreen overlay with celebration effects.
</verify>
</task>

<task id="4" name="Implement restart functionality" depends_on="3">
Add ability to restart game after winning by tapping the screen.

Implementation:
- Add `restart()` method to Game class:
  - Reset `gameState = 'playing'`
  - Reset player to initial position and size (new Player at center with default radius)
  - Clear and respawn objects via ObjectManager
  - Hide winScreen
  - Resume game loop
- Add click/tap listener (on canvas) when in 'won' state:
  - On tap, call `restart()`
- WinScreen shows "Tap to play again" prompt

Also add to `Player` class:
- `reset(x, y)` method: resets position, radius, targetRadius, velocity, effects to initial values

<verify>
After winning, user can tap screen to restart. Game resets to initial state: player small at center, new objects spawned, game running.
</verify>
</task>

## must_haves

Goal: Game has a win condition and can be replayed

- [ ] Player grows large enough → game detects win (LOOP-01)
- [ ] Win state shows celebration screen with "You Won!" (LOOP-02)
- [ ] Win screen displays player's final size
- [ ] Confetti/particles add celebratory feel
- [ ] "Tap to play again" prompt is visible and pulsing
- [ ] Tapping after win restarts the game (LOOP-03)
- [ ] Restart resets player to initial small size at center
- [ ] Restart spawns fresh objects
- [ ] User can complete full play→win→restart→play cycle
