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
        
        // Bind methods
        this.handleTouchStart = this.handleTouchStart.bind(this);
        this.handleTouchMove = this.handleTouchMove.bind(this);
        this.handleTouchEnd = this.handleTouchEnd.bind(this);
    }
    
    /**
     * Bind touch events to an element
     * @param {HTMLElement} element 
     */
    bindToElement(element) {
        element.addEventListener('touchstart', this.handleTouchStart, { passive: false });
        element.addEventListener('touchmove', this.handleTouchMove, { passive: false });
        element.addEventListener('touchend', this.handleTouchEnd, { passive: false });
        element.addEventListener('touchcancel', this.handleTouchEnd, { passive: false });
    }
    
    /**
     * Handle touch start - activate joystick at touch position
     * @param {TouchEvent} e 
     */
    handleTouchStart(e) {
        // Only activate if not already active
        if (this.active) return;
        
        const touch = e.touches[0];
        this.active = true;
        this.touchId = touch.identifier;
        
        // Set base and stick to touch position
        this.baseX = touch.clientX;
        this.baseY = touch.clientY;
        this.stickX = touch.clientX;
        this.stickY = touch.clientY;
    }
    
    /**
     * Handle touch move - update stick position, clamped to maxDistance
     * @param {TouchEvent} e 
     */
    handleTouchMove(e) {
        if (!this.active) return;
        
        // Find our touch
        const touch = this.findTouch(e.touches);
        if (!touch) return;
        
        const dx = touch.clientX - this.baseX;
        const dy = touch.clientY - this.baseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance <= this.maxDistance) {
            // Within range - use exact position
            this.stickX = touch.clientX;
            this.stickY = touch.clientY;
        } else {
            // Clamp to maxDistance
            const angle = Math.atan2(dy, dx);
            this.stickX = this.baseX + Math.cos(angle) * this.maxDistance;
            this.stickY = this.baseY + Math.sin(angle) * this.maxDistance;
        }
    }
    
    /**
     * Handle touch end - deactivate joystick
     * @param {TouchEvent} e 
     */
    handleTouchEnd(e) {
        if (!this.active) return;
        
        // Check if our touch ended
        const touch = this.findTouch(e.touches);
        if (!touch) {
            // Our touch is gone
            this.active = false;
            this.touchId = null;
        }
    }
    
    /**
     * Find our tracked touch in a touch list
     * @param {TouchList} touches 
     * @returns {Touch|null}
     */
    findTouch(touches) {
        for (let i = 0; i < touches.length; i++) {
            if (touches[i].identifier === this.touchId) {
                return touches[i];
            }
        }
        return null;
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
    
    /**
     * Render the joystick overlay
     * @param {CanvasRenderingContext2D} ctx 
     */
    render(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Draw base circle (60px diameter, gray 30% opacity)
        ctx.beginPath();
        ctx.arc(this.baseX, this.baseY, 60, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(128, 128, 128, 0.3)';
        ctx.fill();
        
        // Draw stick circle (25px radius, gray 50% opacity)
        ctx.beginPath();
        ctx.arc(this.stickX, this.stickY, 25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(128, 128, 128, 0.5)';
        ctx.fill();
        
        ctx.restore();
    }
}
