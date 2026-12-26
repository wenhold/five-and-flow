/* Draws an exercise from its two poses. fig(ex, k) returns SVG markup; k runs 0 (pose A) to 1 (pose B). */
const LEN = { torso: 48, up: 27, fore: 26, thigh: 42, shin: 41, foot: 11 };
const FLOOR = 186, rad = d => d * Math.PI / 180;
const go = (p, ang, len) => [p[0] + Math.sin(rad(ang)) * len, p[1] - Math.cos(rad(ang)) * len];
function parsePose(s) {
  const [body, tail] = s.split('@'), [anchor, lift] = tail.split('^');
  const [t, a, b, l, m] = body.split(';'), pair = v => v.split(',').map(Number);
  return { t: +t, a: pair(a), b: pair(b || a), l: pair(l), m: pair(m || l), anchor, lift: +(lift || 0) };
}
const mix = (p, q, k) => {
  const f = (u, v) => u + (v - u) * k, g = (u, v) => u.map((n, i) => f(n, v[i]));
  return { t: f(p.t, q.t), a: g(p.a, q.a), b: g(p.b, q.b), l: g(p.l, q.l), m: g(p.m, q.m), anchor: p.anchor, lift: f(p.lift, q.lift) };
};
function joints(p, front) {
  const hip = [0, 0], sh = go(hip, p.t, LEN.torso), side = (o, w, s) => front ? go(o, p.t + 90, w * s) : o;
  const arm = (r, s) => { const o = side(sh, 9, s), e = go(o, r[0], LEN.up); return [o, e, go(e, r[1], LEN.fore)]; };
  const leg = (r, s) => {
    const o = side(hip, 6, s), n = go(o, r[0], LEN.thigh), f = go(n, r[1], LEN.shin);
    return [o, n, f, go(f, front ? (s > 0 ? 100 : 260) : r[1] - 90, LEN.foot)];
  };
  const j = { hip, sh, head: go(sh, p.t, 18), a: arm(p.a, 1), b: arm(p.b, -1), l: leg(p.l, 1), m: leg(p.m, -1) };
  const pts = [hip, sh, ...j.a, ...j.b, ...j.l, ...j.m], low = Math.max(...pts.map(q => q[1]));
  const ax = { f: j.l[2], g: j.m[2], h: j.b[2], k: j.l[1], s: sh, b: hip }[p.anchor] || hip;
  const move = q => { q[0] -= ax0; q[1] += dy; }, ax0 = ax[0], dy = FLOOR - 6 - low - p.lift;
  new Set([...pts, j.head]).forEach(move);
  j.head[1] = Math.min(j.head[1], FLOOR - 11);
  return j;
}
const cache = {};
function frame(ex) {
  if (cache[ex.id]) return cache[ex.id];
  const A = parsePose(ex.a), B = parsePose(ex.b), front = ex.flags.includes('F'), xs = [];
  for (const k of [0, .5, 1]) {
    const j = joints(mix(A, B, k), front);
    [j.hip, j.sh, j.head, ...j.a, ...j.b, ...j.l, ...j.m].forEach(q => xs.push(q[0]));
  }
  const a0 = joints(A, front), lo = Math.min(...xs), hi = Math.max(...xs);
  return cache[ex.id] = { A, B, front, dx: 120 - (lo + hi) / 2, a0, lo, hi };
}
/* Holds breathe very slightly so the figure is never frozen. */
const f0 = ex => ex.flags.includes('h');
const path = pts => 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
function figInner(ex, k) {
  const c = frame(ex), p = mix(c.A, c.B, k), j = joints(f0(ex) ? { ...p, t: p.t + 1.6 * k } : p, c.front), f = s => ex.flags.includes(s);
  let props = '';
  if (f('W')) { const w = ex.id === 'swings' ? c.a0.b[2][0] - 8 : c.a0.hip[0] - 9; props += `<path class="prop" d="M${w - 8} -10h8V${FLOOR}h-8z"/>`; }
  if (f('V')) { const w = c.a0.a[2][0] + 6; props += `<path class="prop" d="M${w} -10h8V${FLOOR}h-8z"/>`; }
  if (f('C')) { const h = c.a0.a[2]; props += `<rect class="prop" x="${h[0] - 9}" y="${h[1] + 6}" width="54" height="${FLOOR - h[1] - 6}" rx="3"/>`; }
  if (f('B')) { const q = ex.id === 'bulgarian' || ex.slot === 'bridge' ? c.a0.m[2] : c.a0.l[1]; props += `<rect class="prop" x="${q[0] - (ex.id === 'bulgarian' ? 42 : 10)}" y="${q[1] + 8}" width="52" height="${Math.max(4, FLOOR - q[1] - 8)}" rx="3"/>`; }
  const bell = q => `<circle class="gear" cx="${q[0]}" cy="${q[1] + 14}" r="9"/><path class="handle" d="M${q[0] - 5} ${q[1] + 7}v-6h10v6"/>`;
  const dumb = q => `<path class="gear" d="M${q[0] - 9} ${q[1] - 5}h5v3h8v-3h5v10h-5v-3h-8v3h-5z"/>`;
  const near = ex.id === 'kbbridge' ? bell([j.hip[0] + 4, j.hip[1] - 30]) : f('k') ? bell(j.a[2]) : f('d') ? dumb(j.a[2]) : '', far = f('d') && !['armrow', 'armrowpause', 'suitmarch'].includes(ex.id) ? dumb(j.b[2]) : '';
  return `${props}<g><path class="far" d="${path(j.b)}"/>${far}<path class="far" d="${path(j.m)}"/>` +
    `<path class="trunk" d="${path([j.hip, j.sh])}"/><circle class="head" cx="${j.head[0]}" cy="${j.head[1]}" r="10.5"/>` +
    `<path class="near" d="${path(j.l)}"/><path class="near arm" d="${path(j.a)}"/>${near}</g>`;
}
const fig = (ex, k = 1, flip = false) => {
  const dx = frame(ex).dx;
  return `<svg class="fig" viewBox="0 -18 240 212" aria-hidden="true"><rect class="mat" x="14" y="${FLOOR}" width="212" height="6" rx="3"/>` +
    `<g class="mv" transform="${flip ? `translate(240 0) scale(-1 1) ` : ''}translate(${dx.toFixed(1)} 0)">${figInner(ex, k)}</g></svg>`;
};
if (typeof module !== 'undefined') module.exports = { fig, figInner, frame };
