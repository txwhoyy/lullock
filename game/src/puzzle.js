// puzzle.js — the one slow rotating puzzle: three night pieces (crescent, star,
// comet) that turn at a gentle pace. The player drags a piece, or nudges it with
// the arrow keys, until it lines up with its faint outline; it then settles with
// a soft chime. No score, no timer, no fail state — settling is the whole game.

export const SETTLE_TOLERANCE = 0.12; // radians either side of the target angle
const SPIN_RATE = 0.11; // radians per second — slow on purpose
const NUDGE = 0.05; // radians per arrow-key press

export class NightPiece {
  constructor(kind, x, y, radius, targetAngle) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = targetAngle + 1.9; // start well away from the slot
    this.targetAngle = targetAngle;
    this.settled = false;
    this.settleGlow = 0; // 1 just after settling, fades to 0
    this.dragging = false;
  }

  update(dt) {
    if (!this.settled && !this.dragging) this.angle += SPIN_RATE * dt;
    if (this.settleGlow > 0) this.settleGlow = Math.max(0, this.settleGlow - dt / 3);
  }

  nudge(dir) {
    if (this.settled) return;
    this.angle += dir * NUDGE;
  }

  // Turn the piece so the pointer's direction from the centre becomes its angle.
  dragTo(px, py) {
    if (this.settled) return;
    this.angle = Math.atan2(py - this.y, px - this.x);
  }

  angleOff() {
    let d = (this.angle - this.targetAngle) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  trySettle() {
    if (this.settled) return false;
    if (Math.abs(this.angleOff()) > SETTLE_TOLERANCE) return false;
    this.settled = true;
    this.angle = this.targetAngle;
    this.settleGlow = 1;
    return true;
  }

  // The piece's own path, centred at the origin, pointing up at angle 0.
  tracePath(ctx) {
    const r = this.radius;
    ctx.beginPath();
    if (this.kind === 'crescent') {
      ctx.arc(0, 0, r, -Math.PI * 0.62, Math.PI * 0.62);
      ctx.arc(r * 0.34, -r * 0.28, r * 0.82, Math.PI * 0.58, -Math.PI * 0.58, true);
      ctx.closePath();
    } else if (this.kind === 'star') {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 === 0 ? r : r * 0.45;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      // comet: a round head with a soft trailing tail
      ctx.arc(-r * 0.25, 0, r * 0.55, 0, Math.PI * 2);
      ctx.moveTo(r * 0.9, -r * 0.28);
      ctx.quadraticCurveTo(r * 0.1, -r * 0.05, -r * 0.5, -r * 0.12);
      ctx.quadraticCurveTo(r * 0.1, r * 0.05, r * 0.9, r * 0.28);
      ctx.closePath();
    }
  }

  draw(ctx, dim) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    const glow = this.settleGlow;
    const alpha = this.settled ? 0.95 - dim * 0.35 : 0.92 - dim * 0.3;
    ctx.globalAlpha = alpha;
    if (glow > 0) {
      ctx.shadowColor = 'rgba(255, 236, 180, 0.9)';
      ctx.shadowBlur = 26 * glow;
    }
    this.tracePath(ctx);
    const fill =
      this.kind === 'crescent'
        ? '#f2dfa0'
        : this.kind === 'star'
          ? '#ffe9b8'
          : '#cfe4ff';
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#fff8e0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Faint outline of where this piece belongs, drawn at its target angle.
  drawSlot(ctx, dim) {
    if (this.settled) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.targetAngle);
    this.tracePath(ctx);
    ctx.globalAlpha = 0.28 - dim * 0.1;
    ctx.strokeStyle = '#e8ecff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 7]);
    ctx.stroke();
    ctx.restore();
  }
}

export class Puzzle {
  constructor(w, h) {
    const cx = w / 2;
    const cy = h * 0.46;
    this.pieces = [
      new NightPiece('crescent', cx, cy, Math.min(w, h) * 0.11, -Math.PI / 2),
      new NightPiece('star', cx - w * 0.2, cy + h * 0.2, Math.min(w, h) * 0.075, Math.PI * 0.08),
      new NightPiece('comet', cx + w * 0.2, cy + h * 0.2, Math.min(w, h) * 0.075, Math.PI * 0.55),
    ];
    this.activeIndex = 0;
    this.dragging = null;
  }

  get active() {
    return this.pieces[this.activeIndex];
  }

  get settledCount() {
    return this.pieces.filter((p) => p.settled).length;
  }

  get done() {
    return this.settledCount === this.pieces.length;
  }

  update(dt) {
    for (const p of this.pieces) p.update(dt);
  }

  pointerDown(x, y) {
    const p = this.active;
    if (!p || p.settled) return false;
    const d = Math.hypot(x - p.x, y - p.y);
    if (d <= p.radius * 1.6) {
      p.dragging = true;
      this.dragging = p;
      p.dragTo(x, y);
      return true;
    }
    return false;
  }

  pointerMove(x, y) {
    if (this.dragging) this.dragging.dragTo(x, y);
  }

  pointerUp() {
    if (!this.dragging) return false;
    const p = this.dragging;
    p.dragging = false;
    this.dragging = null;
    if (p.trySettle()) {
      this.activeIndex = Math.min(this.activeIndex + 1, this.pieces.length - 1);
      return true;
    }
    return false;
  }

  nudge(dir) {
    const p = this.active;
    if (p) p.nudge(dir);
  }

  // Letting go is not the only way in: a piece drifting into its slot settles too.
  checkDriftSettle() {
    const p = this.active;
    if (p && !p.dragging && p.trySettle()) {
      this.activeIndex = Math.min(this.activeIndex + 1, this.pieces.length - 1);
      return true;
    }
    return false;
  }

  drawSlots(ctx, dim) {
    for (const p of this.pieces) p.drawSlot(ctx, dim);
  }

  draw(ctx, dim) {
    for (const p of this.pieces) p.draw(ctx, dim);
  }
}
