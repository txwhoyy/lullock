// breath.js — the closing breathing cue: three slow breaths, four seconds in
// and six seconds out, a soft circle swelling and shrinking with the words
// "breathe in" and "breathe out". Then one quiet line, and the night is done.

const IN_SECONDS = 4;
const OUT_SECONDS = 6;
const BREATHS = 3;

export class BreathCue {
  constructor() {
    this.startedAt = null;
    this.done = false;
  }

  start(now) {
    this.startedAt = now;
  }

  // 0..1 across the whole cue; null before it starts.
  progress(now) {
    if (this.startedAt === null) return null;
    return Math.min(1, (now - this.startedAt) / (BREATHS * (IN_SECONDS + OUT_SECONDS)));
  }

  // Which part of a breath we are in: { phase: 'in' | 'out' | 'done', t: 0..1 }
  breathState(now) {
    if (this.startedAt === null) return { phase: 'in', t: 0 };
    const elapsed = now - this.startedAt;
    const cycle = IN_SECONDS + OUT_SECONDS;
    const breath = Math.floor(elapsed / cycle);
    if (breath >= BREATHS) {
      this.done = true;
      return { phase: 'done', t: 1 };
    }
    const inCycle = elapsed % cycle;
    if (inCycle < IN_SECONDS) return { phase: 'in', t: inCycle / IN_SECONDS };
    return { phase: 'out', t: (inCycle - IN_SECONDS) / OUT_SECONDS };
  }

  draw(ctx, w, h, now, dim) {
    const cx = w / 2;
    const cy = h / 2;
    const state = this.breathState(now);
    const base = Math.min(w, h) * 0.1;
    const span = Math.min(w, h) * 0.13;
    // Ease in and out so the circle never jumps: it swells on the in-breath
    // and settles back on the out-breath.
    const ease = (t) => t * t * (3 - 2 * t);
    const radius = state.phase === 'in'
      ? base + span * ease(state.t)
      : state.phase === 'out'
        ? base + span * (1 - ease(state.t))
        : base;

    ctx.save();
    ctx.globalAlpha = 0.9 - dim * 0.25;
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.6);
    glow.addColorStop(0, 'rgba(190, 205, 255, 0.16)');
    glow.addColorStop(1, 'rgba(190, 205, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(214, 222, 255, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 236, 255, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e8ecff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label =
      state.phase === 'in'
        ? 'breathe in…'
        : state.phase === 'out'
          ? 'breathe out…'
          : 'goodnight — sleep well';
    ctx.font = '300 30px system-ui, sans-serif';
    ctx.fillText(label, cx, cy - radius - 46);
    if (state.phase === 'done') {
      ctx.font = '300 16px system-ui, sans-serif';
      ctx.globalAlpha = 0.6;
      ctx.fillText('press R to begin again, or just close your eyes', cx, cy + radius + 52);
    } else {
      const breathNum = Math.floor((now - this.startedAt) / (IN_SECONDS + OUT_SECONDS)) + 1;
      ctx.font = '300 14px system-ui, sans-serif';
      ctx.globalAlpha = 0.45;
      ctx.fillText(`breath ${Math.min(breathNum, BREATHS)} of ${BREATHS}`, cx, cy + radius + 52);
    }
    ctx.restore();
  }
}
