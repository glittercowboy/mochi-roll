/**
 * Player class - represents the mochi ball
 */
export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 30;
        this.targetRadius = 30;
        this.velocityX = 0;
        this.velocityY = 0;
        
        // Soft pastel pink color
        this.color = '#FFB5C5';
        this.shadowColor = '#FF8FAB';
        
        // Growth animation
        this.growthSpeed = 8; // Lerp speed for smooth growth
        
        // Visual feedback effects
        this.pulseScale = 1;
        this.pulseVelocity = 0;
        this.glowIntensity = 0;
        this.bounceSquash = 1; // 1 = normal, < 1 = squashed
    }
    
    /**
     * Update player position based on velocity
     * @param {number} deltaTime - Time since last frame in seconds
     */
    update(deltaTime) {
        this.x += this.velocityX * deltaTime;
        this.y += this.velocityY * deltaTime;
        
        // Smooth growth animation (lerp toward target radius)
        if (this.radius !== this.targetRadius) {
            const diff = this.targetRadius - this.radius;
            const change = diff * this.growthSpeed * deltaTime;
            
            // Snap if close enough
            if (Math.abs(diff) < 0.1) {
                this.radius = this.targetRadius;
            } else {
                this.radius += change;
            }
        }
        
        // Update pulse effect (spring physics)
        const pulseDamping = 8;
        const pulseStiffness = 150;
        const pulseTarget = 1;
        
        const pulseForce = (pulseTarget - this.pulseScale) * pulseStiffness;
        this.pulseVelocity += pulseForce * deltaTime;
        this.pulseVelocity *= Math.exp(-pulseDamping * deltaTime);
        this.pulseScale += this.pulseVelocity * deltaTime;
        
        // Decay glow intensity
        this.glowIntensity *= Math.exp(-5 * deltaTime);
        if (this.glowIntensity < 0.01) this.glowIntensity = 0;
        
        // Recover bounce squash
        this.bounceSquash += (1 - this.bounceSquash) * 10 * deltaTime;
        if (Math.abs(1 - this.bounceSquash) < 0.01) this.bounceSquash = 1;
    }
    
    /**
     * Grow the player to a new radius with animation
     * @param {number} newRadius - Target radius to grow to
     */
    grow(newRadius) {
        if (newRadius > this.targetRadius) {
            this.targetRadius = newRadius;
            
            // Trigger pulse effect (grow burst)
            this.pulseVelocity = 3;
            
            // Trigger glow
            this.glowIntensity = 1;
        }
    }
    
    /**
     * Trigger bounce feedback when hitting a blocking object
     */
    triggerBounce() {
        this.bounceSquash = 0.7;
    }
    
    /**
     * Set player position
     * @param {number} x 
     * @param {number} y 
     */
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }
    
    /**
     * Set player velocity
     * @param {number} vx 
     * @param {number} vy 
     */
    setVelocity(vx, vy) {
        this.velocityX = vx;
        this.velocityY = vy;
    }
    
    /**
     * Reset player to initial state at given position
     * @param {number} x 
     * @param {number} y 
     */
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 30;
        this.targetRadius = 30;
        this.velocityX = 0;
        this.velocityY = 0;
        
        // Reset visual effects
        this.pulseScale = 1;
        this.pulseVelocity = 0;
        this.glowIntensity = 0;
        this.bounceSquash = 1;
    }
    
    /**
     * Render the player ball on canvas
     * @param {CanvasRenderingContext2D} ctx 
     */
    render(ctx) {
        ctx.save();
        
        // Calculate effective radius with pulse and squash
        const effectiveRadius = this.radius * this.pulseScale;
        const scaleX = this.bounceSquash < 1 ? 1 + (1 - this.bounceSquash) * 0.3 : 1;
        const scaleY = this.bounceSquash;
        
        // Draw glow effect when growing
        if (this.glowIntensity > 0) {
            const glowRadius = effectiveRadius * (1.3 + this.glowIntensity * 0.5);
            const glowGradient = ctx.createRadialGradient(
                this.x, this.y, effectiveRadius * 0.8,
                this.x, this.y, glowRadius
            );
            glowGradient.addColorStop(0, `rgba(255, 200, 220, ${this.glowIntensity * 0.6})`);
            glowGradient.addColorStop(0.5, `rgba(255, 180, 200, ${this.glowIntensity * 0.3})`);
            glowGradient.addColorStop(1, 'rgba(255, 180, 200, 0)');
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, glowRadius, 0, Math.PI * 2);
            ctx.fillStyle = glowGradient;
            ctx.fill();
        }
        
        // Apply squash/stretch transform
        ctx.translate(this.x, this.y);
        ctx.scale(scaleX, scaleY);
        ctx.translate(-this.x, -this.y);
        
        // Draw shadow (adjusted for squash)
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y + 3 / scaleY, effectiveRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fill();
        
        // Draw main ball with gradient
        const gradient = ctx.createRadialGradient(
            this.x - effectiveRadius * 0.3,
            this.y - effectiveRadius * 0.3,
            0,
            this.x,
            this.y,
            effectiveRadius
        );
        gradient.addColorStop(0, '#FFE4EC');
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, this.shadowColor);
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, effectiveRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Add highlight
        ctx.beginPath();
        ctx.arc(
            this.x - effectiveRadius * 0.3,
            this.y - effectiveRadius * 0.3,
            effectiveRadius * 0.2,
            0,
            Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
        
        ctx.restore();
    }
}
