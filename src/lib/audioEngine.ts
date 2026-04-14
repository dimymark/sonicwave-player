export interface Track {
  id: string;
  name: string;
  artist: string;
  album: string;
  duration: number;
  file: File;
  url: string;
  coverArt?: string;
}

export interface EQBand {
  frequency: number;
  gain: number;
  label: string;
  filter?: BiquadFilterNode;
}

const DEFAULT_EQ_BANDS: Omit<EQBand, 'filter'>[] = [
  { frequency: 32, gain: 0, label: '32' },
  { frequency: 64, gain: 0, label: '64' },
  { frequency: 125, gain: 0, label: '125' },
  { frequency: 250, gain: 0, label: '250' },
  { frequency: 500, gain: 0, label: '500' },
  { frequency: 1000, gain: 0, label: '1K' },
  { frequency: 2000, gain: 0, label: '2K' },
  { frequency: 4000, gain: 0, label: '4K' },
  { frequency: 8000, gain: 0, label: '8K' },
  { frequency: 16000, gain: 0, label: '16K' },
];

export interface AudioEngineState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  repeat: 'none' | 'one' | 'all';
  shuffle: boolean;
  playbackRate: number;
}

class AudioEngine {
  private audioContext: AudioContext | null = null;
  private audioElement: HTMLAudioElement;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private preampNode: GainNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private bassBoostFilter: BiquadFilterNode | null = null;
  private stereoWidener: StereoPannerNode | null = null;
  
  private _eqBands: EQBand[] = DEFAULT_EQ_BANDS.map(b => ({ ...b }));
  private _isInitialized = false;
  private listeners: Map<string, Set<Function>> = new Map();

  // Compressor settings
  private _compressorEnabled = false;
  private _compressorThreshold = -24;
  private _compressorKnee = 30;
  private _compressorRatio = 12;
  private _compressorAttack = 0.003;
  private _compressorRelease = 0.25;

  // Pre-amp
  private _preampGain = 0; // dB

  // Bass boost
  private _bassBoostEnabled = false;
  private _bassBoostAmount = 0;

  // Stereo
  private _stereoPan = 0;

  constructor() {
    this.audioElement = new Audio();
    this.audioElement.crossOrigin = 'anonymous';
    this.audioElement.preload = 'auto';
    
    this.audioElement.addEventListener('timeupdate', () => this.emit('timeupdate', this.audioElement.currentTime));
    this.audioElement.addEventListener('ended', () => this.emit('ended'));
    this.audioElement.addEventListener('loadedmetadata', () => this.emit('loadedmetadata', this.audioElement.duration));
    this.audioElement.addEventListener('play', () => this.emit('statechange', 'playing'));
    this.audioElement.addEventListener('pause', () => this.emit('statechange', 'paused'));
    this.audioElement.addEventListener('error', (e) => this.emit('error', e));
  }

  private initContext() {
    if (this._isInitialized) return;
    
    this.audioContext = new AudioContext();
    this.sourceNode = this.audioContext.createMediaElementSource(this.audioElement);
    
    // Create nodes
    this.preampNode = this.audioContext.createGain();
    this.gainNode = this.audioContext.createGain();
    this.compressorNode = this.audioContext.createDynamicsCompressor();
    this.analyserNode = this.audioContext.createAnalyser();
    this.analyserNode.fftSize = 256;
    this.bassBoostFilter = this.audioContext.createBiquadFilter();
    this.bassBoostFilter.type = 'lowshelf';
    this.bassBoostFilter.frequency.value = 150;
    this.bassBoostFilter.gain.value = 0;
    this.stereoWidener = this.audioContext.createStereoPanner();
    
    // Create EQ filters
    this.eqFilters = this._eqBands.map((band, i) => {
      const filter = this.audioContext!.createBiquadFilter();
      filter.type = i === 0 ? 'lowshelf' : i === this._eqBands.length - 1 ? 'highshelf' : 'peaking';
      filter.frequency.value = band.frequency;
      filter.gain.value = band.gain;
      filter.Q.value = 1.4;
      band.filter = filter;
      return filter;
    });

    this.connectNodes();
    this._isInitialized = true;
  }

  private connectNodes() {
    if (!this.sourceNode || !this.preampNode || !this.gainNode || !this.analyserNode || !this.audioContext) return;

    // Disconnect all
    this.sourceNode.disconnect();
    this.preampNode.disconnect();
    this.eqFilters.forEach(f => f.disconnect());
    if (this.compressorNode) this.compressorNode.disconnect();
    if (this.bassBoostFilter) this.bassBoostFilter.disconnect();
    if (this.stereoWidener) this.stereoWidener.disconnect();
    this.gainNode.disconnect();
    this.analyserNode.disconnect();

    // Chain: source -> preamp -> EQ bands -> bass boost -> compressor(optional) -> stereo -> gain -> analyser -> destination
    let lastNode: AudioNode = this.sourceNode;
    
    // Preamp
    lastNode.connect(this.preampNode);
    lastNode = this.preampNode;

    // EQ
    for (const filter of this.eqFilters) {
      lastNode.connect(filter);
      lastNode = filter;
    }

    // Bass boost
    if (this.bassBoostFilter) {
      lastNode.connect(this.bassBoostFilter);
      lastNode = this.bassBoostFilter;
    }

    // Compressor
    if (this._compressorEnabled && this.compressorNode) {
      lastNode.connect(this.compressorNode);
      lastNode = this.compressorNode;
    }

    // Stereo
    if (this.stereoWidener) {
      lastNode.connect(this.stereoWidener);
      lastNode = this.stereoWidener;
    }

    // Gain
    lastNode.connect(this.gainNode);
    this.gainNode.connect(this.analyserNode);
    this.analyserNode.connect(this.audioContext.destination);
  }

