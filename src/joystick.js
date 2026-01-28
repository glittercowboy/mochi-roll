/**
 * Joystick class - virtual touch joystick for mobile controls
 */
export class Joystick {
    constructor() {
        // State
        this.active = false;
        this.touchId = null;
        
        // Base position (where touch started)
        this.baseX = 0;
        this.baseY = 0;
        
        // Stick position (current touch position)
        this.stickX = 0;
        this.stickY = 0;
        
        // Configuration
        this.maxDistance = 50; // Max distance stick can move from base
    }
    
    /**
     * Get the current direction vector
     * @returns {{ x: number, y: number, magnitude: number }} Normalized direction and magnitude (0-1)
     */
    getDirection() {
        if (!this.active) {
            return { x: 0, y: 0, magnitude: 0 };
        }
        
        const dx = this.stickX - this.baseX;
        const dy = this.stickY - this.baseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) {
            return { x: 0, y: 0, magnitude: 0 };
        }
        
        // Normalize direction
        const x = dx / distance;
        const y = dy / distance;
        
        // Magnitude is 0-1 based on distance from base
        const magnitude = Math.min(distance / this.maxDistance, 1);
        
        return { x, y, magnitude };
    }
}
