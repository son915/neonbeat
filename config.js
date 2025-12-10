// Game configuration constants
export const CONFIG = {
  width: 1080,
  height: 1920,
  
  // Grid settings
  gridSize: 16,
  bpm: 105,
  
  // Colors - Cyberpunk Neon theme (vibrant and saturated)
  colors: {
    background: 0x0a0a15,
    cellBorder: 0x1a1a2e,
    cellBorderActive: 0x444444,
    
    // Vibrant Cyberpunk Neon colors
    neonCyan: 0x00FFFF,
    neonMagenta: 0xFF00FF,
    neonLime: 0x39FF14,
    electricBlue: 0x007FFF,
    
    laserLine: 0x00FFFF,
    flashWhite: 0xFFFFFF,
    text: 0xFFFFFF
  },
  
  // UI positions - Fixed layout with proper spacing
  ui: {
    titleY: 60,
    pageSelectorY: 160,
    chainButtonY: 240,
    gridStartY: 350, // Grid pushed down to avoid overlap
    controlsY: 1750,
    textInputY: 1850 // Text input position
  },
  
  // C Major Pentatonic Scale (C, D, E, G, A) across multiple octaves
  // 16 notes from low to high for dreamy, harmonious sound
  scale: [
    'C2', 'D2', 'E2', 'G2', 'A2',
    'C3', 'D3', 'E3', 'G3', 'A3',
    'C4', 'D4', 'E4', 'G4', 'A4',
    'C5'
  ]
};
