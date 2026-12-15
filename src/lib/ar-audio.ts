import type { OrnamentKey } from "./card-ornament";

class ArAudioEngine {
  private ctx: AudioContext | null = null;
  private masterIn: AudioNode | null = null;
  private muted = false;
  private loopTimer: ReturnType<typeof setInterval> | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      // Warm master chain: gentle lowpass filter + soft dreamy echo/delay
      const input = this.ctx.createGain();
      input.gain.value = 0.9;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 2400;
      lowpass.Q.value = 0.7;

      const dry = this.ctx.createGain();
      dry.gain.value = 0.85;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.22;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.24;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.3;

      input.connect(lowpass);
      lowpass.connect(dry);
      dry.connect(this.ctx.destination);

      lowpass.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.ctx.destination);

      this.masterIn = input;
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.stopLoop();
  }

  public stopLoop(): void {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = "sine",
    gainPeak = 0.14
  ): void {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterIn || ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playNoisePuff(ctx: AudioContext, duration = 0.28, gainPeak = 0.09): void {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 650;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterIn || ctx.destination);
    source.start();
  }

  public playThemeReveal(key: OrnamentKey): void {
    this.stopLoop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (key) {
      case "interactive": {
        // Warm sparkle gift chime
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => {
          this.playTone(ctx, f, i * 0.085, 0.55, "triangle", 0.14);
        });
        break;
      }

      case "songs": {
        // Warm romantic lo-fi chord loop while vinyl is playing
        const chords = [
          [261.63, 329.63, 392.0, 493.88], // Cmaj7
          [220.0, 261.63, 329.63, 392.0],  // Am7
          [174.61, 220.0, 261.63, 329.63], // Fmaj7
          [196.0, 246.94, 293.66, 392.0],  // G6
        ];
        let step = 0;
        const playChord = () => {
          const c = this.ensureContext();
          if (!c) return;
          const notes = chords[step % chords.length];
          notes.forEach((f, idx) => {
            this.playTone(c, f, idx * 0.04, 1.35, "triangle", 0.065);
          });
          step += 1;
        };
        playChord();
        this.loopTimer = setInterval(playChord, 1450);
        break;
      }

      case "receipt": {
        // Playful cashier scanner beep + 3 printer ticks + chime
        this.playTone(ctx, 1960, 0.0, 0.14, "square", 0.06);
        this.playTone(ctx, 1100, 0.18, 0.05, "triangle", 0.06);
        this.playTone(ctx, 1250, 0.25, 0.05, "triangle", 0.06);
        this.playTone(ctx, 1400, 0.32, 0.05, "triangle", 0.06);
        this.playTone(ctx, 880, 0.44, 0.45, "sine", 0.12);
        this.playTone(ctx, 1174.66, 0.52, 0.5, "sine", 0.12);
        break;
      }

      case "memory": {
        // Nostalgic journey stepping chimes
        [587.33, 659.25, 739.99, 880.0, 1174.66].forEach((f, i) => {
          this.playTone(ctx, f, i * 0.16, 0.65, "sine", 0.12);
        });
        break;
      }

      case "sorry": {
        // Soft intimate piano arpeggio
        [349.23, 440.0, 523.25, 659.25, 783.99].forEach((f, i) => {
          this.playTone(ctx, f, i * 0.15, 0.95, "sine", 0.11);
        });
        break;
      }

      case "birthday": {
        // Gentle candle blow puff + cheerful Happy Birthday music-box motif
        this.playNoisePuff(ctx, 0.26, 0.1);
        const melody: Array<[number, number, number]> = [
          [523.25, 0.25, 0.22],
          [523.25, 0.46, 0.18],
          [587.33, 0.64, 0.36],
          [523.25, 1.0, 0.36],
          [698.46, 1.36, 0.36],
          [659.25, 1.72, 0.68],
        ];
        melody.forEach(([f, t, d]) => this.playTone(ctx, f, t, d, "triangle", 0.14));
        break;
      }

      case "graduation":
      case "trophy": {
        // Bright celebratory fanfare
        const notes: Array<[number, number, number]> = [
          [523.25, 0.0, 0.18],
          [659.25, 0.15, 0.18],
          [783.99, 0.3, 0.18],
          [1046.5, 0.48, 0.72],
        ];
        notes.forEach(([f, t, d]) => this.playTone(ctx, f, t, d, "triangle", 0.15));
        break;
      }

      case "festive": {
        // Serene golden bell / harp bloom
        [392.0, 493.88, 587.33, 739.99, 783.99, 987.77].forEach((f, i) => {
          this.playTone(ctx, f, i * 0.12, 0.9, "sine", 0.11);
        });
        break;
      }

      case "rocket": {
        this.playNoisePuff(ctx, 0.42, 0.12);
        [440, 587.33, 880, 1174.66].forEach((f, i) => this.playTone(ctx, f, 0.12 + i * 0.1, 0.45, "triangle", 0.12));
        break;
      }

      case "heart":
      default: {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playTone(ctx, f, i * 0.1, 0.55, "sine", 0.12));
        break;
      }
    }
  }

  public playResetTick(): void {
    this.stopLoop();
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 420, 0, 0.12, "sine", 0.07);
  }
}

export const arAudio = new ArAudioEngine();
