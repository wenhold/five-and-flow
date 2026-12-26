/* Draws an illustrated woman doing an exercise, posed from the angles in exercises.js.
   fig(ex, k) returns SVG markup; k runs 0 (pose A) to 1 (pose B). figInner(ex, k, other, sway) draws one frame;
   other = true shows the second half of an alternating move. */
const LEN = { torso: 48, up: 27, fore: 25, thigh: 42, shin: 41, foot: 11 };
const FLOOR = 186, rad = d => d * Math.PI / 180;
const go = (p, ang, len) => [p[0] + Math.sin(rad(ang)) * len, p[1] - Math.cos(rad(ang)) * len];
const part = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const angle = (p, q) => Math.atan2(q[0] - p[0], p[1] - q[1]) * 180 / Math.PI;
function parsePose(s) {
  const [body, tail] = s.split('@'), [anchor, lift] = tail.split('^');
  const [t, a, b, l, m] = body.split(';'), pair = v => v.split(',').map(Number);
  return { t: +t, a: pair(a), b: pair(b || a), l: pair(l), m: pair(m || l), anchor, lift: +(lift || 0) };
}
const mix = (p, q, k) => {
  const f = (u, v) => u + (v - u) * k, g = (u, v) => u.map((n, i) => f(n, v[i]));
  return { t: f(p.t, q.t), a: g(p.a, q.a), b: g(p.b, q.b), l: g(p.l, q.l), m: g(p.m, q.m), anchor: p.anchor, lift: f(p.lift, q.lift) };
};
/* The same pose with left and right exchanged: near and far limbs in side view, a mirror image in front view. */
function other(p, front) {
  const u = v => front ? v.map(n => 360 - n) : v;
  return { ...p, t: front ? -p.t : p.t, a: u(p.b), b: u(p.a), l: u(p.m), m: u(p.l), anchor: { f: 'g', g: 'f' }[p.anchor] || p.anchor };
}
/* Turn every joint the short way round, and bend elbows and knees by the smallest change, so no limb swings through the floor. */
const by = (d, to) => d - 360 * Math.round((d - to) / 360);
function align(p, q) {
  const two = (u, v) => { const d = v[0] - u[0], e = Math.abs(d) > 180 ? by(d, 0) : d; return [u[0] + e, u[1] + by(v[1] - u[1], e)]; };
  return { ...q, t: p.t + by(q.t - p.t, 0), a: two(p.a, q.a), b: two(p.b, q.b), l: two(p.l, q.l), m: two(p.m, q.m) };
}
/* Hands that carry weight stay on the floor. If the hips rose above their start and end height, drop the body and bend any leg
   that would go through the floor. Then lean the upper body until the hands reach down. */
