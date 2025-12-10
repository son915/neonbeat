import { CONFIG } from './config.js';
import { AudioEngine } from './AudioEngine.js';
import { SequencerGrid } from './SequencerGrid.js';
import { UIControls } from './UIControls.js';
import { TextScroller } from './TextScroller.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.sequencerPaused = false;
  }
  
  create() {
    // Background
    this.cameras.main.setBackgroundColor(CONFIG.colors.background);
    
    // Add starfield background for depth
    this.createStarfield();
    
    // Add subtle background grid for cyberpunk feel
    this.createBackgroundGrid();
    
    // Title with vibrant neon glow layers - smaller size
    const title = this.add.text(CONFIG.width / 2, CONFIG.ui.titleY, 'NEON SEQUENCER', {
      fontSize: '40px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFFFFF',
      fontStyle: 'bold',
      letterSpacing: 3
    }).setOrigin(0.5);
    
    // Multi-colored glow layers for title
    const titleGlowMagenta = this.add.text(CONFIG.width / 2, CONFIG.ui.titleY, 'NEON SEQUENCER', {
      fontSize: '40px',
      fontFamily: 'Arial, sans-serif',
      color: '#FF00FF',
      fontStyle: 'bold',
      letterSpacing: 3
    }).setOrigin(0.5);
    
    const titleGlowCyan = this.add.text(CONFIG.width / 2, CONFIG.ui.titleY, 'NEON SEQUENCER', {
      fontSize: '40px',
      fontFamily: 'Arial, sans-serif',
      color: '#00FFFF',
      fontStyle: 'bold',
      letterSpacing: 3
    }).setOrigin(0.5);
    
    const titleGlowLime = this.add.text(CONFIG.width / 2, CONFIG.ui.titleY, 'NEON SEQUENCER', {
      fontSize: '40px',
      fontFamily: 'Arial, sans-serif',
      color: '#39FF14',
      fontStyle: 'bold',
      letterSpacing: 3
    }).setOrigin(0.5);
    
    titleGlowMagenta.setBlendMode(Phaser.BlendModes.ADD);
    titleGlowCyan.setBlendMode(Phaser.BlendModes.ADD);
    titleGlowLime.setBlendMode(Phaser.BlendModes.ADD);
    
    // Animated title glow with vibrant pulsing
    this.tweens.add({
      targets: titleGlowMagenta,
      alpha: { from: 0.4, to: 0.8 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    this.tweens.add({
      targets: titleGlowCyan,
      alpha: { from: 0.3, to: 0.7 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 500
    });
    
    this.tweens.add({
      targets: titleGlowLime,
      alpha: { from: 0.2, to: 0.6 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 1000
    });
    
    // Create instruction text for chat commands
    this.createInstructionText();
    
    // Initialize audio engine
    this.audioEngine = new AudioEngine();
    
    // Create sequencer grid
    this.grid = new SequencerGrid(this, this.audioEngine);
    
    // Create text scroller
    this.textScroller = new TextScroller(this.grid);
    
    // Create UI controls with page switching
    this.controls = new UIControls(this, this.grid, this.audioEngine, this.textScroller);
    
    // Create floating particles for ambiance
    this.createParticles();
    
    // Add note labels on the right side
    this.createNoteLabels();
  }
  
  pauseSequencer() {
    this.sequencerPaused = true;
  }
  
  resumeSequencer() {
    this.sequencerPaused = false;
  }
  
  createInstructionText() {
    const instructionY = 1350;
    
    // Main instruction text line 1 - LARGER with stroke
    const instruction1 = this.add.text(
      CONFIG.width / 2,
      instructionY,
      'Type coordinates in chat! (e.g., A5, C10, P2)',
      {
        fontSize: '30px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FF00',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 5
      }
    ).setOrigin(0.5);
    
    // Glow layer for instruction 1
    const instruction1Glow = this.add.text(
      CONFIG.width / 2,
      instructionY,
      'Type coordinates in chat! (e.g., A5, C10, P2)',
      {
        fontSize: '30px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FF00',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
    instruction1Glow.setAlpha(0.6);
    instruction1Glow.setBlendMode(Phaser.BlendModes.ADD);
    
    // NEW: Action text at bottom - LARGER AND CLEARER
    const actionTextY = CONFIG.height - 170;
    const actionText = this.add.text(
      CONFIG.width / 2,
      actionTextY,
      '구독, 좋아요, 리트윗, 리셋, 사운드 모드 변경',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FF00',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5);
    
    // Glow layer for action text
    const actionTextGlow = this.add.text(
      CONFIG.width / 2,
      actionTextY,
      '구독, 좋아요, 리트윗, 리셋, 사운드 모드 변경',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FF00',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
    actionTextGlow.setAlpha(0.6);
    actionTextGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Subtle pulsing animation for action text
    this.tweens.add({
      targets: [actionText, actionTextGlow],
      alpha: { from: 0.8, to: 1 },
      scale: { from: 1, to: 1.02 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // NEW: Call-to-action text between instruction 1 and 2 - LARGER
    const ctaY = instructionY + 45;
    const ctaText = this.add.text(
      CONFIG.width / 2,
      ctaY,
      'Subscribe, Like, and Ring the Bell!',
      {
        fontSize: '28px',
        fontFamily: 'Arial, sans-serif',
        color: '#FFD700',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 5
      }
    ).setOrigin(0.5);
    
    // Glow layer for CTA
    const ctaTextGlow = this.add.text(
      CONFIG.width / 2,
      ctaY,
      'Subscribe, Like, and Ring the Bell!',
      {
        fontSize: '28px',
        fontFamily: 'Arial, sans-serif',
        color: '#FFFF00',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
    ctaTextGlow.setAlpha(0.7);
    ctaTextGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Pulsing animation for CTA
    this.tweens.add({
      targets: [ctaText, ctaTextGlow],
      alpha: { from: 0.8, to: 1 },
      scale: { from: 1, to: 1.05 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Commands info text - LARGER
    const commandsY = ctaY + 45;
    const commandsText = this.add.text(
      CONFIG.width / 2,
      commandsY,
      'Commands: !sound (mode) | !clear (reset) | !up/!down (tempo)',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#FFAA00',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5);
    
    // Glow layer for commands
    const commandsTextGlow = this.add.text(
      CONFIG.width / 2,
      commandsY,
      'Commands: !sound (mode) | !clear (reset) | !up/!down (tempo)',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#FFAA00',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
    commandsTextGlow.setAlpha(0.6);
    commandsTextGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Main instruction text line 2 - LARGER
    const instruction2 = this.add.text(
      CONFIG.width / 2,
      commandsY + 45,
      'Type !text <message> to scroll text!',
      {
        fontSize: '30px',
        fontFamily: 'Arial, sans-serif',
        color: '#FF00FF',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 5
      }
    ).setOrigin(0.5);
    
    // Glow layer for instruction 2
    const instruction2Glow = this.add.text(
      CONFIG.width / 2,
      commandsY + 45,
      'Type !text <message> to scroll text!',
      {
        fontSize: '30px',
        fontFamily: 'Arial, sans-serif',
        color: '#FF00FF',
        fontStyle: 'bold',
        align: 'center'
      }
    ).setOrigin(0.5);
    instruction2Glow.setAlpha(0.6);
    instruction2Glow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Pulsing animation for both instructions
    this.tweens.add({
      targets: [instruction1, instruction1Glow],
      alpha: { from: 0.8, to: 1 },
      scale: { from: 1, to: 1.05 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    this.tweens.add({
      targets: [instruction2, instruction2Glow],
      alpha: { from: 0.8, to: 1 },
      scale: { from: 1, to: 1.05 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 500
    });
  }
  
  createStarfield() {
    // Create slow-moving stars for depth
    this.stars = [];
    
    for (let i = 0; i < 100; i++) {
      const x = Phaser.Math.Between(0, CONFIG.width);
      const y = Phaser.Math.Between(0, CONFIG.height);
      const size = Phaser.Math.FloatBetween(0.5, 2);
      const brightness = Phaser.Math.FloatBetween(0.2, 0.6);
      
      const star = this.add.circle(x, y, size, 0xFFFFFF, brightness);
      
      // Slow drift and twinkle
      this.tweens.add({
        targets: star,
        y: y + Phaser.Math.Between(-50, 50),
        alpha: { from: brightness, to: brightness * 0.5 },
        duration: Phaser.Math.Between(3000, 6000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      
      this.stars.push(star);
    }
  }
  
  createBackgroundGrid() {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x1a1a2e, 0.2);
    
    // Vertical lines
    for (let x = 0; x < CONFIG.width; x += 80) {
      graphics.lineBetween(x, 0, x, CONFIG.height);
    }
    
    // Horizontal lines
    for (let y = 0; y < CONFIG.height; y += 80) {
      graphics.lineBetween(0, y, CONFIG.width, y);
    }
    
    graphics.setAlpha(0.4);
  }
  
  createParticles() {
    const colors = [
      CONFIG.colors.neonCyan,
      CONFIG.colors.neonMagenta,
      CONFIG.colors.neonLime,
      CONFIG.colors.electricBlue
    ];
    
    // Create floating particles with more vibrant presence
    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(0, CONFIG.width);
      const y = Phaser.Math.Between(CONFIG.ui.gridStartY, CONFIG.ui.gridStartY + 1300);
      const size = Phaser.Math.Between(2, 5);
      const color = Phaser.Utils.Array.GetRandom(colors);
      
      const particle = this.add.circle(x, y, size, color, 0.6);
      particle.setBlendMode(Phaser.BlendModes.ADD);
      
      this.tweens.add({
        targets: particle,
        x: x + Phaser.Math.Between(-80, 80),
        y: y + Phaser.Math.Between(-120, 120),
        alpha: { from: 0.3, to: 0.8 },
        scale: { from: 0.8, to: 1.2 },
        duration: Phaser.Math.Between(3000, 6000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }
  
  createNoteLabels() {
    const { startY, totalHeight, cellSize, spacing } = this.grid.gridBounds;
    const labelX = CONFIG.width - 100;
    
    // Show a few note labels for reference
    const labelsToShow = [0, 5, 10, 15]; // Top, middle points, bottom
    
    labelsToShow.forEach(index => {
      const y = startY + (index * (cellSize + spacing)) + cellSize / 2;
      const noteIndex = CONFIG.gridSize - 1 - index;
      const note = CONFIG.scale[noteIndex];
      
      this.add.text(labelX, y, note, {
        fontSize: '16px',
        fontFamily: 'Arial, sans-serif',
        color: '#666666'
      }).setOrigin(0, 0.5);
    });
  }
  
  update(time, delta) {
    if (!this.sequencerPaused) {
      // Update grid (handles scan line movement)
      this.grid.update(time, delta);
    }
    
    // Always update text scroller
    if (this.textScroller) {
      this.textScroller.update(delta);
    }
  }
  
  // === LIVESTREAM EVENT EFFECTS ===
  
  // SUBSCRIBE BUTTON EFFECT: Red particles with "SUBSCRIBED!" text
  triggerSubscribeEffect() {
    const centerX = CONFIG.width / 2;
    const centerY = CONFIG.height / 2;
    
    // Red subscribe button particles
    for (let i = 0; i < 40; i++) {
      const angle = (Math.PI * 2 * i) / 40 + Phaser.Math.FloatBetween(-0.3, 0.3);
      const distance = Phaser.Math.Between(80, 200);
      const size = Phaser.Math.Between(4, 9);
      
      const particle = this.add.circle(centerX, centerY, size, 0xFF0000, 1);
      particle.setBlendMode(Phaser.BlendModes.ADD);
      
      const targetX = centerX + Math.cos(angle) * distance;
      const targetY = centerY + Math.sin(angle) * distance;
      
      this.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: 0.3,
        duration: 1200,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }
    
    // "SUBSCRIBED!" text
    const subText = this.add.text(centerX, centerY, 'SUBSCRIBED!', {
      fontSize: '60px',
      fontFamily: 'Arial, sans-serif',
      color: '#FF0000',
      fontStyle: 'bold',
      stroke: '#FFFFFF',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    const subTextGlow = this.add.text(centerX, centerY, 'SUBSCRIBED!', {
      fontSize: '60px',
      fontFamily: 'Arial, sans-serif',
      color: '#FF4444',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    subTextGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    this.tweens.add({
      targets: [subText, subTextGlow],
      scale: { from: 0.5, to: 1.3 },
      alpha: { from: 1, to: 0 },
      duration: 1500,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        subText.destroy();
        subTextGlow.destroy();
      }
    });
    
    // Play chord
    if (this.audioEngine && this.audioEngine.synths && this.audioEngine.synths.ethereal) {
      ['E4', 'G4', 'B4'].forEach((note, i) => {
        setTimeout(() => {
          this.audioEngine.synths.ethereal.triggerAttackRelease(note, '0.4', undefined, 0.3);
        }, i * 100);
      });
    }
  }
  
  // LIKE EFFECT: Heart particles with "LIKED!" text
  triggerLikeEffect() {
    const centerX = CONFIG.width / 2;
    const centerY = CONFIG.height / 2;
    
    // Pink/Red heart particles
    const heartColors = [0xFF1493, 0xFF69B4, 0xFF0066];
    
    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 * i) / 30 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const distance = Phaser.Math.Between(60, 150);
      const size = Phaser.Math.Between(5, 10);
      const color = Phaser.Utils.Array.GetRandom(heartColors);
      
      // Create heart-like circle
      const particle = this.add.circle(centerX, centerY, size, color, 1);
      particle.setBlendMode(Phaser.BlendModes.ADD);
      
      const targetX = centerX + Math.cos(angle) * distance;
      const targetY = centerY + Math.sin(angle) * distance - 50; // Float upward
      
      this.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: { from: 1, to: 0.2 },
        duration: 1500,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }
    
    // "LIKED! ♥" text
    const likeText = this.add.text(centerX, centerY, 'LIKED! ♥', {
      fontSize: '55px',
      fontFamily: 'Arial, sans-serif',
      color: '#FF1493',
      fontStyle: 'bold',
      stroke: '#FFFFFF',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    const likeTextGlow = this.add.text(centerX, centerY, 'LIKED! ♥', {
      fontSize: '55px',
      fontFamily: 'Arial, sans-serif',
      color: '#FF69B4',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    likeTextGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    this.tweens.add({
      targets: [likeText, likeTextGlow],
      scale: { from: 0.3, to: 1.2 },
      alpha: { from: 1, to: 0 },
      y: centerY - 80,
      duration: 1500,
      ease: 'Back.easeOut',
      onComplete: () => {
        likeText.destroy();
        likeTextGlow.destroy();
      }
    });
    
    // Play happy chord
    if (this.audioEngine && this.audioEngine.synths && this.audioEngine.synths.ethereal) {
      ['C4', 'E4', 'G4'].forEach((note, i) => {
        setTimeout(() => {
          this.audioEngine.synths.ethereal.triggerAttackRelease(note, '0.3', undefined, 0.3);
        }, i * 80);
      });
    }
  }
  
  // SUBSCRIPTION EFFECT: Massive celebration (original)
  triggerSubscriptionEffect() {
    const centerX = CONFIG.width / 2;
    const centerY = CONFIG.height / 2;
    
    // 1. GOLDEN FIREWORKS (50+ particles)
    this.grid.spawnGoldenFireworks(60);
    
    // 2. SCREEN SHAKE (violent for 0.5 seconds)
    this.cameras.main.shake(500, 0.02);
    
    // 3. TEXT POPUP: "NEW SUBSCRIBER!"
    const subText = this.add.text(centerX, centerY, 'NEW SUBSCRIBER!', {
      fontSize: '80px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFD700',
      fontStyle: 'bold',
      stroke: '#FF8800',
      strokeThickness: 6,
      align: 'center'
    }).setOrigin(0.5);
    
    // Glow layers for epic effect
    const subTextGlow1 = this.add.text(centerX, centerY, 'NEW SUBSCRIBER!', {
      fontSize: '80px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFFF00',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    subTextGlow1.setBlendMode(Phaser.BlendModes.ADD);
    subTextGlow1.setAlpha(0.7);
    
    const subTextGlow2 = this.add.text(centerX, centerY, 'NEW SUBSCRIBER!', {
      fontSize: '80px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFAA00',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    subTextGlow2.setBlendMode(Phaser.BlendModes.ADD);
    subTextGlow2.setAlpha(0.5);
    
    // Animate text: scale up, then fade out
    this.tweens.add({
      targets: [subText, subTextGlow1, subTextGlow2],
      scale: { from: 0.3, to: 1.5 },
      alpha: { from: 1, to: 0 },
      duration: 2000,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        subText.destroy();
        subTextGlow1.destroy();
        subTextGlow2.destroy();
      }
    });
    
    // Pulsing glow animation
    this.tweens.add({
      targets: [subTextGlow1, subTextGlow2],
      alpha: { from: 0.8, to: 0.3 },
      duration: 300,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut'
    });
    
    // 4. SOUND: Magical chord progression using Tone.js
    if (this.audioEngine) {
      this.playSubscriptionChord();
    }
  }
  
  // Play magical celebration chord progression
  playSubscriptionChord() {
    // Play a bright major chord progression
    const chords = [
      ['C5', 'E5', 'G5'], // C major
      ['E5', 'G5', 'B5'], // E minor
      ['G5', 'B5', 'D6']  // G major
    ];
    
    chords.forEach((chord, index) => {
      setTimeout(() => {
        chord.forEach(note => {
          // Use ethereal synth for celebration (always dreamy)
          if (this.audioEngine.synths && this.audioEngine.synths.ethereal) {
            this.audioEngine.synths.ethereal.triggerAttackRelease(note, '0.5', undefined, 0.4);
          }
        });
      }, index * 200);
    });
  }
  
  // CHAT INPUT FEEDBACK: Ripple effect at bottom
  showChatInputFeedback() {
    const centerX = CONFIG.width / 2;
    const bottomY = CONFIG.height - 100;
    
    // Create expanding ripple circles
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const ripple = this.add.circle(centerX, bottomY, 5, 0x00FFFF, 1);
        ripple.setBlendMode(Phaser.BlendModes.ADD);
        
        this.tweens.add({
          targets: ripple,
          radius: 80,
          alpha: 0,
          duration: 800,
          ease: 'Cubic.easeOut',
          onComplete: () => ripple.destroy()
        });
      }, i * 150);
    }
    
    // Small pulse indicator text
    const feedbackText = this.add.text(centerX, bottomY, '●', {
      fontSize: '30px',
      color: '#00FFFF'
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: feedbackText,
      scale: { from: 1, to: 1.5 },
      alpha: { from: 1, to: 0 },
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => feedbackText.destroy()
    });
  }
}