  async loadTrack(track: Track) {
    this.initContext();
    if (this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }
    this.audioElement.src = track.url;
    await this.audioElement.load();
  }

  async play() {
    this.initContext();
    if (this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }
    await this.audioElement.play();
  }

  pause() {
    this.audioElement.pause();
  }

  stop() {
    this.audioElement.pause();
    this.audioElement.currentTime = 0;
  }

  seek(time: number) {
    this.audioElement.currentTime = time;
  }

  get currentTime() { return this.audioElement.currentTime; }
  get duration() { return this.audioElement.duration || 0; }
  get isPlaying() { return !this.audioElement.paused; }

  set volume(v: number) {
    this.audioElement.volume = Math.max(0, Math.min(1, v));
  }
  get volume() { return this.audioElement.volume; }

  set muted(m: boolean) { this.audioElement.muted = m; }
  get muted() { return this.audioElement.muted; }

  set playbackRate(r: number) { this.audioElement.playbackRate = r; }
  get playbackRate() { return this.audioElement.playbackRate; }

  // EQ
  get eqBands() { return this._eqBands; }
  
  setEQBand(index: number, gain: number) {
    if (this._eqBands[index]) {
      this._eqBands[index].gain = gain;
      if (this.eqFilters[index]) {
        this.eqFilters[index].gain.value = gain;
      }
    }
  }

  resetEQ() {
    this._eqBands.forEach((band, i) => {
      band.gain = 0;
      if (this.eqFilters[i]) this.eqFilters[i].gain.value = 0;
    });
  }

  // Preamp
  set preampGain(db: number) {
    this._preampGain = db;
    if (this.preampNode) {
      this.preampNode.gain.value = Math.pow(10, db / 20);
    }
  }
  get preampGain() { return this._preampGain; }

  // Compressor
  set compressorEnabled(v: boolean) {
    this._compressorEnabled = v;
    if (this._isInitialized) this.connectNodes();
  }
  get compressorEnabled() { return this._compressorEnabled; }

  set compressorThreshold(v: number) {
    this._compressorThreshold = v;
    if (this.compressorNode) this.compressorNode.threshold.value = v;
  }
  get compressorThreshold() { return this._compressorThreshold; }

  set compressorKnee(v: number) {
    this._compressorKnee = v;
    if (this.compressorNode) this.compressorNode.knee.value = v;
  }
  get compressorKnee() { return this._compressorKnee; }

  set compressorRatio(v: number) {
    this._compressorRatio = v;
    if (this.compressorNode) this.compressorNode.ratio.value = v;
  }
  get compressorRatio() { return this._compressorRatio; }

  set compressorAttack(v: number) {
    this._compressorAttack = v;
    if (this.compressorNode) this.compressorNode.attack.value = v;
  }
  get compressorAttack() { return this._compressorAttack; }

  set compressorRelease(v: number) {
    this._compressorRelease = v;
    if (this.compressorNode) this.compressorNode.release.value = v;
  }
  get compressorRelease() { return this._compressorRelease; }

  // Bass boost
  set bassBoostEnabled(v: boolean) {
    this._bassBoostEnabled = v;
    if (this.bassBoostFilter) {
      this.bassBoostFilter.gain.value = v ? this._bassBoostAmount : 0;
    }
  }
  get bassBoostEnabled() { return this._bassBoostEnabled; }

  set bassBoostAmount(v: number) {
    this._bassBoostAmount = v;
    if (this.bassBoostFilter && this._bassBoostEnabled) {
      this.bassBoostFilter.gain.value = v;
    }
  }
  get bassBoostAmount() { return this._bassBoostAmount; }

  // Stereo pan
  set stereoPan(v: number) {
    this._stereoPan = v;
    if (this.stereoWidener) this.stereoWidener.pan.value = v;
  }
  get stereoPan() { return this._stereoPan; }

  // Analyser
  getFrequencyData(): Uint8Array {
    if (!this.analyserNode) return new Uint8Array(0);
    const data = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(data);
    return data;
  }

  getTimeDomainData(): Uint8Array {
    if (!this.analyserNode) return new Uint8Array(0);
    const data = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteTimeDomainData(data);
    return data;
  }

  // Events
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Function) {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, ...args: any[]) {
    this.listeners.get(event)?.forEach(cb => cb(...args));
  }

  destroy() {
    this.audioElement.pause();
    this.audioElement.src = '';
    this.audioContext?.close();
  }
}

export const audioEngine = new AudioEngine();
export { DEFAULT_EQ_BANDS };
