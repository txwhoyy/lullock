// sky.js — the night itself: a deep indigo gradient, slow-twinkling stars, two
// drifting clouds and a low moon-glow. Everything moves slowly or not at all.

function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class NightSky {
  constructor(w, h) {
    const rnd = mulberry(20261129);
    this.stars = [];
    for (let i = 0; i < 130; i++) {
      this.stars.push({
        x: rnd() * w,
        y: rnd() * h * 0.85,
        r: 0.6 + rnd() * 1.5,
        phase: rnd() * Math.PI * 2,
        speed: 0.25 + rnd() * 0.5,
      });
    }
    this.clouds = [
      { x: w * 0.18, y: h * 0.22, s: w * 0.16, drift: 2.2 },
      { x: w * 0.72, y: h * 0.68, s: w * 0.2, drift: 1.6 },
      { x: w * 0.5, y: h * 0.12, s: w * 0.12, drift: 2.8 },
    ];
    this.w = w;
    this.h = h;
  }

  draw(ctx, time, dim) {
    const { w, h } = this;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1a2145');
    g.addColorStop(0.55, '#232c52');
    g.addColorStop(1, '#2e3358');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Stars: gentle twinkle, dimmer as the night deepens.
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.sin(time * s.speed + s.phase);
      ctx.globalAlpha = (0.25 + 0.6 * tw) * (1 - dim * 0.45);
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // A soft glow where the moon piece will rest.
    const glow = ctx.createRadialGradient(w / 2, h * 0.46, 10, w / 2, h * 0.46, h * 0.42);
    glow.addColorStop(0, `rgba(242, 223, 160, ${0.14 - dim * 0.06})`);
    glow.addColorStop(1, 'rgba(242, 223, 160, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Clouds drift across, slow as sleep.
    ctx.fillStyle = `rgba(180, 190, 230, ${0.1 - dim * 0.03})`;
    for (const c of this.clouds) {
      const cx = ((c.x + time * c.drift) % (w + c.s * 2)) - c.s;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, c.s, c.s * 0.32, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + c.s * 0.5, c.y + c.s * 0.08, c.s * 0.7, c.s * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
