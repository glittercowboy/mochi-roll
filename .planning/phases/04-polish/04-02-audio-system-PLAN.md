---
wave: 1
depends_on: []
files_modified: [src/audio.js, src/game.js, assets/sounds/]
autonomous: true
---

# Plan: Audio System - Ambient Music & Collection Sounds

## Goal
Add a cozy ambient soundscape and satisfying collection sounds to complete the sensory experience.

## Tasks

<task id="1" name="Create audio manager module">
Create `src/audio.js` with an AudioManager class using Web Audio API.

```javascript
export class AudioManager {
    constructor() {
        this.context = null;
        this.masterGain = null;
        this.initialized = false;
        this.ambientSource = null;
        this.ambientBuffer = null;
    }
    
    // Initialize on first user interaction (required for mobile)
    async init() {
        if (this.initialized) return;
        
        this.context = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.context.createGain();
        this.masterGain.connect(this.context.destination);
        this.masterGain.gain.value = 0.5;
        this.initialized = true;
    }
    
    // Resume context if suspended (mobile requirement)
    async resume() {
        if (this.context && this.context.state === 'suspended') {
            await this.context.resume();
        }
    }
}
```

<verify>
File exists at src/audio.js with AudioManager class.
Class has init(), resume() methods.
</verify>
</task>

<task id="2" name="Add procedural ambient drone" depends_on="1">
Generate a cozy ambient drone using oscillators (no external audio files needed).

Add to AudioManager:
```javascript
startAmbient() {
    if (!this.initialized || this.ambientSource) return;
    
    // Create warm pad sound with multiple oscillators
    const frequencies = [65.41, 98.00, 130.81]; // C2, G2, C3 - cozy chord
    this.ambientOscillators = [];
    
    const ambientGain = this.context.createGain();
    ambientGain.gain.value = 0.15; // Soft background level
    ambientGain.connect(this.masterGain);
    
    frequencies.forEach(freq => {
        const osc = this.context.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        
        // Add slight detune for warmth
        osc.detune.value = Math.random() * 10 - 5;
        
        // Low-pass filter for softness
        const filter = this.context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        
        osc.connect(filter);
        filter.connect(ambientGain);
        osc.start();
        
        this.ambientOscillators.push({ osc, filter });
    });
}

stopAmbient() {
    if (this.ambientOscillators) {
        this.ambientOscillators.forEach(({ osc }) => osc.stop());
        this.ambientOscillators = null;
    }
}
```

<verify>
- startAmbient() creates oscillators
- Sound is soft, warm, and not intrusive
- stopAmbient() cleanly stops the sound
</verify>
</task>

<task id="3" name="Add collection sound effect" depends_on="1">
Create a satisfying "plop" or chime sound for object absorption.

Add to AudioManager:
```javascript
playCollect() {
    if (!this.initialized) return;
    
    const now = this.context.currentTime;
    
    // Create a soft "plop" - sine wave with pitch envelope
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(now);
    osc.stop(now + 0.15);
}
```

This creates a satisfying descending "plop" that feels like something squishy being absorbed.

<verify>
- playCollect() creates a short, satisfying sound
- Sound is ~150ms, not jarring
- Multiple rapid calls don't cause audio glitches
</verify>
</task>

<task id="4" name="Integrate audio into game" depends_on="2,3">
Wire up the AudioManager in game.js:

1. Import AudioManager
2. Create instance in Game constructor
3. Initialize on first touch/click (mobile requirement)
4. Start ambient on game start
5. Call playCollect() in absorbObject()

Key integration points:
```javascript
// In Game constructor:
this.audio = new AudioManager();

// In setupEventListeners, add to touch/click handler:
const initAudio = async () => {
    await this.audio.init();
    await this.audio.resume();
    this.audio.startAmbient();
};
this.canvas.addEventListener('touchstart', initAudio, { once: true });
this.canvas.addEventListener('click', initAudio, { once: true });

// In absorbObject():
if (this.audio) this.audio.playCollect();

// In restart():
// Audio continues (ambient persists across restarts)
```

<verify>
- First touch/click initializes audio
- Ambient drone starts playing softly
- Each object absorbed plays collection sound
- Audio continues through win screen and restart
</verify>
</task>

<task id="5" name="Add pitch variation to collection sounds" depends_on="4">
Make collection sounds more interesting by varying pitch based on object size.

Modify playCollect() to accept size parameter:
```javascript
playCollect(objectRadius = 20) {
    if (!this.initialized) return;
    
    const now = this.context.currentTime;
    
    // Larger objects = lower pitch, smaller = higher
    // Map radius 10-80 to frequency multiplier 1.5-0.7
    const sizeNorm = Math.min(Math.max((objectRadius - 10) / 70, 0), 1);
    const pitchMult = 1.5 - sizeNorm * 0.8;
    
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(200 * pitchMult, now + 0.12);
    
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(now);
    osc.stop(now + 0.15);
}
```

Update absorbObject() call:
```javascript
if (this.audio) this.audio.playCollect(obj.baseRadius);
```

<verify>
- Small objects make higher-pitched plops
- Large objects make deeper, more satisfying plops
- Sound variation adds interest without being distracting
</verify>
</task>

## must_haves

Goal: User hears ambient music that feels cozy/chill AND satisfying "plop" when absorbing objects

- [ ] Ambient soundscape plays (soft, warm drone)
- [ ] Ambient starts on first interaction (mobile-compatible)
- [ ] Collection sound plays on each absorption
- [ ] Collection sound is satisfying "plop" or chime
- [ ] Sound varies by object size (adds interest)
- [ ] Audio doesn't cause performance issues
