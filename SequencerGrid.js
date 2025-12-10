import { CONFIG } from './config.js';

export class SequencerGrid {
  constructor(scene, audioEngine) {
    this.scene = scene;
    this.audioEngine = audioEngine;
    this.cells = [];
    this.cellGraphics = [];
    this.glowEffects = [];
    this.innerGlowEffects = [];
    this.pulseTweens = [];
    
    // 6-PAGE MEMORY SYSTEM
    this.currentPage = 0; // 0-5 for pages 1-6
    this.pageStates = []; // Store 6 separate grid states
    this.chainMode = false;
    // Sound mode is now GLOBAL (not per-page)
    
    // Initialize 6 empty pages
    for (let i = 0; i < 6; i++) {
      this.pageStates.push(this.createEmptyPattern());
    }
    
    this.currentColumn = 0;
    this.stepTimer = 0;
    
    // Calculate timing (16 steps per bar at given BPM)
    const beatsPerSecond = CONFIG.bpm / 60;
    const secondsPerBeat = 1 / beatsPerSecond;
    this.stepDuration = (secondsPerBeat * 4 / CONFIG.gridSize) * 1000; // in milliseconds
    
    this.createGrid();
    this.createLaserLine();
    this.createParticleEmitters();
  }
  
  createEmptyPattern() {
    // Create empty 16x16 pattern
    const pattern = [];
    for (let y = 0; y < CONFIG.gridSize; y++) {
      pattern[y] = [];
      for (let x = 0; x < CONFIG.gridSize; x++) {
        pattern[y][x] = false;
      }
    }
    return pattern;
  }
  
  createGrid() {
    // Increased margins for proper label visibility
    const leftMargin = 80; // Space for row numbers
    const rightMargin = 40;
    const availableWidth = CONFIG.width - leftMargin - rightMargin;
    const availableHeight = 1350; // Height for the grid
    
    const cellSize = Math.min(
      availableWidth / CONFIG.gridSize,
      availableHeight / CONFIG.gridSize
    ) - 4; // 4px spacing
    
    const spacing = 4;
    const totalGridWidth = (cellSize * CONFIG.gridSize) + (spacing * (CONFIG.gridSize - 1));
    const totalGridHeight = (cellSize * CONFIG.gridSize) + (spacing * (CONFIG.gridSize - 1));
    
    const startX = leftMargin + (availableWidth - totalGridWidth) / 2;
    const startY = CONFIG.ui.gridStartY;
    
    this.gridBounds = {
      startX,
      startY,
      cellSize,
      spacing,
      totalWidth: totalGridWidth,
      totalHeight: totalGridHeight
    };
    
    // Vibrant Cyberpunk Neon colors array
    const neonColors = [
      CONFIG.colors.neonCyan,
      CONFIG.colors.neonMagenta,
      CONFIG.colors.neonLime,
      CONFIG.colors.electricBlue
    ];
    
    // Create cells
    for (let y = 0; y < CONFIG.gridSize; y++) {
      this.cells[y] = [];
      this.cellGraphics[y] = [];
      this.glowEffects[y] = [];
      this.innerGlowEffects[y] = [];
      this.pulseTweens[y] = [];
      
      for (let x = 0; x < CONFIG.gridSize; x++) {
        const cellX = startX + (x * (cellSize + spacing));
        const cellY = startY + (y * (cellSize + spacing));
        
        // Assign a neon color based on row for variety
        const colorIndex = Math.floor((y / CONFIG.gridSize) * neonColors.length);
        const neonColor = neonColors[colorIndex];
        
        // Extra outer glow (very large) for bloom effect
        const bloomGlow = this.scene.add.rectangle(
          cellX + cellSize / 2,
          cellY + cellSize / 2,
          cellSize + 50,
          cellSize + 50,
          neonColor,
          0
        );
        bloomGlow.setBlendMode(Phaser.BlendModes.ADD);
        
        // Outer glow effect (large)
        const outerGlow = this.scene.add.rectangle(
          cellX + cellSize / 2,
          cellY + cellSize / 2,
          cellSize + 30,
          cellSize + 30,
          neonColor,
          0
        );
        outerGlow.setBlendMode(Phaser.BlendModes.ADD);
        
        // Inner glow effect (medium)
        const innerGlow = this.scene.add.rectangle(
          cellX + cellSize / 2,
          cellY + cellSize / 2,
          cellSize + 10,
          cellSize + 10,
          neonColor,
          0
        );
        innerGlow.setBlendMode(Phaser.BlendModes.ADD);
        
        // Cell core (bright neon light)
        const cell = this.scene.add.rectangle(
          cellX + cellSize / 2,
          cellY + cellSize / 2,
          cellSize - 4,
          cellSize - 4,
          neonColor,
          0
        );
        cell.setStrokeStyle(1, CONFIG.colors.cellBorder, 0.4);
        cell.setInteractive();
        cell.setBlendMode(Phaser.BlendModes.ADD);
        
        // Cell data
        const cellData = {
          x,
          y,
          centerX: cellX + cellSize / 2,
          centerY: cellY + cellSize / 2,
          size: cellSize,
          neonColor: neonColor,
          active: false,
          bloomGlow: bloomGlow
        };
        
        // Click/tap handler
        cell.on('pointerdown', () => this.toggleCell(x, y));
        
        this.cells[y][x] = cellData;
        this.cellGraphics[y][x] = cell;
        this.glowEffects[y][x] = outerGlow;
        this.innerGlowEffects[y][x] = innerGlow;
        this.pulseTweens[y][x] = null;
      }
    }
    
    // Add coordinate labels after all cells are created
    this.createCoordinateLabels();
  }
  
