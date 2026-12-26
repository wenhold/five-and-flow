/* Draws an illustrated woman doing an exercise, posed from the angles in exercises.js.
   fig(ex, k) returns SVG markup; k runs 0 (pose A) to 1 (pose B). figInner(ex, k, other, sway) draws one frame;
   other = true shows the second half of an alternating move. */
const { fig, figInner, frame, posed } = (() => {
const LEN = { torso: 50, neck: 19, up: 28, fore: 25, thigh: 45, shin: 43 };
const FLOOR = 186, rad = d => d * Math.PI / 180;
const go = (p, ang, len) => [p[0] + Math.sin(rad(ang)) * len, p[1] - Math.cos(rad(ang)) * len];
const mid = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const lerp = (a, b, k) => a + (b - a) * k, unit = v => Math.max(0, Math.min(1, v)), half = a => ((a % 360) + 540) % 360 - 180;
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

const near = (p, q, tol) => ['a', 'b', 'l', 'm'].every(k => p[k].every((n, i) => Math.abs(((n - q[k][i]) % 360 + 540) % 360 - 180) <= tol));

/* Which way the shoe points: flat while the shin is fairly upright, on the toes in a plank, and pointed when kneeling or lying face down. */
function shoeTurn(r, t, anchor) {
  const raw = half(r[1] - 180), size = Math.abs(raw), prone = anchor === 'b' && half(t) > 55, kneel = Math.abs(half(r[0] - r[1])) > 35 && Math.abs(half(r[0] - 180)) < 75;
  if (raw > 78 && (prone || kneel || raw > 105)) return 168;
  return raw * unit((size - 40) / 25);
}
/* Lowest point of the shoe, measured down from the ankle. */
const shoeDrop = rot => Math.max(...[[-7, 8], [18, 8], [19, 4], [5, -6]].map(([x, y]) => x * Math.sin(rad(rot)) + y * Math.cos(rad(rot))));
const points = j => [...new Set([j.hip, j.sh, j.head, ...j.a, ...j.b, ...j.l.slice(0, 3), ...j.m.slice(0, 3)])];
/* The head follows the body when she lies down or planks, and stays more upright when she leans. */
const nod = t => { const a = half(t), s = Math.abs(a); return s < 30 ? a * .3 : s < 75 ? a * lerp(.3, 1, (s - 30) / 45) : a; };
function joints(p, front) {
  const hip = [0, 0], sh = go(hip, p.t, LEN.torso), side = (o, w, s) => front ? go(o, p.t + 90, w * s) : [...o];
  const arm = (r, s) => { const o = side(go(hip, p.t, front ? LEN.torso - 5 : LEN.torso), 12, s), e = go(o, r[0], LEN.up); return [o, e, go(e, r[1], LEN.fore)]; };
  const leg = (r, s, turn) => { const o = side(hip, 7, s), n = go(o, r[0], LEN.thigh); return [o, n, go(n, r[1], LEN.shin), turn]; };
  const j = { t: p.t, nod: front ? p.t * .6 : nod(p.t), hip, sh, head: go(sh, front ? p.t * .8 : (half(p.t) + nod(p.t)) / 2, 24), a: arm(p.a, 1), b: arm(p.b, -1), l: leg(p.l, 1, p.fl), m: leg(p.m, -1, p.fm) };
  const low = Math.max(hip[1] + 13, sh[1] + 8.5, ...[j.a, j.b].flatMap(v => [v[1][1] + 5, v[2][1] + 4]), ...[j.l, j.m].flatMap(v => [v[1][1] + 7, v[2][1] + shoeDrop(v[3])]));
  const ax = { f: j.l[2], g: j.m[2], h: j.b[2], k: j.l[1], s: sh, b: hip }[p.anchor] || hip, ax0 = ax[0], dy = FLOOR - low - p.lift;
  points(j).forEach(q => { q[0] -= ax0; q[1] += dy; });
  j.head[1] = Math.min(j.head[1], FLOOR - 14);
  return j;
}
/* Hands that carry weight stay on the floor. If the hips rose above their start and end height, drop the body and bend any leg
   that would go through the floor. Then lean the upper body until the hands reach down. */
const lowHand = j => Math.max(j.a[2][1], j.b[2][1]);
function plant(j, hipY) {
  const dy = Math.max(0, hipY - j.hip[1]);
  if (dy) points(j).forEach(q => { q[1] += dy; });
  if (dy) for (const v of [j.l, j.m]) {
    const up = v[2][1] - FLOOR + shoeDrop(v[3]); if (up <= 0) continue;
    v[2][1] -= up;
    const [o, n, f] = v, dx = f[0] - o[0], dz = f[1] - o[1], d = Math.min(Math.hypot(dx, dz), LEN.thigh + LEN.shin - .1), x = (LEN.thigh ** 2 - LEN.shin ** 2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, LEN.thigh ** 2 - x * x));
    const s = dx * (n[1] - o[1]) - dz * (n[0] - o[0]) < 0 ? 1 : -1;
    n[0] = o[0] + dx / d * x + s * dz / d * off; n[1] = Math.min(FLOOR - 7, o[1] + dz / d * x - s * dx / d * off);
  }
  const need = Math.min(FLOOR - 4 - lowHand(j), Math.max(0, FLOOR - 10 - j.sh[1])); if (Math.abs(need) < .5) return j;
  const s = Math.sin(rad(j.t)) < 0 ? -1 : 1, now = Math.acos(Math.cos(rad(j.t))), want = Math.acos(Math.max(-1, Math.min(1, Math.cos(now) - need / LEN.torso)));
  const t = s * Math.min(now + .62, Math.max(now - .62, want)) * 180 / Math.PI, sh = go(j.hip, t, LEN.torso), mx = sh[0] - j.sh[0], my = sh[1] - j.sh[1];
  j.a = j.a.map(q => [q[0] + mx, q[1] + my]); j.b = j.b.map(q => [q[0] + mx, q[1] + my]);
  j.sh = sh; j.t = t; j.nod = nod(t); j.head = go(sh, (half(t) + j.nod) / 2, 24); j.head[1] = Math.min(j.head[1], FLOOR - 14);
  return j;
}
const cache = {};
function frame(ex) {
  if (cache[ex.id]) return cache[ex.id];
  let A = parsePose(ex.a), B = parsePose(ex.b); const front = ex.flags.includes('F'), xs = [], ys = [];
  /* Moves that start level and finish on one side alternate sides, unless they are done one side at a time. */
  const alt = !ex.flags.includes('s') && near(A, other(A, front), 6) && !near(B, other(B, front), 8);
  if (alt && !front) { const av = (u, v) => u.map((n, i) => (n + v[i]) / 2); A = { ...A, a: av(A.a, A.b), b: av(A.a, A.b), l: av(A.l, A.m), m: av(A.l, A.m) }; }
  B = align(A, B);
  const shod = p => { p.fl = front ? 0 : shoeTurn(p.l, p.t, p.anchor); p.fm = front ? 0 : shoeTurn(p.m, p.t, p.anchor); }; shod(A); shod(B);
  const A2 = other(A, front), B2 = other(B, front), ends = [joints(A, front), joints(B, front)];
  const carries = (j, p) => j.sh[1] < FLOOR - 32 && [[j.a, p.a], [j.b, p.b]].some(([v, r]) => v[2][1] > FLOOR - 40 && Math.abs(by(r[1], 180) - 180) < 32);
  const hold = !front && ex.id !== 'pike' && !/[dkCVW]/.test(ex.flags) && ends.every(j => lowHand(j) > FLOOR - 40) && (carries(ends[0], A) || carries(ends[1], B)) && [ends[0].hip[1], ends[1].hip[1]];
  const c = cache[ex.id] = { A, B, A2, B2, front, alt, hold };
  for (const s of alt ? [false, true] : [false]) for (const k of [0, .5, 1]) {
    const j = posed(ex, k, s);
    points(j).forEach(q => { xs.push(q[0]); ys.push(q[1] - 16); }); ys.push(j.head[1] - 18); xs.push(j.head[0] - 6, j.head[0] + 6, j.head[0] + Math.sin(rad(j.nod)) * 22);
  }
  /* The close-up view: half the width needed around the middle, and the highest point reached. */
  const lo = Math.min(...xs), hi = Math.max(...xs), stand = !hold && ends.every(j => j.hip[1] < FLOOR - 45 && lowHand(j) < FLOOR - 22 && Math.max(j.l[1][1], j.m[1][1]) < FLOOR - 9);
  return Object.assign(c, { stand, room: Math.min(130, /[WVCB]/.test(ex.flags) ? 122 : Math.max(88, (hi - lo) / 2 + 22)), top: /[WV]/.test(ex.flags) ? -16 : Math.min(60, ...ys), dx: 120 - (lo + hi) / 2, a0: posed(ex, 0) });
}
/* The skeleton for one moment of an exercise. */
const CURVE = { child: 8, thread: 5, puppy: -5, cobra: -6, cobrapush: -4, superpulse: -4, frogst: 3 };
function posed(ex, k, second = false) {
  const c = frame(ex), p = second && c.alt ? mix(c.A2, c.B2, k) : mix(c.A, c.B, k); p.fl = second && c.alt ? lerp(c.A2.fl, c.B2.fl, k) : lerp(c.A.fl, c.B.fl, k); p.fm = second && c.alt ? lerp(c.A2.fm, c.B2.fm, k) : lerp(c.A.fm, c.B.fm, k);
  /* Holds breathe slightly so she is never frozen. */
  if (ex.flags.includes('h')) p.t += 1.4 * k;
  const j = joints(p, c.front);
  if (c.hold) plant(j, lerp(c.hold[0], c.hold[1], k));
  const wave = k * 2 - 1, a = half(j.t); j.bow = CURVE[ex.id] || (a > -80 && a < -8 ? 5 * unit((80 + a) / 20) : a > 15 && a < 60 ? 1.5 : 0);
  /* Shoulder blade moves: straight arms, and only the shoulders rise and sink. */
  if (ex.id === 'scap' || ex.id === 'scappush') { new Set([j.sh, j.head, j.a[0], j.b[0]]).forEach(q => { q[1] += wave * 5; }); j.t = angle(j.hip, j.sh); }
  /* Cat-cow: the back rounds up with the head down, then dips with the head up. */
  if (ex.id === 'catcow') { j.bow = -wave * 17; j.nod = j.t - wave * -34; if (wave > 0) j.nod = j.t - wave * 34; j.head = go(j.sh, (j.t + j.nod) / 2, 24); }
  return j;
}
const f1 = n => n.toFixed(1);
/* Smooth width along the limb from a list of [position, front, back]. */
function width(st, u, i) {
  let n = 0; while (n < st.length - 2 && u > st[n + 1][0]) n++;
  const p = st[Math.max(0, n - 1)], a = st[n], b = st[n + 1], q = st[Math.min(st.length - 1, n + 2)], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0])));
  const m1 = (b[i] - p[i]) / ((b[0] - p[0]) || 1) * (b[0] - a[0]), m2 = (q[i] - a[i]) / ((q[0] - a[0]) || 1) * (b[0] - a[0]), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[i] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b[i] + (t3 - t2) * m2;
}
/* A two-bone limb with a rounded middle joint. */
const along = (o, n, f, r = .2) => u => {
  if (Math.abs(u - 1) < r) { const t = (u - 1 + r) / (2 * r), a = mid(o, n, 1 - r), b = mid(n, f, r); return mid(mid(a, n, t), mid(n, b, t), t); }
  return u < 1 ? mid(o, n, u) : mid(n, f, u - 1);
};
function outline(line, st, u0, u1, cut0 = 0, cut1 = 0, N = 40) {
  const A = [], B = [], core = [...Array(61)].map((_, i) => line(lerp(u0, u1, i / 60)));
  for (let i = 0; i <= N; i++) {
    const k = i / N, uA = lerp(u0 + cut0, u1 + cut1, k), uB = lerp(u0 - cut0, u1 - cut1, k);
    for (const [u, s, w, out] of [[uA, 1, 1, A], [uB, -1, 2, B]]) {
      const p = line(u), q = line(u + .01), r = line(u - .01), dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1, W = width(st, u, w) * s, pt = [p[0] + dy / d * W, p[1] - dx / d * W];
      /* Inside a sharp bend the offset line would cross itself, so those points are skipped. */
      if (W <= 0 || i === 0 || i === N || core.every(c => Math.hypot(c[0] - pt[0], c[1] - pt[1]) > W * s * .9)) out.push(pt);
    }
  }
  return [A, B.reverse()];
}
/* Rounds the start of an outline, for hips and shoulders. */
function cap(o, depth) {
  const a = o[1][o[1].length - 1], b = o[0][0], c = mid(a, b, .5), n = o[0][1], m = o[1][o[1].length - 2], q = mid(m, n, .5), d = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1, v = [(c[0] - q[0]) / d * depth, (c[1] - q[1]) / d * depth], out = [];
  for (let i = 1; i < 12; i++) { const t = Math.PI * i / 12, x = Math.cos(t), y = Math.sin(t); out.push([c[0] + (a[0] - b[0]) / 2 * x + v[0] * y, c[1] + (a[1] - b[1]) / 2 * x + v[1] * y]); }
  return [o[0], [...o[1], ...out]];
}
const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
const shape = (cls, o) => `<path class="${cls}" d="${poly([...o[0], ...o[1]])}"/>`;
const place = (p, deg, inner, s = '') => `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(deg)})${s}">${inner}</g>`;
const deg = (p, q) => Math.atan2(q[0] - p[0], p[1] - q[1]) * 180 / Math.PI;


