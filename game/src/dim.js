// dim.js — the slow fade: as pieces settle, the night deepens and the sound
// quiets, always smoothly, never in a jump. The same 0..1 level drives the
// overlay darkness and the music volume, so light and sound move together.

export function smoothstep(t) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export class Dimmer {
  constructor() {
    this.value = 0; // 0 = evening bright, 1 = nearly asleep
    this.target = 0;
  }

  // Three settled pieces take the night from 0 to 0.85; the breathing cue
  // finishes the last of it.
  setForSettled(settledCount, totalPieces) {
    this.target = 0.85 * smoothstep(settledCount / totalPieces);
  }

  finish() {
    this.target = 1;
  }

  update(dt) {
    // About 12 seconds to cross the whole range: a slow, unhurried fade.
    const rate = dt / 12;
    if (this.value < this.target) this.value = Math.min(this.target, this.value + rate);
    else if (this.value > this.target) this.value = Math.max(this.target, this.value - rate);
  }

  // Overlay darkness: most of the range is a gentle veil, the last of it deep.
  get darkness() {
    return 0.62 * smoothstep(this.value);
  }

  // Music volume: full at the start, a whisper by the end.
  get volume() {
    return 1 - 0.88 * smoothstep(this.value);
  }
}
