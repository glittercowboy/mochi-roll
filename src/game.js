import { Player } from './player.js';
import { Joystick } from './joystick.js';
import { ObjectManager } from './objects.js';
import { WinScreen } from './winscreen.js';
import { AudioManager } from './audio.js';

/**
 * Game class - handles canvas, game loop, and rendering
 */
export class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Track device pixel ratio for crisp rendering
        this.dpr = window.devicePixelRatio || 1;
        
        // Game state
        this.player = null;
        this.joystick = null;
        this.objectManager = null;
        this.lastTime = 0;
        this.isRunning = false;
        this.gameState = 'playing'; // 'playing' | 'won'
        
        // Win condition: player radius >= 40% of smaller screen dimension
        this.winThresholdRatio = 0.4;
        
        // Physics constants (tuned for mochi-like feel)
        this.acceleration = 800;     // Pixels per second squared
        this.maxSpeed = 400;         // Max velocity in pixels per second
        this.friction = 5;           // Friction coefficient (higher = more drag)
        this.minSpeed = 5;           // Velocity below this is zeroed
        
        // Bind methods
        this.gameLoop = this.gameLoop.bind(this);
        this.handleResize = this.handleResize.bind(this);
        
        // Setup
        this.setupCanvas();
        this.setupEventListeners();
        this.createPlayer();
        this.createJoystick();
        this.createObjects();
        this.createWinScreen();
        this.createAudio();
    }
    
    /**
     * Create audio manager (initialized on first user interaction)
     */
    createAudio() {
        this.audio = new AudioManager();
        this.audioInitialized = false;
    }
    
    /**
     * Initialize audio on first user interaction (browser requirement)
     */
    async initAudio() {
        if (this.audioInitialized) return;
        
        await this.audio.init();
        await this.audio.resume();
        this.audio.startAmbient();
        this.audioInitialized = true;
    }
    
    /**
     * Create win screen overlay
     */
    createWinScreen() {
        this.winScreen = new WinScreen(this.width, this.height);
    }
    
    /**
     * Setup canvas dimensions with devicePixelRatio for crisp rendering
     */
    setupCanvas() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        // Set display size
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';
        
        // Set actual size in memory (scaled for retina)
        this.canvas.width = width * this.dpr;
        this.canvas.height = height * this.dpr;
        
        // Scale context to match
        this.ctx.scale(this.dpr, this.dpr);
        
        // Store logical dimensions
        this.width = width;
        this.height = height;
        
        // Cache background gradient
        this.bgGradient = this.createBackgroundGradient();
    }
    
    /**
     * Create cached background gradient for performance
     * @returns {CanvasGradient}
     */
    createBackgroundGradient() {
        const gradient = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, 0,
            this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.7
        );
        gradient.addColorStop(0, '#FFF8F0');    // Warm cream center
        gradient.addColorStop(0.5, '#FFE8E8');  // Soft pink
        gradient.addColorStop(1, '#E8F0FF');    // Light blue edges
        return gradient;
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        window.addEventListener('resize', this.handleResize);
        
        // Prevent default touch behaviors and init audio on first touch
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.initAudio();
        }, { passive: false });
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
        
        // Tap to restart when game is won, and init audio on click
        this.canvas.addEventListener('click', () => {
            this.initAudio();
            if (this.gameState === 'won') {
                this.restart();
            }
        });
        this.canvas.addEventListener('touchend', (e) => {
            if (this.gameState === 'won' && e.changedTouches.length > 0) {
                this.restart();
            }
        });
    }
    
    /**
     * Handle window resize
     */
    handleResize() {
        this.dpr = window.devicePixelRatio || 1;
        this.setupCanvas();
        
        // Re-center player if exists
        if (this.player) {
            this.player.setPosition(this.width / 2, this.height / 2);
        }
        
        // Update win screen dimensions
        if (this.winScreen) {
            this.winScreen.resize(this.width, this.height);
        }
    }
    
    /**
     * Create the player ball at center
     */
    createPlayer() {
        this.player = new Player(this.width / 2, this.height / 2);
    }
    
    /**
     * Create and bind the joystick
     */
    createJoystick() {
        this.joystick = new Joystick();
        this.joystick.bindToElement(this.canvas);
    }
    
    /**
     * Create world objects
     */
    createObjects() {
        this.objectManager = new ObjectManager(this.width, this.height);
        // Spawn 50 objects, avoiding player start position
        this.objectManager.spawnObjects(
            50,
            this.width / 2,  // Player start X
            this.height / 2, // Player start Y
            this.player ? this.player.radius + 50 : 100 // Exclusion radius
        );
    }
    
    /**
     * Start the game loop
     */
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this.gameLoop);
    }
    
    /**
     * Stop the game loop
     */
    stop() {
        this.isRunning = false;
    }
    
    /**
     * Main game loop
     * @param {number} currentTime 
     */
    gameLoop(currentTime) {
        if (!this.isRunning) return;
        
        // Calculate delta time in seconds
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // Update
        this.update(deltaTime);
        
        // Render
        this.render();
        
        // Continue loop
        requestAnimationFrame(this.gameLoop);
    }
    
    /**
     * Check if player has won the game
     * @returns {boolean}
     */
    isWon() {
        return this.gameState === 'won';
    }
    
    /**
     * Restart the game after winning
     */
    restart() {
        // Reset game state
        this.gameState = 'playing';
        
        // Reset player to initial position and size
        if (this.player) {
            this.player.reset(this.width / 2, this.height / 2);
        }
        
        // Respawn objects
        if (this.objectManager) {
            this.objectManager.clear();
            this.objectManager.spawnObjects(
                50,
                this.width / 2,
                this.height / 2,
                this.player ? this.player.radius + 50 : 100
            );
        }
        
        // Hide win screen
        if (this.winScreen) {
            this.winScreen.hide();
        }
    }
    
    /**
     * Check win condition - player radius >= 40% of smaller screen dimension
     */
    checkWinCondition() {
        if (this.gameState !== 'playing') return;
        
        const winThreshold = Math.min(this.width, this.height) * this.winThresholdRatio;
        if (this.player.radius >= winThreshold) {
            this.gameState = 'won';
            if (this.winScreen) {
                this.winScreen.show(this.player.radius);
            }
        }
    }
    
    /**
     * Update game state
     * @param {number} deltaTime 
     */
    update(deltaTime) {
        if (!this.player) return;
        
        // When game is won, only update win screen animations
        if (this.gameState === 'won') {
            if (this.winScreen) {
                this.winScreen.update(deltaTime);
            }
            return;
        }
        
        // Get joystick input
        const dir = this.joystick ? this.joystick.getDirection() : { x: 0, y: 0, magnitude: 0 };
        
        // Apply acceleration from joystick
        if (dir.magnitude > 0) {
            this.player.velocityX += dir.x * this.acceleration * dir.magnitude * deltaTime;
            this.player.velocityY += dir.y * this.acceleration * dir.magnitude * deltaTime;
        }
        
        // Apply friction (exponential decay)
        const frictionFactor = Math.exp(-this.friction * deltaTime);
        this.player.velocityX *= frictionFactor;
        this.player.velocityY *= frictionFactor;
        
        // Cap max velocity
        const speed = Math.sqrt(
            this.player.velocityX * this.player.velocityX + 
            this.player.velocityY * this.player.velocityY
        );
        if (speed > this.maxSpeed) {
            const scale = this.maxSpeed / speed;
            this.player.velocityX *= scale;
            this.player.velocityY *= scale;
        }
        
        // Stop at low speeds
        if (speed < this.minSpeed) {
            this.player.velocityX = 0;
            this.player.velocityY = 0;
        }
        
        // Update position
        this.player.update(deltaTime);
        
        // Update world objects
        if (this.objectManager) {
            this.objectManager.update(deltaTime);
        }
        
        // Check collisions with objects
        this.checkCollisions()
        
        // Clamp to bounds
        const r = this.player.radius;
        if (this.player.x < r) {
            this.player.x = r;
            this.player.velocityX = 0;
        }
        if (this.player.x > this.width - r) {
            this.player.x = this.width - r;
            this.player.velocityX = 0;
        }
        if (this.player.y < r) {
            this.player.y = r;
            this.player.velocityY = 0;
        }
        if (this.player.y > this.height - r) {
            this.player.y = this.height - r;
            this.player.velocityY = 0;
        }
        
        // Check win condition after player growth
        this.checkWinCondition();
    }
    
    /**
     * Check collisions between player and world objects
     */
    checkCollisions() {
        if (!this.player || !this.objectManager) return;
        
        const objects = this.objectManager.getObjects();
        
        for (const obj of objects) {
            if (obj.absorbed) continue;
            
            // Calculate distance between centers
            const dx = obj.x - this.player.x;
            const dy = obj.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const collisionDistance = this.player.radius + obj.getCollisionRadius();
            
            // Check if colliding
            if (distance < collisionDistance) {
                // Determine if player can absorb (player >= obj * 1.1)
                const canAbsorb = this.player.radius >= obj.baseRadius * 1.1;
                
                if (canAbsorb) {
                    // Absorb the object
                    this.absorbObject(obj);
                } else {
                    // Bounce off the object
                    this.bounceOffObject(obj, dx, dy, distance, collisionDistance);
                }
            }
        }
    }
    
    /**
     * Absorb an object and grow the player
     * @param {GameObject} obj 
     */
    absorbObject(obj) {
        if (obj.absorbed) return;
        
        // Mark as absorbed (triggers fly-in and shrink animation)
        obj.absorbed = true;
        obj.startX = obj.x;
        obj.startY = obj.y;
        obj.absorbTargetX = this.player.x;
        obj.absorbTargetY = this.player.y;
        
        // Play collection sound (pitch varies by object size)
        if (this.audio) {
            this.audio.playCollect(obj.baseRadius);
        }
        
        // Calculate growth amount (area-based growth for balanced feel)
        const areaGain = Math.PI * obj.baseRadius * obj.baseRadius * 0.1;
        const currentArea = Math.PI * this.player.radius * this.player.radius;
        const newArea = currentArea + areaGain;
        const newRadius = Math.sqrt(newArea / Math.PI);
        
        // Trigger player growth
        this.player.grow(newRadius);
    }
    
    /**
     * Bounce player off a blocking object
     * @param {GameObject} obj 
     * @param {number} dx - X distance from player to object
     * @param {number} dy - Y distance from player to object
     * @param {number} distance - Current distance between centers
     * @param {number} collisionDistance - Minimum distance (sum of radii)
     */
    bounceOffObject(obj, dx, dy, distance, collisionDistance) {
        // Normalize collision vector (from player to object)
        const nx = dx / distance;
        const ny = dy / distance;
        
        // Push player out of collision
        const overlap = collisionDistance - distance;
        this.player.x -= nx * overlap;
        this.player.y -= ny * overlap;
        
        // Reflect velocity
        const dotProduct = this.player.velocityX * nx + this.player.velocityY * ny;
        
        // Only bounce if moving toward the object
        if (dotProduct > 0) {
            const bounceFactor = 0.6; // Energy retention
            this.player.velocityX -= 2 * dotProduct * nx * bounceFactor;
            this.player.velocityY -= 2 * dotProduct * ny * bounceFactor;
            
            // Trigger bounce feedback on player
            this.player.triggerBounce();
        }
    }
    
    /**
     * Render the game
     */
    render() {
        // Clear canvas with cached warm pastel radial gradient
        this.ctx.fillStyle = this.bgGradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Render world objects (behind player)
        if (this.objectManager) {
            this.objectManager.render(this.ctx);
        }
        
        // Render player
        if (this.player) {
            this.player.render(this.ctx);
        }
        
        // Render joystick overlay
        if (this.joystick) {
            this.joystick.render(this.ctx);
        }
        
        // Render win screen overlay (on top of everything)
        if (this.gameState === 'won' && this.winScreen) {
            this.winScreen.render(this.ctx);
        }
    }
}

// Initialize and start game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.start();
    
    // Expose for debugging
    window.game = game;
});