const LEG = [[-.24, 9, 11], [-.08, 10.4, 13.4], [.12, 11, 13.8], [.4, 10.6, 10.4], [.75, 8.4, 7.6], [1, 7.3, 6.2], [1.14, 6.2, 7], [1.34, 5.2, 8.6], [1.6, 4.3, 6.6], [1.85, 3.6, 3.9], [2, 3.6, 4]];
const ARM = [[-.12, 4.6, 4.6], [.06, 6.2, 6.2], [.3, 5.4, 5.6], [.7, 4.5, 4.7], [1, 4, 4.2], [1.2, 4.6, 4.5], [1.6, 3.7, 3.6], [2, 2.7, 2.7]];
const BODY = [[-.14, 12.6, 10.6], [.04, 11.2, 10.4], [.36, 7.4, 8], [.55, 7.8, 8.8], [.72, 8.6, 12.2], [.86, 8.4, 10.8], [1, 6.4, 7.2], [1.1, 4, 3.5]];

const SHOE = '<path class="shoe" d="M-6-5C-7.500-1-7.500 3-7 5.500L18 6C19.500 3 17.500.6 13.500-.6 9.500-1.800 6.500-4 4.600-6.500L-5-7.500Z"/><path class="sole" d="M-7.300 4.600C1 5.600 10 5.400 18.500 4.800 19 7 18 8 16.500 8H-5.500C-7.300 8-7.800 6.500-7.300 4.600Z"/><path class="lace" d="M4.200-3.500 6.900-5M6.800-1.800 9.300-3.500M9.800-.5 11.800-2.200"/>';
const HANDS = {
  flat: '<path class="skin edge" d="M-3-6C-4-2-4 2-3 3.500 2 4.300 9 4.300 13.500 3.600 15 3 14.500 1.600 13 1.300 9 .8 6-.5 2.700-6Z"/>',
  fist: '<path class="skin edge" d="M-2.800-1.500C-5 1-5 6.500-2.500 8.800 0 10.300 4 9.800 5.200 7.500 6.200 5 5.600 1.500 3-1.300Z"/><path class="crease" d="M5.300 3.500 1.500 3.800M5.200 6 1.800 6.200"/>',
  open: '<path class="skin edge" d="M-2.700-1C-4 2-3.800 6-3 9-2.500 12-1.500 14.500 0 15 1.500 15 2 13 2.300 10.500L3.200 6.500C4.800 8 6 8 6 6.500 5.500 4 4 1.500 2.700-1Z"/>'
};

