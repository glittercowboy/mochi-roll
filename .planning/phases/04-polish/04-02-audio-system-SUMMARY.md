# Summary: Audio System - Ambient Music & Collection Sounds

## What Was Built

A complete procedural audio system using Web Audio API that provides:
- **Ambient drone**: A warm, cozy chord (C2-G2-C3) with sine oscillators, slight detune for organic warmth, and low-pass filtering for softness
- **Collection sounds**: Satisfying "plop" sounds with pitch variation based on object size (smaller objects = higher pitch)
- **Mobile-compatible initialization**: Audio context starts on first user interaction (touch/click) to comply with browser autoplay policies

## Tasks Completed

| Task | What We Did | Commit | Status |
|------|-------------|--------|--------|
| 1 | Created AudioManager class with init(), resume() | cbfdc23 | ✓ Complete |
| 2 | Added procedural ambient drone with oscillators | cbfdc23 | ✓ Complete |
| 3 | Added collection sound effect (plop) | cbfdc23 | ✓ Complete |
| 4 | Integrated audio into Game class | 6c61af0 | ✓ Complete |
| 5 | Added pitch variation based on object size | cbfdc23 | ✓ Complete |

## Deviations from Plan

None - all features implemented as specified.

## Decisions Made

- **Oscillator-based audio**: Used procedural audio generation instead of audio files for zero download overhead
- **Volume levels**: Ambient at 0.12, collection at 0.25 - soft enough to be cozy, not overwhelming
- **Pitch mapping**: Object radius 10-80 maps to pitch multiplier 1.5-0.7 (smaller = higher pitch)
- **Filter settings**: Low-pass at 400Hz with Q=0.5 for ambient warmth
- **Chord choice**: C2, G2, C3 (perfect fifth + octave) for harmonic, cozy feeling

## must_haves Status

Goal: User hears ambient music that feels cozy/chill AND satisfying "plop" when absorbing objects

- [✓] Ambient soundscape plays (soft, warm drone)
- [✓] Ambient starts on first interaction (mobile-compatible)
- [✓] Collection sound plays on each absorption
- [✓] Collection sound is satisfying "plop" or chime
- [✓] Sound varies by object size (adds interest)
- [✓] Audio doesn't cause performance issues

**Status:** PASS (6/6 must_haves delivered)

## Files Modified

- `src/audio.js` (new) - AudioManager class with all audio functionality
- `src/game.js` - Integration: import, createAudio(), initAudio(), event listeners, playCollect() calls

## Technical Details

### AudioManager API
```javascript
audio.init()           // Initialize AudioContext (call on user interaction)
audio.resume()         // Resume if suspended (mobile requirement)
audio.startAmbient()   // Start background drone
audio.stopAmbient()    // Stop background drone
audio.playCollect(r)   // Play collection sound, pitch based on radius r
audio.setVolume(v)     // Set master volume 0-1
audio.setMuted(bool)   // Mute/unmute all audio
```

### Integration Points
- First touchstart/click triggers `initAudio()` + `startAmbient()`
- Each `absorbObject()` call triggers `playCollect(obj.baseRadius)`
- Audio persists through game restart (ambient continues)

## Next Steps

- Consider adding a mute toggle button for accessibility
- Future: Could add celebration sound on win condition
- Volume controls could be exposed in a settings UI
