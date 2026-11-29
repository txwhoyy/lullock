// sound.js — a quiet lullaby pad, synthesized live with WebAudio: two soft
// sine voices a fifth apart under a slow filter, plus one gentle bell when a
// piece settles. Nothing is a file; nothing ever plays loud. It only starts
// after the player's first tap or key press, as browsers require.

export class LullabySound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padGain = null;
    this.muted = false;
    this.started = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    this.startPad();
  }

  startPad() {
    const ctx = this.ctx;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.5;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.4;
    this.padGain.connect(filter);
    filter.connect(this.master);
    // G3 and D4: a soft open fifth, each voice breathing almost imperceptibly.
    const voices = [
      { freq: 196.0, gain: 0.5 },
      { freq: 293.66, gain: 0.32 },
      { freq: 392.0, gain: 0.12 },
    ];
    const now = ctx.currentTime;
    for (const v of voices) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = v.freq;
      const g = ctx.createGain();
      g.gain.value = v.gain;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.07 + Math.random() * 0.05;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = v.gain * 0.18;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(this.padGain);
      osc.start(now);
      lfo.start(now);
    }
    this.started = true;
    this.master.gain.linearRampToValueAtTime(0.16, now + 4);
  }

  // Fade the whole pad with the dimmer: 1 is evening volume, 0 is silence.
  setLevel(level) {
    if (!this.ctx || !this.master) return;
    const target = this.muted ? 0 : 0.16 * level;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 1.5);
  }

  chime() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 523.25; // C5, soft and high, like a music-box note
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 3);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