const FRONTLEG = LEG.map(([u, a, b]) => [u, (a + b) / 2 * (u < .5 ? .92 : .95), (a + b) / 2 * (u < .5 ? .92 : .95)]);
/* A knee folded right up is drawn as two straight parts, because one outline can't turn that sharply. */
function limb(cls, v, W, u0, u1, start) {
  if (Math.abs(half(angle(v[0], v[1]) - angle(v[1], v[2]))) < 128) { const o = outline(along(v[0], v[1], v[2]), W, u0, u1); return shape(cls, start ? cap(o, start) : o); }
  const l = u => u < 1 ? mid(v[0], v[1], u) : mid(v[1], v[2], u - 1), a = u0 < 1 ? outline(l, W, u0, .97) : null;
  return shape(cls, outline(l, W, Math.max(u0, 1.03), u1)) + (a ? shape(cls, start ? cap(a, start) : a) + `<circle class="${cls}" cx="${f1(v[1][0])}" cy="${f1(v[1][1])}" r="${W === ARM ? 4.3 : 7}"/>` : '');
}
function leg(v, far, front = 0) {
  const x = far ? ' far' : '', W = front ? FRONTLEG : LEG, lift = front ? half(angle(v[1], v[2]) - 180) * .7 : 0;
  const shoe = front ? `<g transform="translate(${f1(v[2][0])} ${f1(v[2][1])}) rotate(${f1(lift)}) scale(${front * .78} 1)">${SHOE}</g>` : place(v[2], v[3], SHOE);
  return `<g class="${x}"${far ? ' transform="translate(3.2 -.8)"' : ''}>` + limb('skin', v, W, 1.3, 2.03) + shoe + limb('tight', v, W, -.12, 1.5, 7) + limb('hem', v, W, 1.46, 1.5) + '</g>';
}
function arm(o, n, f, hand, handDeg, far) {
  const x = far ? ' far' : '';
  const q = outline(along(o, n, f, .26), ARM, 0, 2.04), line = v => `<path class="rim" d="M${v.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}"/>`;
  return `<g class="armg${x}">` + place(f, handDeg, HANDS[hand]) + shape('skin', cap(q, 5.5)) + line(q[0].slice(5)) + line(q[1].slice(0, -5)) + '</g>';
}

