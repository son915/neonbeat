import { CONFIG } from './config.js';

export class UIControls {
  constructor(scene, grid, audioEngine, textScroller) {
    this.scene = scene;
    this.grid = grid;
    this.audioEngine = audioEngine;
    this.textScroller = textScroller;
    this.isPlaying = true;
    this.feedbackText = null;
    
    // Cooldown timers
    this.clearCooldown = 0;
    this.clearCooldownDuration = 600000; // 10 minutes
    this.soundCooldown = 0;
    this.soundCooldownDuration = 180000; // 3 minutes
    
    this.createPageSelector();
    this.createControls();
    this.createPlaybackControls();
    this.createTextInput();
    this.createFeedbackText();
    
    // Enable Chain Mode by default
    this.grid.toggleChainMode(true);
    this.chainButton.label.setText('CHAIN: ON');
  }
  
  createPageSelector() {
    const centerX = CONFIG.width / 2;
    const startY = CONFIG.ui.pageSelectorY;
    const buttonSize = 50; // Smaller buttons
    const spacing = 10; // Tighter spacing
    
    // Calculate starting X for centered row of 6 buttons
    const totalWidth = (buttonSize * 6) + (spacing * 5);
    const startX = centerX - totalWidth / 2;
    
    this.pageButtons = [];
    
    // Single row of 6 page buttons
    for (let i = 0; i < 6; i++) {
      const x = startX + (i * (buttonSize + spacing)) + buttonSize / 2;
      const y = startY;
      
      const button = this.createPageButton(
        x, y,
        buttonSize, buttonSize,
        (i + 1).toString(),
        i
      );
      
      this.pageButtons.push(button);
    }
    
    // Update to show page 1 as active
    this.updatePageIndicator(0);
    
    // Chain Mode button - left side below pages
    this.chainButton = this.createButton(
      centerX - 150,
      CONFIG.ui.chainButtonY,
      180,
      45,
      'CHAIN: OFF',
      CONFIG.colors.neonMagenta,
      () => this.toggleChainMode()
    );
    
    // Sound Mode button - right side below pages
    this.soundButton = this.createButton(
      centerX + 150,
      CONFIG.ui.chainButtonY,
      230,
      45,
      'SOUND: ETHEREAL',
      this.audioEngine.getSoundModeColor(),
      () => this.cycleSoundMode()
    );
  }
  
