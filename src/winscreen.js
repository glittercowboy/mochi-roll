/**
 * WinScreen - Celebratory overlay shown when player wins
 */
export class WinScreen {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.visible = false;
        this.animationProgress = 0; // 0-1 for entrance animation
        this.finalRadius = 0;
        this.particles = [];
        
        // Animation timing
        this.animationDuration = 1.0; // seconds for entrance
        this.pulseTime = 0; // for "tap to play" pulse
        
        // Pastel confetti colors
        this.confettiColors = [
            '#FFB5C5', // pink
            '#B5D8FF', // light blue
            '#FFE5B5', // peach
            '#D4FFB5', // mint
            '#E5B5FF', // lavender
            '#FFFAB5', // cream yellow
        ];
    }
    
    /**
     * Show the win screen with final player size
     * @param {number} finalRadius - Player's final radius
     */
    show(finalRadius) {
        this.visible = true;
        this.finalRadius = Math.round(finalRadius);
        this.animationProgress = 0;
        this.pulseTime = 0;
        this.spawnConfetti();
    }
    
    /**
     * Hide the win screen
     */
    hide() {
        this.visible = false;
        this.particles = [];
    }
    
    /**
     * Spawn confetti particles
     */
    spawnConfetti() {
        this.particles = [];
        const particleCount = 60;
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: -20 - Math.random() * 200, // Start above screen
                vx: (Math.random() - 0.5) * 100,
                vy: 80 + Math.random() * 120,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 5,
                size: 8 + Math.random() * 12,
                color: this.confettiColors[Math.floor(Math.random() * this.confettiColors.length)],
                shape: Math.random() > 0.5 ? 'rect' : 'circle',
            });
        }
    }
    
    /**
     * Update screen dimensions
     * @param {number} width 
     * @param {number} height 
     */
    resize(width, height) {
        this.width = width;
        this.height = height;
    }
    
    /**
     * Update animations
     * @param {number} deltaTime 
     */
    update(deltaTime) {
        if (!this.visible) return;
        
        // Progress entrance animation
        if (this.animationProgress < 1) {
            this.animationProgress += deltaTime / this.animationDuration;
            if (this.animationProgress > 1) this.animationProgress = 1;
        }
        
        // Update pulse time for "tap to play"
        this.pulseTime += deltaTime;
        
        // Update confetti particles
        for (const p of this.particles) {
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.rotation += p.rotationSpeed * deltaTime;
            
            // Add slight wave motion
            p.vx += Math.sin(p.y * 0.01) * 50 * deltaTime;
            
            // Slow down as they fall
            p.vy *= 0.998;
            
            // Wrap horizontally
            if (p.x < -20) p.x = this.width + 20;
            if (p.x > this.width + 20) p.x = -20;
        }
        
        // Remove particles that fell off screen and spawn new ones
        this.particles = this.particles.filter(p => p.y < this.height + 50);
        
        // Keep spawning confetti for continuous celebration
        while (this.particles.length < 40) {
            this.particles.push({
                x: Math.random() * this.width,
                y: -20,
                vx: (Math.random() - 0.5) * 100,
                vy: 80 + Math.random() * 120,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 5,
                size: 8 + Math.random() * 12,
                color: this.confettiColors[Math.floor(Math.random() * this.confettiColors.length)],
                shape: Math.random() > 0.5 ? 'rect' : 'circle',
            });
        }
    }
    
    /**
     * Ease out cubic function
     * @param {number} t 
     * @returns {number}
     */
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    /**
     * Ease out back function (overshoots slightly)
     * @param {number} t 
     * @returns {number}
     */
    easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    
    /**
     * Render the win screen overlay
     * @param {CanvasRenderingContext2D} ctx 
     */
    render(ctx) {
        if (!this.visible) return;
        
        const progress = this.easeOutCubic(this.animationProgress);
        
        // Semi-transparent pastel overlay
        ctx.save();
        ctx.fillStyle = `rgba(255, 240, 245, ${0.85 * progress})`;
        ctx.fillRect(0, 0, this.width, this.height);
        
        // Render confetti behind text
        this.renderConfetti(ctx);
        
        // "You Won!" text with scale-in animation
        const textScale = this.easeOutBack(Math.min(this.animationProgress * 1.5, 1));
        const centerX = this.width / 2;
        const centerY = this.height / 2 - 60;
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(textScale, textScale);
        
        // Text shadow
        ctx.font = 'bold 64px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(255, 143, 171, 0.3)';
        ctx.fillText('You Won!', 4, 4);
        
        // Main text with gradient
        const textGradient = ctx.createLinearGradient(-150, -30, 150, 30);
        textGradient.addColorStop(0, '#FF8FAB');
        textGradient.addColorStop(0.5, '#FFB5C5');
        textGradient.addColorStop(1, '#FF8FAB');
        ctx.fillStyle = textGradient;
        ctx.fillText('You Won!', 0, 0);
        
        ctx.restore();
        
        // Final size display
        if (this.animationProgress > 0.3) {
            const sizeProgress = this.easeOutCubic(Math.min((this.animationProgress - 0.3) / 0.4, 1));
            ctx.globalAlpha = sizeProgress;
            
            ctx.font = '28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#666';
            ctx.fillText(`You grew to ${this.finalRadius}px!`, centerX, centerY + 60);
            
            ctx.globalAlpha = 1;
        }
        
        // "Tap to play again" prompt with pulse
        if (this.animationProgress > 0.6) {
            const tapProgress = this.easeOutCubic(Math.min((this.animationProgress - 0.6) / 0.4, 1));
            const pulse = 0.9 + 0.1 * Math.sin(this.pulseTime * 3);
            
            ctx.globalAlpha = tapProgress * pulse;
            ctx.font = '24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#888';
            ctx.fillText('Tap to play again', centerX, centerY + 140);
            
            ctx.globalAlpha = 1;
        }
        
        ctx.restore();
    }
    
    /**
     * Render confetti particles
     * @param {CanvasRenderingContext2D} ctx 
     */
    renderConfetti(ctx) {
        for (const p of this.particles) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            
            if (p.shape === 'rect') {
                ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        }
    }
}