/* A hand lies flat when it holds her up, grips a weight or makes a loose fist when the arm is bent, and is open otherwise. */
function armOf(v, far, grip, weight = '') {
  const down = v[2][1] > FLOOR - 8 && Math.abs(half(angle(v[1], v[2]) - 180)) < 62, fold = Math.abs(half(angle(v[0], v[1]) - angle(v[1], v[2]))) > 55;
  const w = down ? [v[2][0], Math.min(v[2][1], FLOOR - 4)] : v[2];
  return `<g${far ? ' transform="translate(3.2 -.8)"' : ''}>${weight}` + arm(v[0], v[1], w, grip ? 'fist' : down ? 'flat' : fold ? 'fist' : 'open', down ? 0 : angle(v[1], v[2]) + 180, far) + '</g>';
}
/* The ponytail hangs from the back of the head. */
const TAIL = '<path class="hair" d="M4-3C-5-8-14-4-15 5-16 13-11 17-13 26-14 30-16 32-18 33-10 33-5 27-4.500 19-4 12-6 8-3 5 0 5 2 2 4-3Z"/><path class="strand" d="M-2-3C-10-1-11 6-9 13-8 18-9 24-12 28M0-1C-6 1-7 7-6.500 12"/>';
const HEAD = '<path class="skin" d="M-9 3C-9 9-6 12-1 13.500L6.500 14.600C9 14.600 10.200 13 10 11L10.500 9.600 11.800 8.800C11.400 8 11.500 7.700 11.900 7.200 12.200 6.300 11.500 5.700 11.500 5L13.900 3.800C14.200 3 13.200 1.800 12.200-.2 11.500-2 11.900-4 11.200-7 9-14-9-14-9 3Z"/>' +
  '<path class="lip" d="M9.800 9.700C10.200 8.500 11 7.400 11.900 7.200 12.200 7.900 11.700 8.500 11.900 9 11.500 10 10.600 10.200 9.800 9.700Z"/><path class="blush" d="M4 6.500a3 2 0 1 0 6 0 3 2 0 1 0-6 0Z"/>' +
  '<path class="lash" d="M6.300 1.200C7.600 2.300 9.200 2.200 10.300 1.400M6.600 1.600 5.500 2.300"/><path class="brow" d="M5.800-2.800C7.500-4.400 9.500-4.300 10.900-3.300"/>' +
  '<path class="hair" d="M11.500-6.500C10-14.500-1-17-8.500-12.500-15-8.500-15 1-10.500 6.500-8.500 9-6.500 9-5.500 7.500-5.500 5-4 3.500-2.500 4 0 2 1.500-1 2.500-3.500 5-4.500 9-4.500 11.500-6.500Z"/><path class="strand" d="M10-7.500C4-9.500-3-7-8.500-6M7-10.500C1-12-5-11-9-8M1-4C-2-3-6-3-9-5"/>' +
  '<path class="skin" d="M-4.600 4C-5 1-1.500.2-.8 2.800-.4 5-2 7.200-3.200 7-4.200 6.500-4.500 5.500-4.600 4Z"/><path class="crease" d="M-3 3.300C-2 2.600-1.600 4-2.500 5"/><path class="hair" d="M1.500-3C.5 2 1.500 6 .3 10-1 7 -1 1 0-3Z"/><path class="tie" d="M-11.500-8.500-8.500-11-6.500-7-9.500-5Z"/>';

