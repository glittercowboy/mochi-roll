/**
 * World Objects for Mochi Roll
 * Colorful collectible objects with various shapes and sizes
 */

// Pastel color palette for mochi aesthetic
const PASTEL_COLORS = [
    '#FFB5E8', // Pink
    '#B5DEFF', // Blue
    '#B5FFB8', // Green
    '#FFFFB5', // Yellow
    '#FFD9B5', // Peach
    '#DDB5FF', // Purple
    '#B5FFF6', // Mint
    '#FFC9DE', // Rose
];

// Shape types
const SHAPES = ['sphere', 'pill', 'cube'];

/**
 * GameObject - Base class for world objects
 */
export class GameObject {
    constructor(x, y, radius, color = null, shape = null) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.radius = radius;
        this.baseRadius = radius;
        this.color = color || PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
        this.shape = shape || SHAPES[Math.floor(Math.random() * SHAPES.length)];
        this.absorbed = false;
        this.absorbProgress = 0;
        this.absorbTargetX = 0;
        this.absorbTargetY = 0;
        
        // Slight rotation for visual interest (cubes)
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.5;
    }
    
    /**
     * Update object state
     * @param {number} deltaTime 
     */
    update(deltaTime) {
        // Rotate slowly for visual interest
        this.rotation += this.rotationSpeed * deltaTime;
        
        // Handle absorption animation
        if (this.absorbed && this.absorbProgress < 1) {
            this.absorbProgress += deltaTime * 5; // Absorb over 0.2s
            this.absorbProgress = Math.min(1, this.absorbProgress);
            
            // Ease-in-out for smooth fly-in
            const t = this.easeInOutCubic(this.absorbProgress);
            
            // Fly toward player (absorb target)
            this.x = this.startX + (this.absorbTargetX - this.startX) * t;
            this.y = this.startY + (this.absorbTargetY - this.startY) * t;
            
            // Shrink as it approaches
            this.radius = this.baseRadius * (1 - t * 0.9);
            
            // Spin faster as absorbed
            this.rotationSpeed += deltaTime * 20;
        }
    }
    
    /**
     * Ease-in-out cubic for smooth animations
     * @param {number} t - Progress 0-1
     * @returns {number}
     */
    easeInOutCubic(t) {
        return t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    /**
     * Get effective collision radius
     * @returns {number}
     */
    getCollisionRadius() {
        return this.radius;
    }
    
    /**
     * Check if object is fully absorbed
     * @returns {boolean}
     */
    isFullyAbsorbed() {
        return this.absorbed && this.absorbProgress >= 1;
    }
    
    /**
     * Render the object
     * @param {CanvasRenderingContext2D} ctx 
     */
    render(ctx) {
        if (this.isFullyAbsorbed()) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        switch (this.shape) {
            case 'sphere':
                this.renderSphere(ctx);
                break;
            case 'pill':
                this.renderPill(ctx);
                break;
            case 'cube':
                this.renderCube(ctx);
                break;
        }
        
        ctx.restore();
    }
    
    /**
     * Render sphere shape with radial gradient
     * @param {CanvasRenderingContext2D} ctx 
     */
    renderSphere(ctx) {
        const r = this.radius;
        
        // Shadow
        ctx.beginPath();
        ctx.ellipse(r * 0.1, r * 0.15, r * 0.8, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fill();
        
        // Main sphere with radial gradient
        const gradient = ctx.createRadialGradient(
            -r * 0.3, -r * 0.3, 0,
            0, 0, r
        );
        gradient.addColorStop(0, this.lightenColor(this.color, 40));
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 20));
        
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Highlight
        ctx.beginPath();
        ctx.arc(-r * 0.3, -r * 0.3, r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
    }
    
    /**
     * Render pill/capsule shape
     * @param {CanvasRenderingContext2D} ctx 
     */
    renderPill(ctx) {
        const r = this.radius;
        const width = r * 2;
        const height = r * 1.2;
        const capRadius = height / 2;
        
        ctx.rotate(this.rotation);
        
        // Shadow
        ctx.beginPath();
        ctx.ellipse(r * 0.1, r * 0.2, width * 0.5, height * 0.25, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fill();
        
        // Gradient for pill
        const gradient = ctx.createLinearGradient(-width/2, -height/2, width/2, height/2);
        gradient.addColorStop(0, this.lightenColor(this.color, 30));
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 20));
        
        // Draw capsule shape
        ctx.beginPath();
        ctx.moveTo(-width/2 + capRadius, -height/2);
        ctx.lineTo(width/2 - capRadius, -height/2);
        ctx.arc(width/2 - capRadius, 0, capRadius, -Math.PI/2, Math.PI/2);
        ctx.lineTo(-width/2 + capRadius, height/2);
        ctx.arc(-width/2 + capRadius, 0, capRadius, Math.PI/2, -Math.PI/2);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Highlight
        ctx.beginPath();
        ctx.ellipse(-width * 0.25, -height * 0.2, width * 0.15, height * 0.1, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();
    }
    
    /**
     * Render cube/rounded square shape
     * @param {CanvasRenderingContext2D} ctx 
     */
    renderCube(ctx) {
        const r = this.radius;
        const size = r * 1.6;
        const cornerRadius = size * 0.2;
        
        ctx.rotate(this.rotation);
        
        // Shadow
        ctx.beginPath();
        ctx.ellipse(r * 0.15, r * 0.2, size * 0.5, size * 0.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fill();
        
        // Gradient
        const gradient = ctx.createLinearGradient(-size/2, -size/2, size/2, size/2);
        gradient.addColorStop(0, this.lightenColor(this.color, 35));
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 25));
        
        // Rounded rectangle
        ctx.beginPath();
        ctx.roundRect(-size/2, -size/2, size, size, cornerRadius);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Highlight
        ctx.beginPath();
        ctx.roundRect(-size/2 + size * 0.15, -size/2 + size * 0.15, size * 0.25, size * 0.15, cornerRadius * 0.5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fill();
    }
    
    /**
     * Lighten a hex color
     * @param {string} color 
     * @param {number} percent 
     * @returns {string}
     */
    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }
    
    /**
     * Darken a hex color
     * @param {string} color 
     * @param {number} percent 
     * @returns {string}
     */
    darkenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }
}

