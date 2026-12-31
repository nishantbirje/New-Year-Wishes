// Fireworks that spell out the wish on a 2D layer above the 3D scene
const cv = document.getElementById('wish-sky');
const g = cv.getContext('2d');
const COLORS = ['#fde047', '#f472b6', '#38bdf8', '#4ade80'];
const SIGN = 'Wishes by Nishant Birje';
let frame = 0;

export function showWish(name) {
  cancelAnimationFrame(frame);
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio, 2);
  cv.width = w * dpr; cv.height = h * dpr;
  const size = Math.min(w / 8.5, h / 12, 80);
  const lines = [['Happy New Year', size], ['2027', size * 1.3], ...(name ? [[`Dear ${name}`, size]] : []), [SIGN, size * 0.72]];

  const off = document.createElement('canvas');
  off.width = w; off.height = h;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.textAlign = 'center'; o.textBaseline = 'middle';
  let y = h / 2 - (lines.length - 1) * size * 0.75;
  lines.forEach(([text, s], i) => {
    o.font = `800 ${s}px sans-serif`;
    o.fillStyle = COLORS[i % COLORS.length];
    o.fillText(text, w / 2, y, w - 24);
    y += size * 1.5;
  });

  const data = o.getImageData(0, 0, w, h).data, dots = [], step = w < 700 ? 3 : 4;
  for (let py = 0; py < h; py += step) for (let px = 0; px < w; px += step) {
    const i = (py * w + px) * 4;
    if (data[i + 3] > 160) dots.push({ x: px, y: py, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, d: Math.random() * 0.5, v: Math.random() });
  }

  const start = performance.now();
  const draw = (now) => {
    const t = (now - start) / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (t > 9) return;
    const fade = t < 7 ? 1 : Math.max(0, 1 - (t - 7) / 2);
    g.globalAlpha = 0.6 * fade;
    g.fillStyle = '#050814'; g.fillRect(0, 0, w, h);
    // solid text fades in under the sparks so it stays readable
    g.globalAlpha = Math.max(0, Math.min(0.75, t - 1.6)) * fade;
    g.drawImage(off, 0, 0);
    for (const p of dots) {
      const k = Math.min(1, Math.max(0, (t - p.d) / 1.4)), e = 1 - (1 - k) ** 3;
      const fall = t > 7 ? (t - 7) ** 2 * 60 * (0.4 + p.v) : 0;
      g.globalAlpha = fade * (0.65 + 0.35 * Math.sin(t * 8 + p.v * 20));
      g.fillStyle = p.c;
      g.fillRect(w / 2 + (p.x - w / 2) * e, h * 0.3 + (p.y - h * 0.3) * e + fall, 2.4, 2.4);
    }
    g.globalAlpha = 1;
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}