const HEADFRONT = '<path class="hair" d="M-13 1C-15-18 15-18 13 1 13 8 11 11 9 12H-9C-11 11-13 8-13 1Z"/><path class="skin" d="M-12 2.500a2 3 0 1 0 3-2ZM12 2.500a2 3 0 1 1-3-2Z"/><path class="skin" d="M-10.300-3C-10.800 7-6.500 14.500 0 14.500 6.500 14.500 10.800 7 10.300-3 6-11-6-11-10.300-3Z"/>' +
  '<path class="hair" d="M-11.300 2C-10.800-4-5-6 2.500-11 4-7 9-5 11.300 2 14-17-14-17-11.300 2Z"/><path class="strand" d="M2.500-11C-3-9-8-7-10-3M2.500-11C5-9 8-8 10-4"/><path class="blush" d="M-9 5.500a2.800 1.800 0 1 0 5.600 0 2.800 1.800 0 1 0-5.600 0ZM3.400 5.500a2.800 1.800 0 1 0 5.600 0 2.800 1.800 0 1 0-5.600 0Z"/>' +
  '<path class="lash" d="M-7.300 1.300Q-5.300 3.200-3 1.500M3 1.500Q5.300 3.200 7.300 1.300M-7.300 1.300-8.200 2M7.300 1.300 8.200 2"/><path class="brow" d="M-7.600-2.300Q-5.300-4-3-2.800M3-2.800Q5.300-4 7.600-2.300"/><path class="crease" d="M-.6 4.500Q.8 6 .2 6.400"/><path class="lip" d="M-3 9.200Q-1 8.300 0 8.900 1 8.300 3 9.200 0 12-3 9.200Z"/>';