const lowHand = j => Math.max(j.a[2][1], j.b[2][1]);
function plant(j, hipY) {
  const dy = Math.max(0, hipY - j.hip[1]);
  if (dy) new Set([j.hip, j.sh, j.head, ...j.a, ...j.b, ...j.l, ...j.m]).forEach(q => { q[1] += dy; });
  if (dy) for (const v of [j.l, j.m]) {
    const up = v[2][1] - FLOOR + 6; if (up <= 0) continue;
    v[2][1] -= up; v[3][1] = Math.min(v[3][1] - up, FLOOR - 4);
    const [o, n, f] = v, dx = f[0] - o[0], dz = f[1] - o[1], d = Math.min(Math.hypot(dx, dz), LEN.thigh + LEN.shin - .1), at = (LEN.thigh ** 2 - LEN.shin ** 2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, LEN.thigh ** 2 - at * at));
    const side = dx * (n[1] - o[1]) - dz * (n[0] - o[0]) < 0 ? 1 : -1;
    n[0] = o[0] + dx / d * at + side * dz / d * off; n[1] = Math.min(FLOOR - 7, o[1] + dz / d * at - side * dx / d * off);
  }
  const need = Math.min(FLOOR - 4 - lowHand(j), Math.max(0, FLOOR - 10 - j.sh[1])); if (Math.abs(need) < .5) return j;
  const s = Math.sin(rad(j.t)) < 0 ? -1 : 1, now = Math.acos(Math.cos(rad(j.t))), want = Math.acos(Math.max(-1, Math.min(1, Math.cos(now) - need / LEN.torso)));
  const t = s * Math.min(now + .42, Math.max(now - .42, want)) * 180 / Math.PI, sh = go(j.hip, t, LEN.torso), mx = sh[0] - j.sh[0], my = sh[1] - j.sh[1];
  j.a = j.a.map(q => [q[0] + mx, q[1] + my]); j.b = j.b.map(q => [q[0] + mx, q[1] + my]);
  j.sh = sh; j.t = t; j.head = go(sh, t, 21); j.head[1] = Math.min(j.head[1], FLOOR - 11);
  return j;
}
const near = (p, q, tol) => ['a', 'b', 'l', 'm'].every(k => p[k].every((n, i) => Math.abs(((n - q[k][i]) % 360 + 540) % 360 - 180) <= tol));
function joints(p, front) {
  const hip = [0, 0], sh = go(hip, p.t, LEN.torso), side = (o, w, s) => front ? go(o, p.t + 90, w * s) : [...o];
  const arm = (r, s) => { const o = side(sh, 11, s), e = go(o, r[0], LEN.up); return [o, e, go(e, r[1], LEN.fore)]; };
  const leg = (r, s) => {
    const o = side(hip, 6.5, s), n = go(o, r[0], LEN.thigh), f = go(n, r[1], LEN.shin);
    return [o, n, f, go(f, front ? (s > 0 ? 97 : 263) : r[1] - 90, LEN.foot)];
  };
  const j = { t: p.t, hip, sh, head: go(sh, p.t, 21), a: arm(p.a, 1), b: arm(p.b, -1), l: leg(p.l, 1), m: leg(p.m, -1) };
  const low = Math.max(hip[1] + 11, sh[1] + 8, ...[j.a, j.b].flatMap(v => [v[1][1] + 5, v[2][1] + 4]), ...[j.l, j.m].flatMap(v => [v[1][1] + 7, v[2][1] + 5, v[3][1] + 4]));
  const ax = { f: j.l[2], g: j.m[2], h: j.b[2], k: j.l[1], s: sh, b: hip }[p.anchor] || hip, ax0 = ax[0], dy = FLOOR - low - p.lift;
  new Set([hip, sh, j.head, ...j.a, ...j.b, ...j.l, ...j.m]).forEach(q => { q[0] -= ax0; q[1] += dy; });
  j.head[1] = Math.min(j.head[1], FLOOR - 11);
  return j;
}
const cache = {};
function frame(ex) {
  if (cache[ex.id]) return cache[ex.id];
  let A = parsePose(ex.a); let B = parsePose(ex.b); const front = ex.flags.includes('F'), xs = [], ys = [];
  /* Moves that start level and finish on one side alternate sides, unless they are done one side at a time. */
  const alt = !ex.flags.includes('s') && near(A, other(A, front), 6) && !near(B, other(B, front), 8);
  if (alt && !front) { const av = (u, v) => u.map((n, i) => (n + v[i]) / 2); A = { ...A, a: av(A.a, A.b), b: av(A.a, A.b), l: av(A.l, A.m), m: av(A.l, A.m) }; }
  B = align(A, B);
  const ends = [joints(A, front), joints(B, front)];
  const carries = (j, p) => j.sh[1] < FLOOR - 32 && [[j.a, p.a], [j.b, p.b]].some(([v, r]) => v[2][1] > FLOOR - 26 && Math.abs(by(r[1], 180) - 180) < 32);
  const hold = !front && !/[dkCVW]/.test(ex.flags) && ends.every(j => lowHand(j) > FLOOR - 26) && (carries(ends[0], A) || carries(ends[1], B)) && [ends[0].hip[1], ends[1].hip[1]];
  for (const [p, q] of alt ? [[A, B], [other(A, front), other(B, front)]] : [[A, B]]) for (const k of [0, .5, 1]) {
    const j = joints(mix(p, q, k), front); if (hold) plant(j, hold[0] + (hold[1] - hold[0]) * k);
    [j.hip, j.sh, j.head, ...j.a, ...j.b, ...j.l, ...j.m].forEach(q => { xs.push(q[0]); ys.push(q[1] - 14); }); ys.push(j.head[1] - 24); xs.push(j.head[0] + Math.sin(rad(angle(j.sh, j.head))) * 20);
  }
  /* The close-up view: half the width needed around the middle, and the highest point reached. */
  const lo = Math.min(...xs), hi = Math.max(...xs), room = /[WVCB]/.test(ex.flags) ? 114 : Math.max(84, (hi - lo) / 2 + 22), top = /[WV]/.test(ex.flags) ? -14 : Math.min(60, ...ys);
  return cache[ex.id] = { A, B, front, alt, hold, room, top, A2: other(A, front), B2: other(B, front), dx: 120 - (lo + hi) / 2, a0: joints(A, front) };
}
const n1 = n => n.toFixed(1);
/* A limb: the outline around two circles of different size, so it tapers like an arm or leg. */
function limb(p, q, r1, r2, cls) {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || .01, a = Math.atan2(q[1] - p[1], q[0] - p[0]), w = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
  const c = (o, r, g) => n1(o[0] + r * Math.cos(g)) + ' ' + n1(o[1] + r * Math.sin(g));
  return `<path class="${cls}" d="M${c(p, r1, a + w)}A${r1} ${r1} 0 1 1 ${c(p, r1, a - w)}L${c(q, r2, a - w)}A${r2} ${r2} 0 0 1 ${c(q, r2, a + w)}Z"/>`;
}
const turn = (p, deg, inner) => `<g transform="translate(${n1(p[0])} ${n1(p[1])}) rotate(${n1(deg)})">${inner}</g>`;
const drawArm = (v, skin) => limb(v[0], v[1], 5.6, 4.5, skin) + limb(v[1], v[2], 4.7, 3.2, skin) + limb(v[2], part(v[1], v[2], 1.14), 3.9, 3, skin);
function drawLeg(v, far, front, s) {
  const skin = far ? 'skin2' : 'skin', cloth = far ? 'top2' : 'top1', calf = part(v[1], v[2], .32), deg = angle(v[2], v[3]) - 90;
  const shoe = `<path class="${far ? 'shoe2' : 'shoe'}" d="M-5-5C-6.500-1-6 3-5 3.500H14C15.500 1 12-.8 9-1.800 6-3 5-5 4-6Z"/><path class="sole" d="M-6 2.800H15.500C16 5-5.500 5.600-6 2.800Z"/>`;
  return limb(v[1], calf, 6.9, 7.1, skin) + limb(calf, v[2], 7.1, 3.900, skin) + limb(v[0], v[1], 11, 7, skin) + limb(v[0], part(v[0], v[1], .5), 11.8, 9.7, cloth) +
    (front ? `<g transform="translate(${n1(v[2][0])} ${n1(v[2][1])}) rotate(${s * 7}) scale(${s * .8} 1)">${shoe}</g>` : turn(v[2], deg, shoe));
}
/* Torso and head are drawn upright, facing right (or facing you), then turned into place. */
const TORSO_SIDE = '<path class="skin" d="M9 4C10-8 6.500-14 6.800-21 7-27 9-31 9-36 9-43 6-49 2-52L-4-51C-9-47-8.500-38-7.500-31-6.500-24-7-19-9.500-13-13-6-13 4-9 9Z"/>' +
  '<path class="top1" d="M7.600-27C11.500-29 12.800-34 10.500-38.500 8-42.500 6.800-46 5.300-50.500L1.800-51.500C2-46 .5-43-3-42-5-43-5.500-47-5-51L-7.600-49C-9.200-43-8.500-34-7.700-27.500-3-26 3-26 7.600-27Z"/>' +
  '<path class="top1" d="M9.500 5C10.500-3 8.800-8 7.800-12-2-14-8-13.500-9.800-13-14-6-13.500 5-9 10Z"/><path class="trim" d="M7.500-15C2-17-5-16.700-9-15.700L-10.500-11.800C-5-13 2-13 8.500-11Z"/><path class="trim" d="M7.400-28.500C3-27.200-3-27.200-7.900-28.800L-7.500-26C-3-24.800 3-24.800 7.400-25.900Z"/>';
