// main.js — Lullock's session: one slow rotating puzzle that dims and quiets
// as its pieces settle, then closes on a short breathing cue. Phases:
// title (tap to begin) → puzzle → breath → done. No score, no timer, no fail.
//
// Screenshots are staged from the same code: ?shot=start shows the bright
// opening, ?shot=mid one piece settled, ?shot=late two pieces settled and the
// night well dimmed, ?shot=breath the closing breathing cue.

import { NightSky } from './sky.js';
import { Puzzle } from './puzzle.js';
import { Dimmer } from './dim.js';
import { LullabySound } from './sound.js';
import { BreathCue } from './breath.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

let W = 0;
let H = 0;
let sky = null;
let puzzle = null;
const dimmer = new Dimmer();
const sound = new LullabySound();
const breath = new BreathCue();
let phase = 'title';
let sessionStart = performance.now();
let lastTick = sessionStart;
const shot = new URLSearchParams(location.search).get('shot');

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sky = new NightSky(W, H);
  puzzle = new Puzzle(W, H);
}

function say(text) {
  statusEl.textContent = text;
}

function begin() {
  if (phase !== 'title') return;
  sound.ensure();
  phase = 'puzzle';
  say('Turn the moon piece until it settles into its outline. Drag it, or use the arrow keys.');
}

function settlePiece() {
  sound.chime();
  dimmer.setForSettled(puzzle.settledCount, puzzle.pieces.length);
  if (puzzle.done) {
    phase = 'breath';
    breath.start(performance.now() / 1000);
    dimmer.finish();
    say('All three pieces are home. Breathe in… and breathe out…');
  } else {
    say(`One piece home. ${puzzle.pieces.length - puzzle.settledCount} to go — the night grows darker and quieter.`);
  }
}

function restart() {
  puzzle = new Puzzle(W, H);
  breath.startedAt = null;
  breath.done = false;
  dimmer.value = 0;
  dimmer.target = 0;
  phase = 'puzzle';
  say('A new night begins. Turn the moon piece until it settles.');
}

// Screenshot presets: real states of the same session, set before the first frame.
function applyShotPreset() {
  if (!shot) return;
  sound.ensure();
  phase = 'puzzle';
  if (shot === 'mid' || shot === 'late' || shot === 'breath') {
    puzzle.pieces[0].settled = true;
    puzzle.pieces[0].angle = puzzle.pieces[0].targetAngle;
    puzzle.activeIndex = 1;
    dimmer.setForSettled(1, 3);
    dimmer.value = 0.3;
  }
  if (shot === 'late' || shot === 'breath') {
    puzzle.pieces[1].settled = true;
    puzzle.pieces[1].angle = puzzle.pieces[1].targetAngle;
    puzzle.activeIndex = 2;
    dimmer.setForSettled(2, 3);
    dimmer.value = 0.6;
  }
  if (shot === 'breath') {
    puzzle.pieces[2].settled = true;
    puzzle.pieces[2].angle = puzzle.pieces[2].targetAngle;
    phase = 'breath';
    breath.start(performance.now() / 1000 - 9); // mid-way through the second breath
    dimmer.finish();
    dimmer.value = 0.88;
  }
}

function drawTitle(now) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eef1ff';
  ctx.font = '300 54px Georgia, serif';
  ctx.fillText('Lullock', W / 2, H * 0.3);
  ctx.font = '300 19px system-ui, sans-serif';
  ctx.globalAlpha = 0.75;
  ctx.fillText('the bedtime puzzle that dims you to sleep', W / 2, H * 0.3 + 40);
  const pulse = 0.55 + 0.25 * Math.sin(now * 0.9);
  ctx.globalAlpha = pulse;
  ctx.font = '300 17px system-ui, sans-serif';
  ctx.fillText('tap anywhere, or press any key, to begin', W / 2, H * 0.78);
  ctx.globalAlpha = 0.5;
  ctx.font = '300 14px system-ui, sans-serif';
  ctx.fillText('drag the piece to turn it · arrow keys nudge it · M mutes the music', W / 2, H * 0.78 + 30);
  ctx.restore();
}

