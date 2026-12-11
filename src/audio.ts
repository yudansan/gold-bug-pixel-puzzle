class PixelAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.08,
    delay = 0,
    slideTo?: number,
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.tone(520, 0.045, 'square', 0.05);
  }

  public pickup(): void {
    this.tone(440, 0.07, 'square', 0.06, 0);
    this.tone(660, 0.09, 'square', 0.06, 0.06);
  }

  public combine(): void {
    this.tone(392, 0.07, 'triangle', 0.09, 0);
    this.tone(523, 0.07, 'triangle', 0.09, 0.07);
    this.tone(784, 0.14, 'square', 0.07, 0.14);
  }

  public fireReveal(): void {
    this.tone(220, 0.18, 'sawtooth', 0.04, 0, 320);
    this.tone(330, 0.16, 'triangle', 0.07, 0.15, 440);
    this.tone(587, 0.22, 'triangle', 0.07, 0.3);
  }

  public dial(): void {
    this.tone(300, 0.05, 'triangle', 0.08, 0, 240);
  }

  public unlock(): void {
    this.tone(330, 0.08, 'square', 0.07, 0);
    this.tone(440, 0.08, 'square', 0.07, 0.08);
    this.tone(554, 0.08, 'square', 0.07, 0.16);
    this.tone(659, 0.2, 'square', 0.07, 0.24);
  }

  public lockOn(): void {
    this.tone(587, 0.08, 'triangle', 0.08, 0);
    this.tone(880, 0.18, 'triangle', 0.08, 0.09);
  }

  public digEmpty(): void {
    this.tone(170, 0.12, 'sawtooth', 0.06, 0, 90);
    this.tone(130, 0.16, 'triangle', 0.06, 0.12, 75);
  }

  public digTreasure(): void {
    this.tone(180, 0.09, 'sawtooth', 0.06, 0, 120);
    this.tone(523, 0.1, 'square', 0.07, 0.12);
    this.tone(659, 0.1, 'square', 0.07, 0.22);
    this.tone(784, 0.22, 'square', 0.07, 0.32);
  }

  public victory(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, 0.18, 'square', 0.06, i * 0.11);
      this.tone(n / 2, 0.22, 'triangle', 0.06, i * 0.11);
    });
  }

  public error(): void {
    this.tone(190, 0.1, 'sawtooth', 0.05, 0, 140);
  }
}

export const audio = new PixelAudio();