  createPageButton(x, y, width, height, text, pageIndex) {
    const container = this.scene.add.container(x, y);
    
    // Outer glow
    const outerGlow = this.scene.add.rectangle(0, 0, width + 15, height + 15, CONFIG.colors.electricBlue, 0);
    outerGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Inner glow
    const innerGlow = this.scene.add.rectangle(0, 0, width + 8, height + 8, CONFIG.colors.electricBlue, 0);
    innerGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Button background
    const bg = this.scene.add.rectangle(0, 0, width, height, CONFIG.colors.background);
    bg.setStrokeStyle(2, CONFIG.colors.electricBlue, 0.6);
    
    // Button text (smaller font for smaller buttons)
    const label = this.scene.add.text(0, 0, text, {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      color: '#007FFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    container.add([outerGlow, innerGlow, bg, label]);
    container.setDepth(10);
    
    bg.setInteractive();
    
    bg.on('pointerdown', () => {
      this.selectPage(pageIndex);
      
      this.scene.tweens.add({
        targets: [outerGlow, innerGlow],
        alpha: 1,
        scale: 1.2,
        duration: 150,
        yoyo: true,
        ease: 'Sine.easeOut'
      });
    });
    
    bg.on('pointerover', () => {
      outerGlow.setAlpha(0.3);
      innerGlow.setAlpha(0.5);
      label.setScale(1.05);
    });
    
    bg.on('pointerout', () => {
      if (pageIndex !== this.grid.getCurrentPage()) {
        outerGlow.setAlpha(0);
        innerGlow.setAlpha(0);
      }
      label.setScale(1);
    });
    
    return { container, bg, label, outerGlow, innerGlow, pageIndex };
  }
  
  createControls() {
    const centerX = CONFIG.width / 2;
    const buttonY = CONFIG.ui.controlsY - 100;
    
    // Clear Page button
    this.clearButton = this.createButton(
      centerX,
      buttonY,
      200,
      50,
      'CLEAR PAGE',
      CONFIG.colors.neonCyan,
      () => this.clear()
    );
    
    // Clear cooldown timer text (larger and more visible)
    this.clearCooldownText = this.scene.add.text(
      centerX,
      buttonY - 45,
      '',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#FF0000',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setAlpha(0);
    
    // Sound cooldown timer text (larger, below sound button)
    this.soundCooldownText = this.scene.add.text(
      centerX + 150,
      CONFIG.ui.chainButtonY + 40,
      '',
      {
        fontSize: '20px',
        fontFamily: 'Arial, sans-serif',
        color: '#FF8800',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 3
      }
    ).setOrigin(0.5).setAlpha(0);
    
    // Start cooldown update loop
    this.scene.time.addEvent({
      delay: 1000, // Update every second
      callback: () => this.updateCooldownDisplays(),
      loop: true
    });
  }
  
  createPlaybackControls() {
    const centerX = CONFIG.width / 2;
    const controlsY = CONFIG.ui.controlsY;
    
    // Play/Pause button
    this.playPauseButton = this.createButton(
      centerX - 120,
      controlsY,
      110,
      50,
      'PAUSE',
      CONFIG.colors.electricBlue,
      () => this.togglePlayPause()
    );
    
    // BPM Display
    this.bpmText = this.scene.add.text(
      centerX + 120,
      controlsY,
      `${CONFIG.bpm} BPM`,
      {
        fontSize: '26px',
        fontFamily: 'Arial, sans-serif',
        color: '#FFFFFF',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);
    
    // BPM Slider
    const sliderWidth = 280;
    const sliderX = centerX - sliderWidth / 2;
    const sliderY = controlsY + 60;
    
    const sliderTrack = this.scene.add.rectangle(
      centerX, sliderY,
      sliderWidth, 8,
      CONFIG.colors.cellBorder
    );
    
    const sliderTrackGlow = this.scene.add.rectangle(
      centerX, sliderY,
      sliderWidth, 12,
      CONFIG.colors.neonCyan, 0.3
    );
    sliderTrackGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    const initialPosition = ((CONFIG.bpm - 60) / (200 - 60)) * sliderWidth;
    this.sliderHandle = this.scene.add.rectangle(
      sliderX + initialPosition, sliderY,
      18, 36,
      CONFIG.colors.neonCyan
    );
    this.sliderHandle.setStrokeStyle(2, CONFIG.colors.flashWhite);
    this.sliderHandle.setBlendMode(Phaser.BlendModes.ADD);
    this.sliderHandle.setInteractive({ draggable: true });
    
    this.sliderHandleGlow = this.scene.add.rectangle(
      sliderX + initialPosition, sliderY,
      28, 46,
      CONFIG.colors.neonCyan, 0.5
    );
    this.sliderHandleGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    this.scene.add.text(sliderX - 10, sliderY + 20, '60', {
      fontSize: '12px',
      color: '#666666'
    }).setOrigin(1, 0);
    
    this.scene.add.text(sliderX + sliderWidth + 10, sliderY + 20, '200', {
      fontSize: '12px',
      color: '#666666'
    }).setOrigin(0, 0);
    
    this.sliderHandle.on('drag', (pointer, dragX, dragY) => {
      const clampedX = Phaser.Math.Clamp(dragX, sliderX, sliderX + sliderWidth);
      this.sliderHandle.setX(clampedX);
      this.sliderHandleGlow.setX(clampedX);
      
      const percent = (clampedX - sliderX) / sliderWidth;
      const bpm = Math.round(60 + percent * (200 - 60));
      this.setBPM(bpm);
    });
  }
  
  createTextInput() {
    const centerX = CONFIG.width / 2;
    
    // Command help text above input - LARGER AND MORE READABLE
    const helpY = CONFIG.height - 140;
    
    const helpTitle = this.scene.add.text(centerX, helpY, 'AVAILABLE COMMANDS:', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#00FFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    // Add glow to title
    const helpTitleGlow = this.scene.add.text(centerX, helpY, 'AVAILABLE COMMANDS:', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#00FFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    helpTitleGlow.setAlpha(0.6);
    helpTitleGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    // Larger, more readable command list
    this.scene.add.text(centerX - 220, helpY + 35, '• A5, P12 (Coordinate)', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0, 0.5);
    
    this.scene.add.text(centerX + 40, helpY + 35, '• !sound (3min CD)', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFAA00',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0, 0.5);
    
    this.scene.add.text(centerX - 220, helpY + 60, '• !up / !down (Tempo)', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#00FF00',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0, 0.5);
    
    this.scene.add.text(centerX + 40, helpY + 60, '• !clear (10min CD)', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#FF0000',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0, 0.5);
    
    // Create visible HTML input element at bottom of screen
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Enter Coordinate (A5, P12) or Command (!sound 1)';
    input.id = 'sequencer-input';
    input.style.position = 'fixed';
    input.style.left = '50%';
    input.style.bottom = '15px';
    input.style.transform = 'translateX(-50%)';
    input.style.width = '450px';
    input.style.height = '50px';
    input.style.fontSize = '20px';
    input.style.textAlign = 'center';
    input.style.backgroundColor = 'rgba(10, 10, 21, 0.95)';
    input.style.color = '#39FF14';
    input.style.border = '3px solid #39FF14';
    input.style.borderRadius = '10px';
    input.style.fontFamily = 'Arial, sans-serif';
    input.style.fontWeight = 'bold';
    input.style.padding = '10px';
    input.style.boxShadow = '0 0 20px rgba(57, 255, 20, 0.6)';
    input.style.outline = 'none';
    input.style.zIndex = '10000';
    
    // Handle Enter key
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const text = input.value.trim();
        if (text) {
          this.handleInput(text);
          input.value = '';
        }
      }
    });
    
    document.body.appendChild(input);
    this.textInput = input;
  }
  
  // Handle all input commands
  handleInput(text) {
    // Priority 1: Check for commands (! prefix)
    if (text.startsWith('!')) {
      this.handleCommand(text);
      return;
    }
    
    // Priority 2: ONLY accept coordinates - NO TEXT SCROLLING
    if (this.isCoordinate(text)) {
      window.triggerCell(text);
      return;
    }
    
    // Priority 3: Invalid input - show warning
    this.showFeedback('USE: A5 or !command', 0xFF0000);
  }
  
  // Handle ! commands
  handleCommand(command) {
    const parts = command.toLowerCase().split(' ');
    const cmd = parts[0];
    
    if (cmd === '!text' && parts.length > 1) {
      // !text MESSAGE - Text scrolling (ADMIN ONLY)
      const message = command.substring(6).trim();
      this.displayText(message);
    } else if (cmd === '!page' && parts.length > 1) {
      // !page N (1-6)
      const pageNum = parseInt(parts[1]);
      if (pageNum >= 1 && pageNum <= 6) {
        window.selectPage(pageNum);
      }
    } else if (cmd === '!up') {
      // !up - Increase BPM by 10
      const currentBPM = this.audioEngine.getBPM();
      const newBPM = Math.min(200, currentBPM + 10);
      this.setBPM(newBPM);
      this.updateSliderPosition(newBPM);
      this.showFeedback(`BPM: ${newBPM}`, CONFIG.colors.neonLime);
    } else if (cmd === '!down') {
      // !down - Decrease BPM by 10
      const currentBPM = this.audioEngine.getBPM();
      const newBPM = Math.max(60, currentBPM - 10);
      this.setBPM(newBPM);
      this.updateSliderPosition(newBPM);
      this.showFeedback(`BPM: ${newBPM}`, CONFIG.colors.neonLime);
    } else if (cmd === '!sound') {
      // !sound - Cycle through modes - WITH COOLDOWN (3 minutes)
      const now = Date.now();
      if (now - this.soundCooldown < this.soundCooldownDuration) {
        const remaining = Math.ceil((this.soundCooldownDuration - (now - this.soundCooldown)) / 1000);
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        this.showFeedback(`SOUND CD: ${minutes}m ${seconds}s`, 0xFF0000);
        return;
      }
      
      this.soundCooldown = now;
      
      // If number provided, use it; otherwise cycle
      if (parts.length > 1) {
        const mode = parseInt(parts[1]);
        if (mode >= 0 && mode <= 3) {
          this.grid.setSoundMode(mode);
          this.updateSoundButton();
          const modeName = this.audioEngine.getSoundModeName();
          const modeColor = this.audioEngine.getSoundModeColor();
          this.showFeedback(`SOUND: ${modeName}`, modeColor);
        }
      } else {
        // Cycle to next mode (without double cooldown check)
        const currentMode = this.grid.getSoundMode();
        const nextMode = (currentMode + 1) % 4;
        this.grid.setSoundMode(nextMode);
        this.updateSoundButton();
        const modeName = this.audioEngine.getSoundModeName();
        const modeColor = this.audioEngine.getSoundModeColor();
        this.showFeedback(`SOUND: ${modeName}`, modeColor);
      }
    } else if (cmd === '!bpm' && parts.length > 1) {
      // !bpm N (60-200)
      const bpm = parseInt(parts[1]);
      if (bpm >= 60 && bpm <= 200) {
        window.setBPM(bpm);
      }
    } else if (cmd === '!clear') {
      // !clear - WITH COOLDOWN (10 minutes)
      const now = Date.now();
      if (now - this.clearCooldown < this.clearCooldownDuration) {
        const remaining = Math.ceil((this.clearCooldownDuration - (now - this.clearCooldown)) / 1000);
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        this.showFeedback(`CLEAR CD: ${minutes}m ${seconds}s`, 0xFF0000);
        return;
      }
      
      this.clearCooldown = now;
      this.clear();
    } else if (cmd === '!chain') {
      // !chain (toggle)
      window.toggleChainMode(!this.grid.chainMode);
    } else if (cmd === '!subscribe' || cmd === '!sub') {
      // !subscribe or !sub - Trigger subscribe effect
      this.scene.triggerSubscribeEffect();
    } else if (cmd === '!like') {
      // !like - Trigger like effect
      this.scene.triggerLikeEffect();
    }
  }
  
  // Check if text is a coordinate (A-P, 1-16)
  isCoordinate(text) {
    // Must be EXACTLY in format: Letter + Number
    // A-P (columns) + 1-16 (rows)
    const pattern = /^[A-Pa-p](1[0-6]|[1-9])$/;
    return pattern.test(text);
  }
  
  createFeedbackText() {
    this.feedbackText = this.scene.add.text(
      CONFIG.width / 2,
      CONFIG.ui.gridStartY - 40,
      '',
      {
        fontSize: '32px',
        fontFamily: 'Arial, sans-serif',
        color: '#00FF00',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setAlpha(0);
  }
  
  createButton(x, y, width, height, text, color, callback) {
    const container = this.scene.add.container(x, y);
    
    const outerGlow = this.scene.add.rectangle(0, 0, width + 18, height + 18, color, 0);
    outerGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    const innerGlow = this.scene.add.rectangle(0, 0, width + 10, height + 10, color, 0);
    innerGlow.setBlendMode(Phaser.BlendModes.ADD);
    
    const bg = this.scene.add.rectangle(0, 0, width, height, CONFIG.colors.background);
    bg.setStrokeStyle(2, color, 1);
    
    const label = this.scene.add.text(0, 0, text, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#' + color.toString(16).padStart(6, '0'),
      fontStyle: 'bold',
      align: 'center'
    }).setOrigin(0.5);
    
    container.add([outerGlow, innerGlow, bg, label]);
    
    this.scene.tweens.add({
      targets: innerGlow,
      alpha: { from: 0.2, to: 0.4 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    bg.setInteractive();
    
    bg.on('pointerdown', () => {
      callback();
      
      this.scene.tweens.add({
        targets: [outerGlow, innerGlow],
        alpha: 1,
        scale: 1.3,
        duration: 150,
        yoyo: true,
        ease: 'Sine.easeOut',
        onComplete: () => {
          outerGlow.setScale(1);
          innerGlow.setScale(1);
        }
      });
      
      this.scene.tweens.add({
        targets: container,
        scale: 0.95,
        duration: 100,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });
    });
    
    bg.on('pointerover', () => {
      outerGlow.setAlpha(0.5);
      innerGlow.setAlpha(0.7);
      label.setScale(1.05);
    });
    
    bg.on('pointerout', () => {
      outerGlow.setAlpha(0);
      label.setScale(1);
    });
    
    return { container, bg, label, outerGlow, innerGlow };
  }
  
  selectPage(pageIndex) {
    this.grid.switchPage(pageIndex);
    this.showFeedback(`PAGE ${pageIndex + 1}`, CONFIG.colors.electricBlue);
  }
  
  updatePageIndicator(pageIndex) {
    // Update all page buttons to show which is active
    this.pageButtons.forEach((button, index) => {
      if (index === pageIndex) {
        // Active page - bright glow
        button.bg.setStrokeStyle(3, CONFIG.colors.neonCyan, 1);
        button.label.setColor('#00FFFF');
        button.outerGlow.setAlpha(0.6);
        button.innerGlow.setAlpha(0.8);
        button.outerGlow.setFillStyle(CONFIG.colors.neonCyan);
        button.innerGlow.setFillStyle(CONFIG.colors.neonCyan);
        
        // Pulse animation for active page
        this.scene.tweens.add({
          targets: [button.outerGlow, button.innerGlow],
          alpha: { from: 0.5, to: 1 },
          duration: 800,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      } else {
        // Inactive page - dim
        button.bg.setStrokeStyle(2, CONFIG.colors.electricBlue, 0.6);
        button.label.setColor('#007FFF');
        button.outerGlow.setAlpha(0);
        button.innerGlow.setAlpha(0);
        button.outerGlow.setFillStyle(CONFIG.colors.electricBlue);
        button.innerGlow.setFillStyle(CONFIG.colors.electricBlue);
        
        // Remove any existing tweens
        this.scene.tweens.killTweensOf([button.outerGlow, button.innerGlow]);
      }
    });
  }
  
  toggleChainMode() {
    const enabled = !this.grid.chainMode;
    this.grid.toggleChainMode(enabled);
    this.chainButton.label.setText(enabled ? 'CHAIN: ON' : 'CHAIN: OFF');
    this.showFeedback(
      enabled ? 'CHAIN MODE ON' : 'CHAIN MODE OFF',
      enabled ? CONFIG.colors.neonLime : CONFIG.colors.neonMagenta
    );
  }
  
  togglePlayPause() {
    this.isPlaying = !this.isPlaying;
    
    if (this.isPlaying) {
      this.playPauseButton.label.setText('PAUSE');
      this.scene.resumeSequencer();
    } else {
      this.playPauseButton.label.setText('PLAY');
      this.scene.pauseSequencer();
    }
  }
  
  setBPM(bpm) {
    this.audioEngine.setBPM(bpm);
    this.bpmText.setText(`${bpm} BPM`);
    
    if (this.scene.grid) {
      const beatsPerSecond = bpm / 60;
      const secondsPerBeat = 1 / beatsPerSecond;
      this.scene.grid.stepDuration = (secondsPerBeat * 4 / CONFIG.gridSize) * 1000;
    }
    
    if (this.textScroller) {
      this.textScroller.scrollSpeed = Math.max(50, 300 - bpm);
    }
  }
  
  updateSliderPosition(bpm) {
    // Update slider handle position when BPM changes via commands
    const sliderWidth = 280;
    const sliderX = CONFIG.width / 2 - sliderWidth / 2;
    const percent = (bpm - 60) / (200 - 60);
    const newX = sliderX + (percent * sliderWidth);
    
    this.sliderHandle.setX(newX);
    this.sliderHandleGlow.setX(newX);
  }
  
  clear() {
    // Check cooldown for button click (10 minutes)
    const now = Date.now();
    if (now - this.clearCooldown < this.clearCooldownDuration) {
      const remaining = Math.ceil((this.clearCooldownDuration - (now - this.clearCooldown)) / 1000);
      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;
      this.showFeedback(`CLEAR CD: ${minutes}m ${seconds}s`, 0xFF0000);
      return;
    }
    
    this.clearCooldown = now;
    this.textScroller.stopScrolling();
    this.grid.clear();
    this.showFeedback('PAGE CLEARED', CONFIG.colors.neonCyan);
  }
  
  showFeedback(message, color) {
    this.feedbackText.setText(message);
    this.feedbackText.setColor('#' + color.toString(16).padStart(6, '0'));
    
    this.scene.tweens.add({
      targets: this.feedbackText,
      alpha: 1,
      scale: 1.2,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.time.delayedCall(2000, () => {
          this.scene.tweens.add({
            targets: this.feedbackText,
            alpha: 0,
            scale: 1,
            duration: 300,
            ease: 'Sine.easeIn'
          });
        });
      }
    });
  }
  
  displayText(text) {
    this.textScroller.startScrolling(text);
  }
  
  // Cycle through 4 sound modes (GLOBAL for all pages) - WITH COOLDOWN (3 minutes)
  cycleSoundMode() {
    const now = Date.now();
    if (now - this.soundCooldown < this.soundCooldownDuration) {
      const remaining = Math.ceil((this.soundCooldownDuration - (now - this.soundCooldown)) / 1000);
      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;
      this.showFeedback(`SOUND CD: ${minutes}m ${seconds}s`, 0xFF0000);
      return;
    }
    
    this.soundCooldown = now;
    const currentMode = this.grid.getSoundMode();
    const nextMode = (currentMode + 1) % 4;
    
    this.grid.setSoundMode(nextMode);
    this.updateSoundButton();
    
    const modeName = this.audioEngine.getSoundModeName();
    const modeColor = this.audioEngine.getSoundModeColor();
    this.showFeedback(`SOUND: ${modeName}`, modeColor);
  }
  
  // Update cooldown displays every second
  updateCooldownDisplays() {
    const now = Date.now();
    
    // Clear cooldown display
    if (this.clearCooldown > 0) {
      const clearRemaining = this.clearCooldownDuration - (now - this.clearCooldown);
      if (clearRemaining > 0) {
        const minutes = Math.floor(clearRemaining / 60000);
        const seconds = Math.floor((clearRemaining % 60000) / 1000);
        this.clearCooldownText.setText(`⏱ CLEAR: ${minutes}m ${seconds}s`);
        this.clearCooldownText.setAlpha(1);
      } else {
        this.clearCooldownText.setText('');
        this.clearCooldownText.setAlpha(0);
      }
    }
    
    // Sound cooldown display
    if (this.soundCooldown > 0) {
      const soundRemaining = this.soundCooldownDuration - (now - this.soundCooldown);
      if (soundRemaining > 0) {
        const minutes = Math.floor(soundRemaining / 60000);
        const seconds = Math.floor((soundRemaining % 60000) / 1000);
        this.soundCooldownText.setText(`⏱ ${minutes}m ${seconds}s`);
        this.soundCooldownText.setAlpha(1);
      } else {
        this.soundCooldownText.setText('');
        this.soundCooldownText.setAlpha(0);
      }
    }
  }
  
  // Update sound button appearance
  updateSoundButton() {
    const modeName = this.audioEngine.getSoundModeName();
    const modeColor = this.audioEngine.getSoundModeColor();
    
    this.soundButton.label.setText(`SOUND: ${modeName}`);
    this.soundButton.label.setColor('#' + modeColor.toString(16).padStart(6, '0'));
    this.soundButton.bg.setStrokeStyle(2, modeColor, 1);
    this.soundButton.outerGlow.setFillStyle(modeColor);
    this.soundButton.innerGlow.setFillStyle(modeColor);
  }
  
  // Set sound mode directly (for API) - GLOBAL
  setSoundMode(modeIndex) {
    this.grid.setSoundMode(modeIndex);
    this.updateSoundButton();
  }
}
