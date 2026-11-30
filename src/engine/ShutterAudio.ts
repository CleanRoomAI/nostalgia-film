class ShutterAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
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

  public playDialClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.022);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  public playShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Mirror slap (short low mechanical thump)
    const mirrorOsc = ctx.createOscillator();
    const mirrorGain = ctx.createGain();
    mirrorOsc.type = 'sine';
    mirrorOsc.frequency.setValueAtTime(180, now);
    mirrorOsc.frequency.exponentialRampToValueAtTime(52, now + 0.045);
    mirrorGain.gain.setValueAtTime(0.28, now);
    mirrorGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    mirrorOsc.connect(mirrorGain);
    mirrorGain.connect(ctx.destination);
    mirrorOsc.start(now);
    mirrorOsc.stop(now + 0.055);

    // 2. Shutter curtain snap (filtered white noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.085);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(1.1, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.32, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now + 0.008);

    // 3. Subtle motorized film wind-advance click
    const advanceOsc = ctx.createOscillator();
    const advanceGain = ctx.createGain();
    advanceOsc.type = 'sawtooth';
    advanceOsc.frequency.setValueAtTime(320, now + 0.11);
    advanceOsc.frequency.linearRampToValueAtTime(540, now + 0.19);
    advanceGain.gain.setValueAtTime(0.001, now + 0.1);
    advanceGain.gain.linearRampToValueAtTime(0.04, now + 0.12);
    advanceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    advanceOsc.connect(advanceGain);
    advanceGain.connect(ctx.destination);
    advanceOsc.start(now + 0.1);
    advanceOsc.stop(now + 0.22);
  }
}

export const shutterAudio = new ShutterAudioEngine();
