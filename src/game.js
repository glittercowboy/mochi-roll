import { Player } from './player.js';
import { Joystick } from './joystick.js';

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
        this.lastTime = 0;
        this.isRunning = false;
        
        // Bind methods
        this.gameLoop = this.gameLoop.bind(this);
        this.handleResize = this.handleResize.bind(this);
        
        // Setup
        this.setupCanvas();
        this.setupEventListeners();
        this.createPlayer();
        this.createJoystick();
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
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        window.addEventListener('resize', this.handleResize);
        
        // Prevent default touch behaviors
        this.canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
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
     * Update game state
     * @param {number} deltaTime 
     */
    update(deltaTime) {
        if (this.player) {
            this.player.update(deltaTime);
        }
    }
    
    /**
     * Render the game
     */
    render() {
        // Clear canvas with background color
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Render player
        if (this.player) {
            this.player.render(this.ctx);
        }
        
        // Render joystick overlay
        if (this.joystick) {
            this.joystick.render(this.ctx);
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