  createCoordinateLabels() {
    const { startX, startY, cellSize, spacing } = this.gridBounds;
    
    // Add column labels (A-P) above the grid
    for (let x = 0; x < CONFIG.gridSize; x++) {
      const columnLabel = String.fromCharCode(65 + x); // A=65, B=66, etc.
      const labelX = startX + (x * (cellSize + spacing)) + cellSize / 2;
      const labelY = startY - 40;
      
      // Glow layer
      const colTextGlow = this.scene.add.text(labelX, labelY, columnLabel, {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FFFF',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      colTextGlow.setAlpha(0.5);
      colTextGlow.setBlendMode(Phaser.BlendModes.ADD);
      
      // Main text
      const colText = this.scene.add.text(labelX, labelY, columnLabel, {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FFFF',
        fontStyle: 'bold'
      }).setOrigin(0.5);
    }
    
    // Add row labels (1-16) on the left side - with proper margin
    for (let y = 0; y < CONFIG.gridSize; y++) {
      const rowLabel = (y + 1).toString().padStart(2, ' '); // Pad single digits
      const labelX = startX - 35; // Closer to grid with left margin
      const labelY = startY + (y * (cellSize + spacing)) + cellSize / 2;
      
      // Glow layer
      const rowTextGlow = this.scene.add.text(labelX, labelY, rowLabel, {
        fontSize: '20px',
        fontFamily: 'Arial, sans-serif',
        color: '#FF00FF',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      rowTextGlow.setAlpha(0.5);
      rowTextGlow.setBlendMode(Phaser.BlendModes.ADD);
      
      // Main text
      const rowText = this.scene.add.text(labelX, labelY, rowLabel, {
        fontSize: '20px',
        fontFamily: 'Arial, sans-serif',
        color: '#FF00FF',
        fontStyle: 'bold'
      }).setOrigin(0.5);
    }
  }
  
  createLaserLine() {
    const { startX, startY, totalHeight, cellSize } = this.gridBounds;
    
    // Main laser line (thin, bright)
    this.laserLine = this.scene.add.rectangle(
      startX + cellSize / 2,
      startY + totalHeight / 2,
      3,
      totalHeight + 60,
      CONFIG.colors.laserLine,
      1
    );
    this.laserLine.setBlendMode(Phaser.BlendModes.ADD);
    
    // Bright core
    this.laserCore = this.scene.add.rectangle(
      startX + cellSize / 2,
      startY + totalHeight / 2,
      2,
      totalHeight + 60,
      CONFIG.colors.flashWhite,
      0.8
    );
    this.laserCore.setBlendMode(Phaser.BlendModes.ADD);
    
    // Outer glow
    this.laserGlow = this.scene.add.rectangle(
      startX + cellSize / 2,
      startY + totalHeight / 2,
      20,
      totalHeight + 60,
      CONFIG.colors.laserLine,
      0.3
    );
    this.laserGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Create trailing effect rectangles
    this.laserTrail = [];
    for (let i = 0; i < 5; i++) {
      const trail = this.scene.add.rectangle(
        startX + cellSize / 2,
        startY + totalHeight / 2,
        3 - i * 0.3,
        totalHeight + 60,
        CONFIG.colors.laserLine,
        0.5 - i * 0.1
      );
      trail.setBlendMode(Phaser.BlendModes.ADD);
      this.laserTrail.push(trail);
    }
  }
  
  createParticleEmitters() {
    // Create particle emitters for each neon color using simple shapes
    this.particleEmitters = [];
    
    const colors = [
      CONFIG.colors.neonCyan,
      CONFIG.colors.neonMagenta,
      CONFIG.colors.neonLime,
      CONFIG.colors.electricBlue
    ];
    
    colors.forEach(color => {
      // Store color info for manual particle creation
      this.particleEmitters.push({ 
        color,
        particles: [] // Store active particles
      });
    });
  }
  
  // Create particle explosion manually without particle emitter system
  explodeParticles(x, y, color, count = 15) {
    const emitterData = this.particleEmitters.find(e => e.color === color);
    if (!emitterData) return;
    
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const distance = Phaser.Math.Between(40, 80);
      const size = Phaser.Math.Between(3, 6);
      
      const particle = this.scene.add.circle(x, y, size, color, 1);
      particle.setBlendMode(Phaser.BlendModes.ADD);
      
      // Calculate target position
      const targetX = x + Math.cos(angle) * distance;
      const targetY = y + Math.sin(angle) * distance;
      
      // Animate particle outward
      this.scene.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: 0.2,
        duration: 600,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          particle.destroy();
        }
      });
      
      emitterData.particles.push(particle);
    }
  }
  
