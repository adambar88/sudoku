const MUTE_KEY = 'barczynski-sudoku-muted';

const PENTATONIC_FREQS = [
  261.63, // C4 - Digit 1
  293.66, // D4 - Digit 2
  329.63, // E4 - Digit 3
  392.0,  // G4 - Digit 4
  440.0,  // A4 - Digit 5
  523.25, // C5 - Digit 6
  587.33, // D5 - Digit 7
  659.25, // E5 - Digit 8
  783.99, // G5 - Digit 9
];

class WebAudioSoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private unlocked: boolean = false;

  constructor() {
    try {
      this.isMuted = localStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      this.isMuted = false;
    }
    this.setupUnlockListeners();
  }

  private setupUnlockListeners() {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      this.initContext();
      if (this.ctx && this.ctx.state === 'running') {
        this.unlocked = true;
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
        window.removeEventListener('touchstart', unlock);
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  private initContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsUnlocked(): boolean {
    return this.unlocked;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem(MUTE_KEY, this.isMuted ? 'true' : 'false');
    } catch {
      // ignore
    }
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
    } catch {
      // ignore
    }
  }

  public triggerHaptic(pattern: number | number[] = 10): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, gainVal: number = 0.12) {
    if (this.isMuted) return;
    const ctx = this.initContext();
    if (!ctx || ctx.state !== 'running') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // ignore
    }
  }

  public playDigit(digit: number) {
    const freq = PENTATONIC_FREQS[digit - 1] || 440;
    this.playTone(freq, 'sine', 0.12, 0.14);
    this.triggerHaptic(8);
  }

  public playPencilNote() {
    this.playTone(1396.9, 'sine', 0.04, 0.05);
    this.triggerHaptic(4);
  }

  public playErase() {
    this.playTone(220, 'triangle', 0.07, 0.08);
    this.triggerHaptic(6);
  }

  public playError() {
    this.playTone(160, 'sawtooth', 0.18, 0.12);
    this.triggerHaptic([30, 40, 30]);
  }

  public playHint() {
    this.playTone(659.25, 'triangle', 0.15, 0.12);
    setTimeout(() => this.playTone(880.0, 'sine', 0.25, 0.14), 100);
    this.triggerHaptic([15, 20]);
  }

  public playUnitComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 'sine', 0.2, 0.15), i * 60);
    });
    this.triggerHaptic([15, 30, 45]);
  }

  public playVictory() {
    const fanfare = [
      { freq: 523.25, delay: 0, dur: 0.2 },
      { freq: 659.25, delay: 120, dur: 0.2 },
      { freq: 783.99, delay: 240, dur: 0.2 },
      { freq: 1046.5, delay: 360, dur: 0.5 },
      { freq: 1318.5, delay: 540, dur: 0.7 },
    ];
    fanfare.forEach((n) => {
      setTimeout(() => this.playTone(n.freq, 'triangle', n.dur, 0.2), n.delay);
    });
    this.triggerHaptic([40, 50, 40, 60, 100]);
  }
}

export const soundEngine = new WebAudioSoundEngine();