const TORSO_FRONT = '<path class="skin" d="M-12-49C-5-52 5-52 12-49 14.500-42 11.500-35 9.500-28 8.500-23 9.500-18 12.500-12 15-5 14 4 12 7H-12C-14 4-15-5-12.500-12-9.500-18-8.500-23-9.500-28-11.500-35-14.500-42-12-49Z"/>' +
  '<path class="top1" d="M-9.500-50.500-6-51C-5-44-3-42 0-42 3-42 5-44 6-51L9.500-50.500C10-46 11.500-43 12.300-41 11.800-35 10.500-31 9.600-27.500 4-25.500-4-25.500-9.600-27.500-10.500-31-11.800-35-12.300-41-11.500-43-10-46-9.500-50.500Z"/>' +
  '<path class="top1" d="M-12-12.500H12C15.500-5 15 4 13 8H-13C-15 4-15.500-5-12-12.500Z"/><path class="trim" d="M-11-16C-4-14.500 4-14.500 11-16L13-11.500C4-10-4-10-13-11.500Z"/><path class="trim" d="M-9.700-28C-4-26-4-26 0-26 4-26 4-26 9.700-28L9.200-25.200C4-23.500-4-23.500-9.200-25.200Z"/>';
const tail = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${n1(r)}) scale(${s} 1)"><path class="hair" d="M1-3C-8-9-17-4-15.500 6-15 11-18 14-20 15-10 16-6 9-5 4-4 1-1 3 1 3Z"/><path class="trim" d="M-2-3.800 1.500-3 1.500 3-2 3Z"/></g>`;
const HEAD_SIDE = '<path class="skin" d="M-6-9C0-13.500 8-10.500 8.500-4L11 1.500C10.900 2.800 9.300 3 9 3.500 9.300 7 8 10 4.500 10.500 0 11-4 9-7 5Z"/><path class="hair" d="M8.600-5.500C8-14-6-16-10.300-8-13-1-9 6-4.500 7.500-4.500 4-3.500 1.500-1.500-.5 1-3.500 5-4 8.600-5.500Z"/><path class="skin" d="M-3 1.500A2.200 2.600 0 1 1 1 3 2.200 2.600 0 0 1-3 1.500Z"/><path class="line" d="M5-.8Q6.200-1.700 7.300-.8M6 6.300Q7.200 6.900 8.300 6.100M4.700-3.300Q6.300-4.200 7.700-3.500"/>';
const HEAD_FRONT = '<path class="hair" d="M-10.500-1C-11-15 11-15 10.500-1 10.500 5 8 7 7 7H-7C-8 7-10.500 5-10.500-1Z"/><path class="skin" d="M-8.300-3C-8.500 7-4 11 0 11 4 11 8.500 7 8.300-3 5-9-5-9-8.300-3Z"/><path class="hair" d="M-9-1C-8-5-3-6 1-9 3-6 7-5 9-1 11-14-11-14-9-1Z"/><path class="line" d="M-5 .6Q-3.600-.6-2.200.6M2.200.6Q3.600-.6 5 .6M-2.500 5.800Q0 8 2.500 5.800"/>';
function figInner(ex, k, second = false, sway = 0) {
  const c = frame(ex), f = s => ex.flags.includes(s), p = second && c.alt ? mix(c.A2, c.B2, k) : mix(c.A, c.B, k);
  /* Holds breathe slightly so the figure is never frozen. */
  if (f('h')) p.t += 1.4 * k;
  const j = joints(p, c.front);
  if (c.hold) plant(j, c.hold[0] + (c.hold[1] - c.hold[0]) * k);
  const wave = k * 2 - 1; let bend = '';
  /* Shoulder blade moves: straight arms, and only the shoulders rise and sink. */
  if (ex.id === 'scap' || ex.id === 'scappush') { new Set([j.sh, j.head, j.a[0], j.b[0]]).forEach(q => { q[1] += wave * 5; }); j.t = angle(j.hip, j.sh); }
  /* Cat-cow: the back rounds up with the head down, then dips with the head up. */
  if (ex.id === 'catcow') {
    const up = -wave * 15, c1 = part(j.hip, j.sh, .5); j.head = go(j.sh, j.t + (up > 0 ? up * 3 : up * 1.6), 21);
    const y = up > 0 ? -7 : 7; bend = `<path class="skin" d="M${n1(j.hip[0])} ${n1(j.hip[1] + y)}Q${n1(c1[0])} ${n1(c1[1] + y - up * 1.5)} ${n1(j.sh[0])} ${n1(j.sh[1] + y)}Z"/>`;
  }
  let props = '';
  if (f('W')) { const w = ex.id === 'swings' ? c.a0.b[2][0] - 8 : c.a0.hip[0] - 14; props += `<path class="prop" d="M${w - 8}-10h8V${FLOOR}h-8z"/>`; }
  if (f('V')) { const w = c.a0.a[2][0] + 6; props += `<path class="prop" d="M${w}-10h8V${FLOOR}h-8z"/>`; }
  if (f('C')) { const h = c.a0.a[2]; props += `<rect class="prop" x="${h[0] - 9}" y="${h[1] + 5}" width="54" height="${FLOOR - h[1] - 5}" rx="4"/>`; }
  if (f('B')) { const q = ex.id === 'bulgarian' || ex.slot === 'bridge' ? c.a0.m[2] : c.a0.l[1]; props += `<rect class="prop" x="${q[0] - (ex.id === 'bulgarian' ? 42 : 10)}" y="${q[1] + 7}" width="52" height="${Math.max(4, FLOOR - q[1] - 7)}" rx="4"/>`; }
  const bell = q => `<path class="handle" d="M${n1(q[0] - 6)} ${n1(q[1] + 9)}C${n1(q[0] - 8)} ${n1(q[1] - 3)} ${n1(q[0] + 8)} ${n1(q[1] - 3)} ${n1(q[0] + 6)} ${n1(q[1] + 9)}"/><circle class="gear" cx="${n1(q[0])}" cy="${n1(q[1] + 15)}" r="10"/><circle class="shine" cx="${n1(q[0] - 3)}" cy="${n1(q[1] + 12)}" r="2.500"/>`;
  const dumb = q => `<path class="gear" d="M${n1(q[0] - 11)} ${n1(q[1] - 5)}h6v3.500h10v-3.500h6v10h-6v-3.500h-10v3.500h-6z"/>`;
  const one = ['armrow', 'armrowpause', 'suitmarch'].includes(ex.id);
  const g1 = ex.id === 'kbbridge' ? bell([j.hip[0] + 4, j.hip[1] - 36]) : f('k') ? bell(j.a[2]) : f('d') && !(one && second) ? dumb(j.a[2]) : '', g2 = f('d') && !(one && !second) ? dumb(j.b[2]) : '';
  const ht = angle(j.sh, j.head), drop = Math.sin(rad(ht)) * -38 + sway;
  /* Lying on her back with her head down, the ponytail lies along the floor instead of hanging. */
  const unit = v => Math.max(0, Math.min(1, v)), flat = unit((-Math.sin(rad(ht)) - .5) / .4) * unit((j.head[1] - FLOOR + 44) / 22);
  const head = limb(part(j.sh, j.head, .05), part(j.sh, j.head, .65), 4.6, 4, 'skin2') + turn(j.head, ht, (c.front ? tail(6, -10, -20 - drop, -1) + HEAD_FRONT : tail(-9 + 4 * flat, -6 - 4 * flat, drop + (125 - drop) * flat) + HEAD_SIDE));
  const torso = turn(j.hip, j.t, c.front ? TORSO_FRONT : TORSO_SIDE);
  if (c.front) return props + drawLeg(j.m, false, true, -1) + drawLeg(j.l, false, true, 1) + torso + head + drawArm(j.b, 'skin') + g2 + drawArm(j.a, 'skin') + g1;
  return props + drawArm(j.b, 'skin2') + g2 + drawLeg(j.m, true) + bend + torso + drawLeg(j.l, false) + head + drawArm(j.a, 'skin') + g1;
}
function fig(ex, k = 1, flip = false, close = false) {
  const c = frame(ex), x = close ? 120 - c.room : 0, w = 240 - 2 * x, y = close ? Math.floor(c.top) : -24;
  return `<svg class="fig" viewBox="${n1(x)} ${y} ${n1(w)} ${196 - y}" aria-hidden="true"><rect class="mat" x="${n1(x + 6)}" y="${FLOOR}" width="${n1(w - 12)}" height="6" rx="3"/>` +
    `<g class="mv" transform="${flip ? 'translate(240 0) scale(-1 1) ' : ''}translate(${n1(c.dx)} 0)">${figInner(ex, k)}</g></svg>`;
}