const BODYFRONT = '<path class="tight" d="M-13.500-6H13.500C17 0 18 7 17 13L3 14Q0 9-3 14L-17 13C-18 7-17 0-13.500-6Z"/><path class="skin" d="M-4-55-4.500-51C-8-49-14-49-15.500-44L-11-34H11L15.500-44C14-49 8-49 4.500-51L4-55Z"/>' +
  '<path class="topc" d="M-9.500-49.500-6.500-50.500C-6.500-43-4-40 0-40 4-40 6.500-43 6.500-50.500L9.500-49.500C9.500-45 11-41.500 12.800-39 13.500-33 11-28 10-23 9.500-17 12-11 14.500-2 5 1-5 1-14.500-2-12-11-9.500-17-10-23-11-28-13.500-33-12.800-39-11-41.500-9.500-45-9.500-49.500Z"/><path class="shade" d="M-12.800-39C-13.500-33-11-28-10-23-9.500-17-12-11-14.500-2L-10.500-1C-8-10-6-17-7-23-7.500-29-10.500-32-12.800-39Z"/>';
function figInner(ex, k, second = false, sway = 0) {
  const c = frame(ex), f = s => ex.flags.includes(s), j = posed(ex, k, second);
  const lift = Math.max(0, FLOOR - Math.max(j.l[2][1] + shoeDrop(j.l[3]), j.m[2][1] + shoeDrop(j.m[3]))), fx = [j.l[2][0], j.m[2][0]], on = [j.l, j.m].filter(v => v[2][1] + shoeDrop(v[3]) > FLOOR - lift - 6).map(v => v[2][0] + (c.front ? 0 : 4));
  let props = c.stand ? `<ellipse class="shadow" cx="${f1((Math.min(...on) + Math.max(...on)) / 2)}" cy="${FLOOR + 1}" rx="${f1((Math.max(...on) - Math.min(...on)) / 2 + 26 - Math.min(10, lift / 2))}" ry="4.500"/>` : '';
  if (f('W')) { const w = ex.id === 'swings' ? c.a0.b[2][0] - 12 : c.a0.hip[0] - 13; props += `<path class="prop" d="M${f1(w - 8)}-12h8V${FLOOR}h-8z"/>`; }
  if (f('V')) { const w = c.a0.a[2][0] + 7; props += `<path class="prop" d="M${f1(w)}-12h8V${FLOOR}h-8z"/>`; }
  if (f('C')) { const h = c.a0.a[2]; props += `<rect class="prop" x="${f1(h[0] - 9)}" y="${f1(h[1] + 4)}" width="54" height="${f1(FLOOR - h[1] - 4)}" rx="4"/>`; }
  if (f('B')) { const bul = ex.id === 'bulgarian', q = bul || ex.slot === 'bridge' ? c.a0.m[2] : c.a0.l[1]; props += `<rect class="prop" x="${f1(q[0] - (bul ? 42 : 10))}" y="${f1(q[1] + 8)}" width="52" height="${f1(Math.max(4, FLOOR - q[1] - 8))}" rx="4"/>`; }
  const held = v => go(v[2], angle(v[1], v[2]), 4.5);
  const bell = q => `<path class="handle" d="M${f1(q[0] - 6)} ${f1(q[1] + 9)}C${f1(q[0] - 9)} ${f1(q[1] - 4)} ${f1(q[0] + 9)} ${f1(q[1] - 4)} ${f1(q[0] + 6)} ${f1(q[1] + 9)}"/><circle class="gear" cx="${f1(q[0])}" cy="${f1(q[1] + 16)}" r="11"/><circle class="shine" cx="${f1(q[0] - 3.5)}" cy="${f1(q[1] + 12.5)}" r="2.500"/>`;
  const dumb = q => `<path class="gear" d="M${f1(q[0] - 14)} ${f1(q[1] - 6)}h7v4.500h14v-4.500h7v12h-7v-4.500h-14v4.500h-7z"/>`;
  const one = ['armrow', 'armrowpause', 'suitmarch'].includes(ex.id), rest = ex.id === 'kbbridge', d1 = f('d') && !(one && second), d2 = f('d') && !(one && !second), kb = f('k') && !rest;
  const g1 = kb ? bell(held(j.a)) : d1 ? dumb(held(j.a)) : '', g2 = d2 ? dumb(held(j.b)) : '', extra = rest ? bell([j.hip[0] + 6, j.hip[1] - 38]) : '';
  if (c.front) {
    const flip = `<g transform="translate(${f1(j.head[0])} ${f1(j.head[1])}) rotate(${f1(j.nod)}) translate(8 -9) rotate(${f1(-22 - j.nod + sway)}) scale(-1 1)">${TAIL}</g>`, up = v => v[2][1] < j.head[1] + 4 && Math.abs(v[2][0] - j.head[0]) < 26;
    const A1 = armOf(j.a, false, g1, g1), A2 = armOf(j.b, false, g2 || kb, g2), behind = (up(j.a) ? A1 : '') + (up(j.b) ? A2 : '');
    return props + flip + behind + leg(j.m, false, -1) + leg(j.l, false, 1) + place(j.hip, j.t, BODYFRONT) + place(j.head, j.nod, '<path class="skin neck" d="M-4.500 6H4.500L5.500 19C3 22-3 22-5.500 19Z"/>' + HEADFRONT) + (up(j.b) ? '' : A2) + (up(j.a) ? '' : A1);
  }
  const { hip, sh, head } = j, cc = go(mid(hip, sh, .5), j.t - 90, j.bow), nk = mid(sh, head, .45);
  const spine = u => u < 0 || u > 1 ? mid(hip, sh, u) : mid(mid(hip, cc, u), mid(cc, sh, u), u);
  const neck = along(go(sh, j.t, -8), nk, go(head, j.nod + 180, 1), .4), NECK = [[0, 6, 5], [.7, 4.6, 4.2], [1.3, 4.4, 4], [2, 5, 4]];
  /* Lying down, the ponytail rests on the floor. Otherwise it hangs. */
  const root = (h => [head[0] + h[0], head[1] + h[1]])((a => [-10 * Math.cos(a) + 8 * Math.sin(a), -10 * Math.sin(a) - 8 * Math.cos(a)])(rad(j.nod)));
  const lying = unit((-Math.sin(rad(j.nod)) - .5) / .4) * unit((root[1] - FLOOR + 34) / 20), tail = place(root, lerp(half(j.nod) * (half(j.nod) > 0 ? .72 : .12) + sway, 82, lying), TAIL);
  return props + armOf(j.b, true, g2 || kb, g2) + leg(j.m, true) + leg(j.l, false) + shape('skin', outline(spine, BODY.map(([u, a, b]) => [u, a, u > .8 && u < 1.05 ? b + 1.5 : b]), .6, 1.1)) + tail + shape('skin neck', outline(neck, NECK, 0, 1.9)) +
    shape('topc', outline(spine, BODY, -.01, .85, .05, .05)) + `<path class="topc" d="${poly([spine(.8), go(spine(.86), j.t + 90, 5), go(spine(1.04), j.t + 90, 2.5), go(spine(1.05), j.t - 90, 3), go(spine(.86), j.t - 90, 7)])}"/>` +
    shape('shade', outline(spine, BODY.map(([u, a, b]) => [u, a, 3.5 - a]), .09, .84)) + place(head, j.nod, HEAD) + extra + armOf(j.a, false, g1, g1);
}
function fig(ex, k = 1, flip = false, close = false) {
  const c = frame(ex), x = close ? 120 - c.room : 0, w = 240 - 2 * x, y = close ? Math.floor(c.top) : -34, m = close ? x : 2, e = 240 - m;
  return `<svg class="fig" viewBox="${f1(x)} ${y} ${f1(w)} ${198 - y}" aria-hidden="true">${c.stand ? '' : `<path class="matt" d="M${f1(m + 14)} ${FLOOR - 9}H${f1(e - 14)}L${f1(e - 3)} ${FLOOR + 5}H${f1(m + 3)}Z"/><path class="matl" d="M${f1(m + 3)} ${FLOOR + 5}H${f1(e - 3)}V${FLOOR + 8}H${f1(m + 3)}Z"/>`}` +
    `<g class="mv" transform="${flip ? 'translate(240 0) scale(-1 1) ' : ''}translate(${f1(c.dx)} 0)">${figInner(ex, k)}</g></svg>`;
}
return { fig, figInner, frame, posed };
})();