function drawHud() {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(238, 241, 255, 0.85)';
  ctx.font = '300 15px system-ui, sans-serif';
  ctx.fillText('Lullock', 22, 34);
  // Three small dots for the three pieces — progress, not a score.
  for (let i = 0; i < puzzle.pieces.length; i++) {
    ctx.beginPath();
    ctx.arc(30 + i * 20, 56, 5, 0, Math.PI * 2);
    ctx.fillStyle = puzzle.pieces[i].settled
      ? 'rgba(242, 223, 160, 0.9)'
      : 'rgba(238, 241, 255, 0.3)';
    ctx.fill();
  }
  const hint = phase === 'puzzle'
    ? 'turn the piece until it fits its outline'
    : phase === 'breath'
      ? 'breathe with the circle'
      : '';
  if (hint) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.55;
    ctx.font = '300 15px system-ui, sans-serif';
    ctx.fillText(hint, W / 2, H - 26);
  }
  ctx.restore();
}

function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - lastTick) / 1000);
  lastTick = nowMs;

  if (phase === 'puzzle') {
    puzzle.update(dt);
    if (puzzle.checkDriftSettle()) settlePiece();
  }
  dimmer.update(dt);
  sound.setLevel(dimmer.volume);

  sky.draw(ctx, now, dimmer.value);
  if (phase === 'title') {
    puzzle.drawSlots(ctx, 0);
    puzzle.draw(ctx, 0);
    drawTitle(now);
  } else if (phase === 'puzzle') {
    puzzle.drawSlots(ctx, dimmer.value);
    puzzle.draw(ctx, dimmer.value);
    drawHud();
  } else {
    // breath / done: the pieces rest in place, the night is at its darkest.
    // The breathing cue is drawn once, after the dimming veil below, so the
    // circle and its words stay readable instead of sinking under the dark.
    puzzle.draw(ctx, dimmer.value);
    drawHud();
  }

  // The dimming veil: a deep-blue overlay that grows with the dimmer.
  if (dimmer.darkness > 0.001) {
    ctx.fillStyle = `rgba(6, 8, 22, ${dimmer.darkness.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // The breathing circle and its words stay readable above the veil.
    if (phase === 'breath' || phase === 'done') {
      breath.draw(ctx, W, H, now, dimmer.value);
    }
  }
  if (phase === 'breath' && breath.done) phase = 'done';

  requestAnimationFrame(frame);
}

function pointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

canvas.addEventListener('pointerdown', (e) => {
  sound.ensure();
  if (phase === 'title') {
    begin();
    return;
  }
  if (phase !== 'puzzle') return;
  const p = pointerPos(e);
  if (puzzle.pointerDown(p.x, p.y)) canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (phase !== 'puzzle') return;
  const p = pointerPos(e);
  puzzle.pointerMove(p.x, p.y);
});

canvas.addEventListener('pointerup', (e) => {
  if (phase !== 'puzzle') return;
  if (puzzle.pointerUp()) settlePiece();
});

window.addEventListener('keydown', (e) => {
  sound.ensure();
  if (phase === 'title') {
    begin();
    return;
  }
  if (e.key === 'ArrowLeft') {
    puzzle.nudge(-1);
    if (puzzle.checkDriftSettle()) settlePiece();
  } else if (e.key === 'ArrowRight') {
    puzzle.nudge(1);
    if (puzzle.checkDriftSettle()) settlePiece();
  } else if (e.key === 'm' || e.key === 'M') {
    sound.toggleMute();
  } else if (e.key === 'r' || e.key === 'R') {
    if (phase === 'breath' || phase === 'done') restart();
  }
});

window.addEventListener('resize', resize);

resize();
applyShotPreset();
say('Lullock. Tap anywhere, or press any key, to begin.');
requestAnimationFrame(frame);
