// Procedural Wind Sound Synthesizer using Web Audio API

class WindAudio {
  private ctx: AudioContext | null = null;
  private noise: AudioBufferSourceNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private lfoGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private bufferSize: number = 2; // seconds

  constructor() {}

  public init() {
    if (typeof window === 'undefined') return;
    if (this.ctx) return;
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      this.ctx = new AudioContextClass();
      
      // Create white noise buffer
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * this.bufferSize;
      const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      // Create White Noise Source (looping)
      this.noise = this.ctx.createBufferSource();
      this.noise.buffer = buffer;
      this.noise.loop = true;
      
      // Create Bandpass Filter
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'bandpass';
      this.filter.Q.value = 2.5; // Resonant peak for "whistling" sand wind
      this.filter.frequency.value = 350; // Center frequency
      
      // Create dynamic gust modulator (LFO)
      this.lfo = this.ctx.createOscillator();
      this.lfo.type = 'sine';
      this.lfo.frequency.value = 0.08; // Very slow wind gusting cycles (12.5 seconds per sweep)
      
      // Gain to scale LFO frequency sweeps (e.g. sweep by +/- 150 Hz)
      this.lfoGain = this.ctx.createGain();
      this.lfoGain.gain.value = 160;
      
      // Gain to modulate volume with the wind gusts
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0.12;
      
      // Master volume gain node
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0; // Starts silent, fades in
      
      // Connections:
      // Noise -> Filter -> GainNode -> MasterGain -> Destination
      this.noise.connect(this.filter);
      this.filter.connect(this.gainNode);
      this.gainNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      
      // LFO -> LFOGain -> Filter Frequency
      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.filter.frequency);
      
      // Secondary LFO mapping: modulate volume of the wind gusts slightly
      const volumeModulationGain = this.ctx.createGain();
      volumeModulationGain.gain.value = 0.06;
      this.lfo.connect(volumeModulationGain);
      
      // Use ConstantSource if available, else simple fallback
      if (this.ctx.createConstantSource) {
        const volumeBiasNode = this.ctx.createConstantSource();
        volumeBiasNode.offset.value = 0.1;
        volumeBiasNode.connect(this.gainNode.gain);
        volumeModulationGain.connect(this.gainNode.gain);
        volumeBiasNode.start();
      } else {
        this.gainNode.gain.value = 0.12;
      }
      
      // Start nodes
      this.noise.start(0);
      this.lfo.start(0);
    } catch (e) {
      console.warn("Failed to initialize Web Audio Wind Synthesizer", e);
    }
  }

  public async start() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    
    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      
      // Fade in wind sound
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 3.0);
      
      this.isPlaying = true;
    } catch (e) {
      console.warn("Failed to start wind audio context", e);
    }
  }

  public stop() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    
    try {
      // Fade out wind sound
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 1.5);
      
      this.isPlaying = false;
    } catch (e) {
      console.warn("Failed to fade out wind audio", e);
    }
  }
  
  public setVolume(volume: number) {
    if (!this.ctx || !this.masterGain) return;
    try {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(volume * 0.5, this.ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("Failed to set wind audio volume", e);
    }
  }

  public getPlaying() {
    return this.isPlaying;
  }
}

export const windAudio = new WindAudio();
