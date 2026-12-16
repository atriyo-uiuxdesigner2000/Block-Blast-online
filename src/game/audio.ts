// Procedural Web Audio API sound synthesizer (zero external audio assets)

const MUTED_STORAGE_KEY = 'pureblocks_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTED_STORAGE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    if (this.muted) return;
    this.getOrCreateContext();
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    return this.getOrCreateContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(MUTED_STORAGE_KEY, String(muted));
    } catch {
      // ignore storage quota errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playPickup();
    }
    return this.muted;
  }

  private playMarimbaNote(
    freq: number,
    delaySec = 0,
    durationSec = 0.22,
    gainPeak = 0.14,
    type: OscillatorType = 'sine'
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delaySec;

    // Fundamental tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);

    // Subtle 4th harmonic wooden percussive transient
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 3.98, start);

    overtoneGain.gain.setValueAtTime(0.0001, start);
    overtoneGain.gain.linearRampToValueAtTime(gainPeak * 0.22, start + 0.004);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.055, durationSec * 0.3));

    overtone.connect(overtoneGain);
    overtoneGain.connect(ctx.destination);
    overtone.start(start);
    overtone.stop(start + 0.07);
  }

  public playPickup(): void {
    this.playMarimbaNote(392.0, 0, 0.075, 0.08, 'sine'); // G4 soft tap
  }

  public playDrop(): void {
    this.playMarimbaNote(261.63, 0, 0.11, 0.12, 'triangle'); // C4 tactile placement
    this.playMarimbaNote(392.0, 0.015, 0.09, 0.06, 'sine'); // G4 gentle body
  }

  public playInvalid(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, start);
    osc.frequency.exponentialRampToValueAtTime(105, start + 0.07);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.07, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.09);
  }

  public playClear(linesCount: number, streak: number): void {
    // Ascending pentatonic scale pitches rising with combo streak
    const scale = [
      523.25, // C5
      587.33, // D5
      659.25, // E5
      783.99, // G5
      880.0,  // A5
      1046.5, // C6
      1174.66,// D6
      1318.51 // E6
    ];
    const baseIndex = Math.min(Math.max(streak - 1, 0), 4);
    const notesToPlay = Math.min(linesCount + 2, 5);

    for (let i = 0; i < notesToPlay; i++) {
      const pitch = scale[Math.min(baseIndex + i, scale.length - 1)];
      this.playMarimbaNote(pitch, i * 0.05, 0.28, 0.13, 'sine');
    }
  }

  public playSecondChance(): void {
    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      this.playMarimbaNote(freq, idx * 0.065, 0.3, 0.12, 'sine');
    });
  }

  public playDailyBadge(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playMarimbaNote(freq, idx * 0.07, 0.35, 0.14, 'sine');
    });
  }

  public playGameOver(): void {
    const notes = [392.0, 329.63, 261.63];
    notes.forEach((freq, idx) => {
      this.playMarimbaNote(freq, idx * 0.11, 0.26, 0.1, 'sine');
    });
  }
}

export const soundEngine = new SoundEngine();
