// Text to pixel art converter for 16x16 grid
export class TextScroller {
  constructor(grid) {
    this.grid = grid;
    this.scrolling = false;
    this.scrollText = '';
    this.scrollPosition = 0;
    this.scrollSpeed = 200; // ms per column
    this.scrollTimer = 0;
    
    // Simple 5x5 pixel font for each character
    this.font = this.createPixelFont();
  }
  
  createPixelFont() {
    // Each character is 5 columns wide, represented as binary patterns
    return {
      'A': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,1,1,1,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'B': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,1,1,1,0]
      ],
      'C': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,0],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'D': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,0]
      ],
      'E': [
        [1,1,1,1,1],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [1,0,0,0,0],
        [1,1,1,1,1]
      ],
      'F': [
        [1,1,1,1,1],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [1,0,0,0,0],
        [1,0,0,0,0]
      ],
      'G': [
        [0,1,1,1,1],
        [1,0,0,0,0],
        [1,0,1,1,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'H': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,1,1,1,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'I': [
        [1,1,1,1,1],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [1,1,1,1,1]
      ],
      'J': [
        [0,0,0,0,1],
        [0,0,0,0,1],
        [0,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'K': [
        [1,0,0,1,0],
        [1,0,1,0,0],
        [1,1,0,0,0],
        [1,0,1,0,0],
        [1,0,0,1,0]
      ],
      'L': [
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,0,0,0,0],
        [1,1,1,1,1]
      ],
      'M': [
        [1,0,0,0,1],
        [1,1,0,1,1],
        [1,0,1,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1]
      ],
      'N': [
        [1,0,0,0,1],
        [1,1,0,0,1],
        [1,0,1,0,1],
        [1,0,0,1,1],
        [1,0,0,0,1]
      ],
      'O': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'P': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,1,1,1,0],
        [1,0,0,0,0],
        [1,0,0,0,0]
      ],
      'Q': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,1,0],
        [0,1,1,0,1]
      ],
      'R': [
        [1,1,1,1,0],
        [1,0,0,0,1],
        [1,1,1,1,0],
        [1,0,1,0,0],
        [1,0,0,1,0]
      ],
      'S': [
        [0,1,1,1,1],
        [1,0,0,0,0],
        [0,1,1,1,0],
        [0,0,0,0,1],
        [1,1,1,1,0]
      ],
      'T': [
        [1,1,1,1,1],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0]
      ],
      'U': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      'V': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,0,1,0,0]
      ],
      'W': [
        [1,0,0,0,1],
        [1,0,0,0,1],
        [1,0,1,0,1],
        [1,1,0,1,1],
        [1,0,0,0,1]
      ],
      'X': [
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,0,1,0,0],
        [0,1,0,1,0],
        [1,0,0,0,1]
      ],
      'Y': [
        [1,0,0,0,1],
        [0,1,0,1,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0]
      ],
      'Z': [
        [1,1,1,1,1],
        [0,0,0,1,0],
        [0,0,1,0,0],
        [0,1,0,0,0],
        [1,1,1,1,1]
      ],
      '0': [
        [0,1,1,1,0],
        [1,0,0,1,1],
        [1,0,1,0,1],
        [1,1,0,0,1],
        [0,1,1,1,0]
      ],
      '1': [
        [0,0,1,0,0],
        [0,1,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,1,1,1,0]
      ],
      '2': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,0,1,1,0],
        [0,1,0,0,0],
        [1,1,1,1,1]
      ],
      '3': [
        [1,1,1,1,0],
        [0,0,0,0,1],
        [0,1,1,1,0],
        [0,0,0,0,1],
        [1,1,1,1,0]
      ],
      '4': [
        [1,0,0,1,0],
        [1,0,0,1,0],
        [1,1,1,1,1],
        [0,0,0,1,0],
        [0,0,0,1,0]
      ],
      '5': [
        [1,1,1,1,1],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [0,0,0,0,1],
        [1,1,1,1,0]
      ],
      '6': [
        [0,1,1,1,0],
        [1,0,0,0,0],
        [1,1,1,1,0],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '7': [
        [1,1,1,1,1],
        [0,0,0,0,1],
        [0,0,0,1,0],
        [0,0,1,0,0],
        [0,1,0,0,0]
      ],
      '8': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,1,1,1,0]
      ],
      '9': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,1,1,1,1],
        [0,0,0,0,1],
        [0,1,1,1,0]
      ],
      ' ': [
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0],
        [0,0,0,0,0]
      ],
      '!': [
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,1,0,0],
        [0,0,0,0,0],
        [0,0,1,0,0]
      ],
      '?': [
        [0,1,1,1,0],
        [1,0,0,0,1],
        [0,0,1,1,0],
        [0,0,0,0,0],
        [0,0,1,0,0]
      ],
      '♥': [
        [0,1,0,1,0],
        [1,1,1,1,1],
        [1,1,1,1,1],
        [0,1,1,1,0],
        [0,0,1,0,0]
      ]
    };
  }
  
  textToPixels(text) {
    text = text.toUpperCase();
    const columns = [];
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const pattern = this.font[char] || this.font[' '];
      
      // Add each column of the character
      for (let col = 0; col < 5; col++) {
        const column = [];
        for (let row = 0; row < 5; row++) {
          column.push(pattern[row][col]);
        }
        // Center vertically in 16 rows (offset by 5 to center)
        const fullColumn = new Array(16).fill(0);
        for (let j = 0; j < 5; j++) {
          fullColumn[j + 5] = column[j];
        }
        columns.push(fullColumn);
      }
      
      // Add 1 column spacing between characters
      columns.push(new Array(16).fill(0));
    }
    
    return columns;
  }
  
  startScrolling(text) {
    this.scrollText = text;
    this.scrollPosition = 16; // Start off-screen right
    this.scrolling = true;
    this.pixelData = this.textToPixels(text);
  }
  
  stopScrolling() {
    this.scrolling = false;
    this.grid.clearForScroll();
  }
  
  update(delta) {
    if (!this.scrolling) return;
    
    this.scrollTimer += delta;
    
    if (this.scrollTimer >= this.scrollSpeed) {
      this.scrollTimer -= this.scrollSpeed;
      this.scrollPosition--;
      
      // Update grid with current scroll position
      this.updateGrid();
      
      // Stop when text has scrolled completely off screen
      if (this.scrollPosition < -this.pixelData.length) {
        this.stopScrolling();
      }
    }
  }
  
  updateGrid() {
    // CRITICAL: Clear grid completely to prevent smearing
    this.grid.clearForScroll();
    
    // First pass: Draw rainbow trail BEHIND text (lower layer)
    for (let x = 0; x < 16; x++) {
      const dataIndex = x - this.scrollPosition;
      if (dataIndex >= 0 && dataIndex < this.pixelData.length) {
        const column = this.pixelData[dataIndex];
        for (let y = 0; y < 16; y++) {
          if (column[y] === 1) {
            // Spawn subtle rainbow trail particles BEHIND
            this.spawnTextTrailParticle(x, y);
          }
        }
      }
    }
    
    // Second pass: Draw BRIGHT WHITE text on top
    for (let x = 0; x < 16; x++) {
      const dataIndex = x - this.scrollPosition;
      if (dataIndex >= 0 && dataIndex < this.pixelData.length) {
        const column = this.pixelData[dataIndex];
        for (let y = 0; y < 16; y++) {
          if (column[y] === 1) {
            // Render text as BRIGHT WHITE (max intensity)
            this.renderBrightPixel(x, y);
          }
        }
      }
    }
  }
  
  // Render pixel as bright white (not using enhanced intensity)
  renderBrightPixel(x, y) {
    if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
    
    const cell = this.grid.cells[y][x];
    const cellGraphic = this.grid.cellGraphics[y][x];
    const bloomGlow = cell.bloomGlow;
    const outerGlow = this.grid.glowEffects[y][x];
    const innerGlow = this.grid.innerGlowEffects[y][x];
    
    // Force bright white appearance
    cellGraphic.setAlpha(1.0);
    cellGraphic.setFillStyle(0xFFFFFF);
    bloomGlow.setAlpha(0.4);
    bloomGlow.setFillStyle(0xFFFFFF);
    outerGlow.setAlpha(0.7);
    outerGlow.setFillStyle(0xFFFFFF);
    innerGlow.setAlpha(0.9);
    innerGlow.setFillStyle(0xFFFFFF);
    
    // Mark as active in page state
    this.grid.pageStates[this.grid.currentPage][y][x] = true;
    cell.active = true;
  }
  
  // Spawn rainbow trail particles for scrolling text (BEHIND text)
  spawnTextTrailParticle(gridX, gridY) {
    // Spawn less frequently for cleaner look
    if (Math.random() > 0.2) return;
    
    const cell = this.grid.getCellAt(gridX, gridY);
    if (!cell) return;
    
    // Rainbow colors for trail
    const rainbowColors = [
      0xFF0000, // Red
      0xFF7F00, // Orange
      0xFFFF00, // Yellow
      0x00FF00, // Green
      0x00FFFF, // Cyan
      0x0000FF, // Blue
      0x8B00FF  // Purple
    ];
    
    const color = Phaser.Utils.Array.GetRandom(rainbowColors);
    const size = Phaser.Math.Between(2, 4);
    
    const particle = this.grid.scene.add.circle(cell.centerX, cell.centerY, size, color, 0.5);
    particle.setBlendMode(Phaser.BlendModes.ADD);
    particle.setDepth(5); // Behind text
    
    // Drift and fade
    this.grid.scene.tweens.add({
      targets: particle,
      x: cell.centerX + Phaser.Math.Between(-25, 25),
      y: cell.centerY + Phaser.Math.Between(-25, 25),
      alpha: 0,
      scale: 0.3,
      duration: 600,
      ease: 'Cubic.easeOut',
      onComplete: () => particle.destroy()
    });
  }
  
  isScrolling() {
    return this.scrolling;
  }
}