/**
 * ObjectManager - Handles spawning and managing world objects
 */
export class ObjectManager {
    constructor(worldWidth, worldHeight) {
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
        this.objects = [];
    }
    
    /**
     * Spawn objects with weighted size distribution
     * @param {number} count Number of objects to spawn
     * @param {number} excludeX X position to avoid (player start)
     * @param {number} excludeY Y position to avoid (player start)
     * @param {number} excludeRadius Radius around exclusion point
     */
    spawnObjects(count, excludeX = 0, excludeY = 0, excludeRadius = 100) {
        // Size distribution: 60% small, 30% medium, 10% large
        const sizeDistribution = [
            { weight: 0.60, minRadius: 10, maxRadius: 25 },  // Small
            { weight: 0.30, minRadius: 25, maxRadius: 45 },  // Medium
            { weight: 0.10, minRadius: 45, maxRadius: 80 },  // Large
        ];
        
        for (let i = 0; i < count; i++) {
            // Pick size category based on weight
            const rand = Math.random();
            let cumulative = 0;
            let sizeCategory = sizeDistribution[0];
            
            for (const category of sizeDistribution) {
                cumulative += category.weight;
                if (rand <= cumulative) {
                    sizeCategory = category;
                    break;
                }
            }
            
            // Random radius within category
            const radius = sizeCategory.minRadius + 
                Math.random() * (sizeCategory.maxRadius - sizeCategory.minRadius);
            
            // Find valid spawn position (not overlapping exclusion zone)
            let x, y;
            let attempts = 0;
            const maxAttempts = 50;
            
            do {
                x = radius + Math.random() * (this.worldWidth - radius * 2);
                y = radius + Math.random() * (this.worldHeight - radius * 2);
                attempts++;
            } while (
                attempts < maxAttempts &&
                this.distance(x, y, excludeX, excludeY) < excludeRadius + radius
            );
            
            // Create and add object
            const obj = new GameObject(x, y, radius);
            this.objects.push(obj);
        }
    }
    
    /**
     * Calculate distance between two points
     * @param {number} x1 
     * @param {number} y1 
     * @param {number} x2 
     * @param {number} y2 
     * @returns {number}
     */
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }
    
    /**
     * Get all objects
     * @returns {GameObject[]}
     */
    getObjects() {
        return this.objects;
    }
    
    /**
     * Clear all objects
     */
    clear() {
        this.objects = [];
    }
    
    /**
     * Remove an object
     * @param {GameObject} obj 
     */
    removeObject(obj) {
        const index = this.objects.indexOf(obj);
        if (index > -1) {
            this.objects.splice(index, 1);
        }
    }
    
    /**
     * Update all objects
     * @param {number} deltaTime 
     */
    update(deltaTime) {
        // Update objects and remove fully absorbed ones
        for (let i = this.objects.length - 1; i >= 0; i--) {
            const obj = this.objects[i];
            obj.update(deltaTime);
            
            if (obj.isFullyAbsorbed()) {
                this.objects.splice(i, 1);
            }
        }
    }
    
    /**
     * Render all objects (sorted by size for depth effect - larger behind)
     * @param {CanvasRenderingContext2D} ctx 
     */
    render(ctx) {
        // Sort by radius (larger objects render first = behind)
        const sorted = [...this.objects].sort((a, b) => b.radius - a.radius);
        
        for (const obj of sorted) {
            obj.render(ctx);
        }
    }
}