  toggleCell(x, y) {
    const cell = this.cells[y][x];
    const cellGraphic = this.cellGraphics[y][x];
    const outerGlow = this.glowEffects[y][x];
    const innerGlow = this.innerGlowEffects[y][x];
    const bloomGlow = cell.bloomGlow;
    
    // Toggle in current page state
    const currentState = this.pageStates[this.currentPage][y][x];
    this.pageStates[this.currentPage][y][x] = !currentState;
    cell.active = this.pageStates[this.currentPage][y][x];
    
    // Kill existing pulse tween if any
    if (this.pulseTweens[y][x]) {
      this.pulseTweens[y][x].remove();
      this.pulseTweens[y][x] = null;
    }
    
    if (cell.active) {
      // Turn on with vibrant neon glow and bloom
      cellGraphic.setAlpha(0.8);
      cellGraphic.setStrokeStyle(2, cell.neonColor, 1);
      bloomGlow.setAlpha(0.2);
      outerGlow.setAlpha(0.5);
      innerGlow.setAlpha(0.7);
      
      // Activation burst with bloom
      this.scene.tweens.add({
        targets: [bloomGlow, outerGlow, innerGlow],
        alpha: 1,
        scale: 1.5,
        duration: 150,
        yoyo: true,
        ease: 'Sine.easeOut',
        onComplete: () => {
          bloomGlow.setScale(1);
          outerGlow.setScale(1);
          innerGlow.setScale(1);
          bloomGlow.setAlpha(0.2);
          outerGlow.setAlpha(0.5);
          innerGlow.setAlpha(0.7);
        }
      });
      
      // Continuous pulse effect for active cells
      this.pulseTweens[y][x] = this.scene.tweens.add({
        targets: [cellGraphic, bloomGlow, outerGlow, innerGlow],
        scale: { from: 1, to: 1.08 },
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Bloom glow subtle pulse
      this.scene.tweens.add({
        targets: bloomGlow,
        alpha: { from: 0.15, to: 0.3 },
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      // Inner glow pulse
      this.scene.tweens.add({
        targets: innerGlow,
        alpha: { from: 0.7, to: 0.9 },
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      // Turn off
      cellGraphic.setAlpha(0);
      cellGraphic.setStrokeStyle(1, CONFIG.colors.cellBorder, 0.4);
      bloomGlow.setAlpha(0);
      outerGlow.setAlpha(0);
      innerGlow.setAlpha(0);
      cellGraphic.setScale(1);
      bloomGlow.setScale(1);
      outerGlow.setScale(1);
      innerGlow.setScale(1);
    }
  }
  
  update(time, delta) {
    this.stepTimer += delta;
    
    if (this.stepTimer >= this.stepDuration) {
      this.stepTimer -= this.stepDuration;
      this.advanceScanLine();
    }
  }
  
  advanceScanLine() {
    // Check current column for active cells and play notes
    for (let y = 0; y < CONFIG.gridSize; y++) {
      if (this.pageStates[this.currentPage][y][this.currentColumn]) {
        // Play the note (y is inverted: top = high notes, bottom = low notes)
        const noteIndex = CONFIG.gridSize - 1 - y;
        this.audioEngine.playNote(noteIndex);
        
        // Impact effects: flash + particles
        this.triggerImpact(this.currentColumn, y);
      }
    }
    
    // Move to next column
    this.currentColumn = (this.currentColumn + 1) % CONFIG.gridSize;
    
    // Chain mode: switch pages IMMEDIATELY after one complete loop (16 steps)
    if (this.chainMode && this.currentColumn === 0) {
      const nextPage = (this.currentPage + 1) % 6;
      this.switchPage(nextPage, true); // true = auto-switch from chain
    }
    
    // Update laser line position with trailing effect
    const { startX, cellSize, spacing } = this.gridBounds;
    const laserX = startX + (this.currentColumn * (cellSize + spacing)) + cellSize / 2;
    
    // Update trail positions (create trailing effect)
    for (let i = this.laserTrail.length - 1; i > 0; i--) {
      this.laserTrail[i].setX(this.laserTrail[i - 1].x);
    }
    if (this.laserTrail.length > 0) {
      this.laserTrail[0].setX(this.laserLine.x);
    }
    
    // Update main laser position
    this.laserLine.setX(laserX);
    this.laserCore.setX(laserX);
    this.laserGlow.setX(laserX);
  }
  
  triggerImpact(x, y) {
    const cell = this.cells[y][x];
    const cellGraphic = this.cellGraphics[y][x];
    const bloomGlow = cell.bloomGlow;
    const outerGlow = this.glowEffects[y][x];
    const innerGlow = this.innerGlowEffects[y][x];
    
    // WHITE FLASH when hit (larger for more impact)
    const flashRect = this.scene.add.rectangle(
      cell.centerX,
      cell.centerY,
      cell.size + 20,
      cell.size + 20,
      CONFIG.colors.flashWhite,
      1
    );
    flashRect.setBlendMode(Phaser.BlendModes.ADD);
    
    this.scene.tweens.add({
      targets: flashRect,
      alpha: 0,
      scale: 2,
      duration: 250,
      ease: 'Sine.easeOut',
      onComplete: () => {
        flashRect.destroy();
      }
    });
    
    // Intense glow burst with bloom
    this.scene.tweens.add({
      targets: [bloomGlow, outerGlow, innerGlow],
      alpha: 1,
      scale: 1.6,
      duration: 150,
      yoyo: true,
      ease: 'Sine.easeOut',
      onComplete: () => {
        bloomGlow.setScale(1);
        outerGlow.setScale(1);
        innerGlow.setScale(1);
        bloomGlow.setAlpha(0.2);
        outerGlow.setAlpha(0.5);
        innerGlow.setAlpha(0.7);
      }
    });
    
    // PARTICLE EXPLOSION
    this.explodeParticles(cell.centerX, cell.centerY, cell.neonColor, 15);
  }
  
  switchPage(pageIndex, isAutoSwitch = false) {
    if (pageIndex < 0 || pageIndex >= 6) return;
    if (pageIndex === this.currentPage && !isAutoSwitch) return;
    
    this.currentPage = pageIndex;
    
    // Update visual display to match current page
    this.refreshVisuals();
    
    // Notify UI to update page indicator
    if (this.scene.controls && this.scene.controls.updatePageIndicator) {
      this.scene.controls.updatePageIndicator(pageIndex);
    }
  }
  
  // Set GLOBAL sound mode (applies to all pages)
  setSoundMode(modeIndex) {
    if (modeIndex < 0 || modeIndex > 3) return;
    this.audioEngine.setSoundMode(modeIndex);
  }
  
  // Get current sound mode
  getSoundMode() {
    return this.audioEngine.getSoundMode();
  }
  
  refreshVisuals() {
    // Update all cell visuals to match current page state
    for (let y = 0; y < CONFIG.gridSize; y++) {
      for (let x = 0; x < CONFIG.gridSize; x++) {
        const cell = this.cells[y][x];
        const cellGraphic = this.cellGraphics[y][x];
        const bloomGlow = cell.bloomGlow;
        const outerGlow = this.glowEffects[y][x];
        const innerGlow = this.innerGlowEffects[y][x];
        
        const isActive = this.pageStates[this.currentPage][y][x];
        cell.active = isActive;
        
        // Kill existing tween
        if (this.pulseTweens[y][x]) {
          this.pulseTweens[y][x].remove();
          this.pulseTweens[y][x] = null;
        }
        
        if (isActive) {
          // Show as active
          cellGraphic.setAlpha(0.8);
          bloomGlow.setAlpha(0.2);
          outerGlow.setAlpha(0.5);
          innerGlow.setAlpha(0.7);
          
          // Restart pulse animation
          this.pulseTweens[y][x] = this.scene.tweens.add({
            targets: [cellGraphic, bloomGlow, outerGlow, innerGlow],
            scale: { from: 1, to: 1.08 },
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
          
          this.scene.tweens.add({
            targets: bloomGlow,
            alpha: { from: 0.15, to: 0.3 },
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
          
          this.scene.tweens.add({
            targets: innerGlow,
            alpha: { from: 0.7, to: 0.9 },
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        } else {
          // Show as inactive
          cellGraphic.setAlpha(0);
          bloomGlow.setAlpha(0);
          outerGlow.setAlpha(0);
          innerGlow.setAlpha(0);
          cellGraphic.setScale(1);
          bloomGlow.setScale(1);
          outerGlow.setScale(1);
          innerGlow.setScale(1);
        }
      }
    }
  }
  
  toggleChainMode(enabled) {
    this.chainMode = enabled;
    console.log(`Chain mode ${enabled ? 'enabled' : 'disabled'} - Each page plays once (16 steps)`);
  }
  
  clear() {
    // Clear current page
    for (let y = 0; y < CONFIG.gridSize; y++) {
      for (let x = 0; x < CONFIG.gridSize; x++) {
        if (this.pageStates[this.currentPage][y][x]) {
          this.toggleCell(x, y);
        }
      }
    }
  }
  
  clearForScroll() {
    // Clear without animation for scrolling text
    for (let y = 0; y < CONFIG.gridSize; y++) {
      for (let x = 0; x < CONFIG.gridSize; x++) {
        const cell = this.cells[y][x];
        const cellGraphic = this.cellGraphics[y][x];
        const bloomGlow = cell.bloomGlow;
        const outerGlow = this.glowEffects[y][x];
        const innerGlow = this.innerGlowEffects[y][x];
        
        if (this.pulseTweens[y][x]) {
          this.pulseTweens[y][x].remove();
          this.pulseTweens[y][x] = null;
        }
        
        cell.active = false;
        this.pageStates[this.currentPage][y][x] = false;
        cellGraphic.setAlpha(0);
        bloomGlow.setAlpha(0);
        outerGlow.setAlpha(0);
        innerGlow.setAlpha(0);
      }
    }
  }
  
  setPixel(x, y, active) {
    // Set pixel for text scrolling
    if (x < 0 || x >= CONFIG.gridSize || y < 0 || y >= CONFIG.gridSize) return;
    
    const cell = this.cells[y][x];
    const cellGraphic = this.cellGraphics[y][x];
    const bloomGlow = cell.bloomGlow;
    const outerGlow = this.glowEffects[y][x];
    const innerGlow = this.innerGlowEffects[y][x];
    
    this.pageStates[this.currentPage][y][x] = active;
    cell.active = active;
    
    if (active) {
      cellGraphic.setAlpha(0.8);
      bloomGlow.setAlpha(0.2);
      outerGlow.setAlpha(0.5);
      innerGlow.setAlpha(0.7);
    }
  }
  
  getCellAt(x, y) {
    if (x >= 0 && x < CONFIG.gridSize && y >= 0 && y < CONFIG.gridSize) {
      return this.cells[y][x];
    }
    return null;
  }
  
  getCurrentPage() {
    return this.currentPage;
  }
  
  // Enhanced setPixel for text scrolling with rainbow trail effect
  setPixelEnhanced(x, y, active, intensity = 1.0) {
    if (x < 0 || x >= CONFIG.gridSize || y < 0 || y >= CONFIG.gridSize) return;
    
    const cell = this.cells[y][x];
    const cellGraphic = this.cellGraphics[y][x];
    const bloomGlow = cell.bloomGlow;
    const outerGlow = this.glowEffects[y][x];
    const innerGlow = this.innerGlowEffects[y][x];
    
    this.pageStates[this.currentPage][y][x] = active;
    cell.active = active;
    
    if (active) {
      const baseAlpha = 0.8 * intensity;
      cellGraphic.setAlpha(baseAlpha);
      bloomGlow.setAlpha(0.2 * intensity);
      outerGlow.setAlpha(0.5 * intensity);
      innerGlow.setAlpha(0.7 * intensity);
      
      // Apply scale for super bright text
      if (intensity > 1.0) {
        const scale = 1 + (intensity - 1) * 0.2;
        cellGraphic.setScale(scale);
        bloomGlow.setScale(scale);
        outerGlow.setScale(scale);
        innerGlow.setScale(scale);
      }
    }
  }
  
  // Golden fireworks explosion for subscription effect
  spawnGoldenFireworks(count = 50) {
    const centerX = this.gridBounds.startX + this.gridBounds.totalWidth / 2;
    const centerY = this.gridBounds.startY + this.gridBounds.totalHeight / 2;
    
    const goldenColors = [0xFFD700, 0xFFAA00, 0xFFFF00, 0xFFCC00];
    
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.3, 0.3);
      const distance = Phaser.Math.Between(100, 300);
      const size = Phaser.Math.Between(4, 10);
      const color = Phaser.Utils.Array.GetRandom(goldenColors);
      
      const particle = this.scene.add.circle(centerX, centerY, size, color, 1);
      particle.setBlendMode(Phaser.BlendModes.ADD);
      
      // Extra glow for golden effect
      const glow = this.scene.add.circle(centerX, centerY, size + 10, color, 0.6);
      glow.setBlendMode(Phaser.BlendModes.ADD);
      
      const targetX = centerX + Math.cos(angle) * distance;
      const targetY = centerY + Math.sin(angle) * distance;
      
      // Main particle animation
      this.scene.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: { from: 1, to: 0.3 },
        duration: 1500,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
      
      // Glow trail animation
      this.scene.tweens.add({
        targets: glow,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: { from: 1.5, to: 0.5 },
        duration: 1500,
        ease: 'Cubic.easeOut',
        onComplete: () => glow.destroy()
      });
    }
  }
}
