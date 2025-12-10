import * as Tone from 'tone';
import { CONFIG } from './config.js';

export class AudioEngine {
  constructor() {
    this.initialized = false;
    this.synths = {}; // Store all 4 synth types
    this.currentSynth = null;
    this.reverb = null;
    this.currentBPM = CONFIG.bpm;
    this.currentMode = 0; // 0=Ethereal, 1=8-Bit, 2=Pluck, 3=CyberBass
    
    // Sound mode definitions
    this.soundModes = [
      { name: 'ETHEREAL', color: 0x00FFFF },
      { name: '8-BIT', color: 0x00FF00 },
      { name: 'PLUCK', color: 0xFF8800 },
      { name: 'CYBER BASS', color: 0x8B00FF }
    ];
  }
  
  async init() {
    if (this.initialized) return;
    
    await Tone.start();
    
    // Start the transport
    Tone.Transport.bpm.value = this.currentBPM;
    
    // Create reverb for dreamy atmosphere
    this.reverb = new Tone.Reverb({
      decay: 3,
      preDelay: 0.01,
      wet: 0.4
    }).toDestination();
    
    await this.reverb.generate();
    
    // Create all 4 synth types
    this.createAllSynths();
    
    // Set initial synth to Ethereal (mode 0)
    this.setSoundMode(0);
    
    this.initialized = true;
  }
  
  createAllSynths() {
    // MODE 0: ETHEREAL - Dreamy FM Synth (original)
    this.synths.ethereal = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3,
      modulationIndex: 10,
      detune: 0,
      oscillator: {
        type: 'sine'
      },
      envelope: {
        attack: 0.01,
        decay: 0.2,
        sustain: 0.3,
        release: 1
      },
      modulation: {
        type: 'triangle'
      },
      modulationEnvelope: {
        attack: 0.02,
        decay: 0.3,
        sustain: 0.1,
        release: 0.5
      }
    }).connect(this.reverb);
    this.synths.ethereal.volume.value = -8;
    
    // MODE 1: 8-BIT - Retro square wave (Gameboy style)
    this.synths.eightBit = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'square'
      },
      envelope: {
        attack: 0.001,
        decay: 0.1,
        sustain: 0.05,
        release: 0.1
      }
    }).toDestination();
    this.synths.eightBit.volume.value = -12;
    
    // MODE 2: PLUCK - Short decay (Koto/Guitar style)
    this.synths.pluck = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'triangle'
      },
      envelope: {
        attack: 0.001,
        decay: 0.2,
        sustain: 0,
        release: 0.3
      }
    }).toDestination();
    this.synths.pluck.volume.value = -10;
    
    // MODE 3: CYBER BASS - Deep sawtooth (1 octave down)
    this.synths.cyberBass = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'sawtooth'
      },
      envelope: {
        attack: 0.02,
        decay: 0.3,
        sustain: 0.4,
        release: 0.8
      },
      filter: {
        Q: 6,
        type: 'lowpass',
        rolloff: -24
      },
      filterEnvelope: {
        attack: 0.02,
        decay: 0.2,
        sustain: 0.5,
        release: 1,
        baseFrequency: 200,
        octaves: 2
      }
    }).connect(this.reverb);
    this.synths.cyberBass.volume.value = -6;
  }
  
  playNote(noteIndex) {
    if (!this.initialized || !this.currentSynth) return;
    
    // CRITICAL: Force audio context to resume if suspended
    if (Tone.context.state !== 'running') {
      Tone.context.resume();
    }
    
    let note = CONFIG.scale[noteIndex];
    if (note) {
      // MODE 3 (CYBER BASS): Shift down 1 octave
      if (this.currentMode === 3) {
        note = this.transposeDown(note);
      }
      
      // Dynamic note duration based on BPM
      const duration = this.currentBPM > 150 ? '16n' : this.currentBPM < 100 ? '4n' : '8n';
      this.currentSynth.triggerAttackRelease(note, duration);
    }
  }
  
  // Transpose note down by 1 octave
  transposeDown(note) {
    const octave = parseInt(note.slice(-1));
    if (octave > 1) {
      return note.slice(0, -1) + (octave - 1);
    }
    return note;
  }
  
  // Switch between 4 sound modes
  setSoundMode(modeIndex) {
    if (modeIndex < 0 || modeIndex > 3) return;
    
    this.currentMode = modeIndex;
    
    // Map mode index to synth
    const synthMap = ['ethereal', 'eightBit', 'pluck', 'cyberBass'];
    this.currentSynth = this.synths[synthMap[modeIndex]];
  }
  
  getSoundMode() {
    return this.currentMode;
  }
  
  getSoundModeName() {
    return this.soundModes[this.currentMode].name;
  }
  
  getSoundModeColor() {
    return this.soundModes[this.currentMode].color;
  }
  
  setBPM(bpm) {
    this.currentBPM = bpm;
    if (this.initialized) {
      Tone.Transport.bpm.value = bpm;
    }
    
    // Update Ethereal synth characteristics based on BPM (only affects mode 0)
    if (this.synths.ethereal) {
      if (bpm > 150) {
        // Fast: Plucky, short
        this.synths.ethereal.set({
          envelope: {
            attack: 0.001,
            decay: 0.1,
            sustain: 0.1,
            release: 0.3
          }
        });
        this.reverb.wet.value = 0.2;
      } else if (bpm < 100) {
        // Slow: Sustained, pad-like
        this.synths.ethereal.set({
          envelope: {
            attack: 0.05,
            decay: 0.3,
            sustain: 0.6,
            release: 2
          }
        });
        this.reverb.wet.value = 0.6;
      } else {
        // Medium: Balanced
        this.synths.ethereal.set({
          envelope: {
            attack: 0.01,
            decay: 0.2,
            sustain: 0.3,
            release: 1
          }
        });
        this.reverb.wet.value = 0.4;
      }
    }
  }
  
  getBPM() {
    return this.currentBPM;
  }
  
  dispose() {
    // Dispose all synths
    Object.values(this.synths).forEach(synth => {
      if (synth) synth.dispose();
    });
    if (this.reverb) {
      this.reverb.dispose();
    }
  }
}
