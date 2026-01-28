/**
 * AudioManager - Handles all game audio using Web Audio API
 * Creates cozy ambient soundscape and satisfying collection sounds
 */
export class AudioManager {
    constructor() {
        this.context = null;
        this.masterGain = null;
        this.initialized = false;
        this.ambientOscillators = null;
    }
    
    /**
     * Initialize audio context on first user interaction (required for mobile)
     */
    async init() {
        if (this.initialized) return;
        
        this.context = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.context.createGain();
        this.masterGain.connect(this.context.destination);
        this.masterGain.gain.value = 0.5;
        this.initialized = true;
    }
    
    /**
     * Resume context if suspended (mobile requirement)
     */
    async resume() {
        if (this.context && this.context.state === 'suspended') {
            await this.context.resume();
        }
    }
    
    /**
     * Start ambient drone - warm, cozy chord progression
     * Uses multiple oscillators with slight detune for richness
     */
    startAmbient() {
        if (!this.initialized || this.ambientOscillators) return;
        
        // Create warm pad sound with multiple oscillators
        // C2, G2, C3 - cozy, warm chord
        const frequencies = [65.41, 98.00, 130.81];
        this.ambientOscillators = [];
        
        const ambientGain = this.context.createGain();
        ambientGain.gain.value = 0.12; // Soft background level
        ambientGain.connect(this.masterGain);
        
        frequencies.forEach(freq => {
            const osc = this.context.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            // Add slight detune for warmth and organic feel
            osc.detune.value = Math.random() * 10 - 5;
            
            // Low-pass filter for softness
            const filter = this.context.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 400;
            filter.Q.value = 0.5;
            
            osc.connect(filter);
            filter.connect(ambientGain);
            osc.start();
            
            this.ambientOscillators.push({ osc, filter });
        });
    }
    
    /**
     * Stop ambient drone smoothly
     */
    stopAmbient() {
        if (this.ambientOscillators) {
            this.ambientOscillators.forEach(({ osc }) => {
                try {
                    osc.stop();
                } catch (e) {
                    // Oscillator may already be stopped
                }
            });
            this.ambientOscillators = null;
        }
    }
    
    /**
     * Play satisfying "plop" collection sound
     * Pitch varies based on object size - larger = deeper
     * @param {number} objectRadius - Radius of absorbed object
     */
    playCollect(objectRadius = 20) {
        if (!this.initialized) return;
        
        const now = this.context.currentTime;
        
        // Larger objects = lower pitch, smaller = higher
        // Map radius 10-80 to frequency multiplier 1.5-0.7
        const sizeNorm = Math.min(Math.max((objectRadius - 10) / 70, 0), 1);
        const pitchMult = 1.5 - sizeNorm * 0.8;
        
        // Create oscillator for main tone
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600 * pitchMult, now);
        osc.frequency.exponentialRampToValueAtTime(200 * pitchMult, now + 0.12);
        
        // Volume envelope - quick attack, smooth decay
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start(now);
        osc.stop(now + 0.15);
    }
    
    /**
     * Set master volume
     * @param {number} volume - 0 to 1
     */
    setVolume(volume) {
        if (this.masterGain) {
            this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
        }
    }
    
    /**
     * Mute/unmute all audio
     * @param {boolean} muted
     */
    setMuted(muted) {
        if (this.masterGain) {
            this.masterGain.gain.value = muted ? 0 : 0.5;
        }
    }
}
