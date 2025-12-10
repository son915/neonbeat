import Phaser from 'phaser';
import { GameScene } from './GameScene.js';
import { CONFIG } from './config.js';

const config = {
  type: Phaser.AUTO,
  width: CONFIG.width,
  height: CONFIG.height,
  parent: 'phaser-game-container',
  backgroundColor: '#0a0a15',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [GameScene]
};

const game = new Phaser.Game(config);

// Get the game scene
let gameScene = null;
game.events.on('ready', () => {
  gameScene = game.scene.getScene('GameScene');
});

// Handle start overlay
const startOverlay = document.getElementById('start-overlay');
const startButton = document.getElementById('start-button');

startButton.addEventListener('click', async () => {
  // Wait for scene to be ready
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  // Initialize audio
  if (gameScene && gameScene.audioEngine) {
    await gameScene.audioEngine.init();
  }
  
  // Hide overlay
  startOverlay.style.display = 'none';
});

// Helper function to convert coordinate string (e.g., "A5", "P12") to x,y
window.parseCoordinate = function(coord) {
  if (typeof coord !== 'string') return null;
  
  coord = coord.toUpperCase().trim();
  
  // Extract letter (column) and number (row)
  const match = coord.match(/^([A-P])(\d+)$/);
  if (!match) return null;
  
  const column = match[1].charCodeAt(0) - 65; // A=0, B=1, etc.
  const row = parseInt(match[2], 10) - 1; // 1=0, 2=1, etc.
  
  // Validate range
  if (column < 0 || column >= 16 || row < 0 || row >= 16) return null;
  
  return { x: column, y: row };
};

// CRITICAL: Expose global function for external control (YouTube Chat integration)
window.triggerCell = function(x, y) {
  // If single argument is a string, parse it as coordinate
  if (typeof x === 'string' && y === undefined) {
    const coord = window.parseCoordinate(x);
    if (!coord) return;
    x = coord.x;
    y = coord.y;
  }
  
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.grid && x >= 0 && x < CONFIG.gridSize && y >= 0 && y < CONFIG.gridSize) {
    gameScene.grid.toggleCell(x, y);
    gameScene.showChatInputFeedback();
  }
};

// Expose additional helper functions for external control
window.clearGrid = function() {
  if (gameScene && gameScene.grid) {
    gameScene.grid.clear();
  }
};

window.getGridSize = function() {
  return CONFIG.gridSize;
};

// NEW V2 API: Text scrolling
window.scrollText = function(text) {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.textScroller) {
    gameScene.textScroller.startScrolling(text);
  }
};

// NEW V2 API: Set BPM
window.setBPM = function(bpm) {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  bpm = Math.max(60, Math.min(200, bpm));
  
  if (gameScene && gameScene.controls) {
    gameScene.controls.setBPM(bpm);
  }
};

// NEW V2 API: Get BPM
window.getBPM = function() {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.audioEngine) {
    return gameScene.audioEngine.getBPM();
  }
  return 120; // default BPM
};

// NEW V2 API: Display text (alias for scrollText)
window.displayText = function(text) {
  window.scrollText(text);
};

// NEW V3 API: Select page (1-6)
window.selectPage = function(pageNumber) {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  const pageIndex = Math.max(0, Math.min(5, pageNumber - 1));
  
  if (gameScene && gameScene.grid) {
    gameScene.grid.switchPage(pageIndex);
  }
};

// NEW V3 API: Toggle chain mode
window.toggleChainMode = function(enabled) {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.grid) {
    gameScene.grid.toggleChainMode(enabled);
    if (gameScene.controls && gameScene.controls.chainButton) {
      gameScene.controls.chainButton.label.setText(enabled ? 'CHAIN: ON' : 'CHAIN: OFF');
    }
  }
};

// === LIVESTREAM EVENT API ===

// SUBSCRIBE BUTTON EFFECT: Red particles
window.triggerSubscribe = function() {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.triggerSubscribeEffect) {
    gameScene.triggerSubscribeEffect();
  }
};

// LIKE BUTTON EFFECT: Pink heart particles
window.triggerLike = function() {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.triggerLikeEffect) {
    gameScene.triggerLikeEffect();
  }
};

// SUBSCRIPTION EFFECT: Massive visual celebration with golden fireworks
window.triggerSubscriptionEffect = function() {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.triggerSubscriptionEffect) {
    gameScene.triggerSubscriptionEffect();
  }
};

// Manual chat feedback trigger (optional, auto-triggered on triggerCell)
window.showChatFeedback = function() {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.showChatInputFeedback) {
    gameScene.showChatInputFeedback();
  }
};

// === SOUND MODE API ===

// Set sound mode for current page (0=Ethereal, 1=8-Bit, 2=Pluck, 3=CyberBass)
window.setSoundMode = function(modeIndex) {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  modeIndex = Math.max(0, Math.min(3, modeIndex));
  
  if (gameScene && gameScene.controls) {
    gameScene.controls.setSoundMode(modeIndex);
  }
};

// Get current sound mode
window.getSoundMode = function() {
  if (!gameScene) {
    gameScene = game.scene.getScene('GameScene');
  }
  
  if (gameScene && gameScene.audioEngine) {
    return gameScene.audioEngine.getSoundMode();
  }
  return 0;
};

// Log that the external API is ready
console.log('🎵 NEON SEQUENCER V3 - Ready!');
console.log('API: triggerCell(), setBPM(), selectPage(), setSoundMode(), triggerSubscribe(), triggerLike()');
console.log('Commands: A5, !sound, !clear, !up, !down, !page, !text, !subscribe, !like');
