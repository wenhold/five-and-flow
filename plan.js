/* Turns week + day + length + effort into a timed session. Nothing here touches the page. */
const DAYS = [
  { name: 'Legs and glutes', zones: 'Legs, glutes, core', warm: 'l', slots: ['squat*', 'hinge*', 'sidehip', 'lunge', 'bridge', 'plank', 'squat', 'cardio', 'sidehip', 'flex', 'bridge'] },
  { name: 'Chest and arms', zones: 'Chest, shoulders, arms', warm: 'u', slots: ['push', 'bi', 'shoulder', 'tri', 'chest', 'bi', 'push', 'shoulder', 'plank', 'tri', 'chest'] },
  { name: 'Core and cardio', zones: 'Core, heart rate', warm: 'a', slots: ['plank', 'cardio', 'flex', 'oblique', 'cardio', 'prone', 'plank', 'cardio', 'flex', 'oblique', 'cardio'] },
  { name: 'Back and glutes', zones: 'Back, glutes, arms', warm: 'u', slots: ['pull*', 'bridge', 'prone', 'sidehip', 'pull', 'hinge', 'bi', 'prone', 'bridge', 'oblique', 'pull'] },
  { name: 'Full body', zones: 'Everything', warm: 'a', slots: ['lunge', 'push', 'pull', 'flex', 'bridge', 'shoulder', 'cardio', 'tri', 'squat', 'pull', 'oblique'] },
  { name: 'Stretch', zones: 'Hips, back, chest, hamstrings', warm: '', slots: [] }
];
const ZONE = { squat: 'Legs', lunge: 'Legs', hinge: 'Glutes', bridge: 'Glutes', sidehip: 'Glutes', push: 'Chest', chest: 'Chest', shoulder: 'Arms', tri: 'Arms', bi: 'Arms',
  pull: 'Back', prone: 'Back', plank: 'Core', flex: 'Core', oblique: 'Core', cardio: 'Cardio', warm: 'Warm-up', stretch: 'Stretch', rest: 'Stretch' };
const PHASES = ['Foundation', 'Build', 'Strong'];
/* [work, rest, hold] in seconds at normal effort. Rest eases at weeks 5 and 9, when harder moves arrive. */
const LADDER = [[30, 25, 20], [30, 20, 25], [35, 20, 30], [40, 20, 35], [35, 20, 30], [40, 20, 35], [40, 15, 40], [45, 15, 45], [40, 20, 40], [40, 15, 45], [45, 15, 50], [50, 15, 60]];
/* The same main lift stays for four weeks so that progress can be felt; everything else rotates. */
const ANCHOR = { squat: ['tempo', 'goblet', 'gobletpause'], hinge: ['dbrdl', 'rdlpause', 'rdlslow'], pull: ['dbrow', 'armrow', 'armrowpause'] };
const ANCHORS = new Set(Object.values(ANCHOR).flat());
const EFFORT = {
  easy: { shift: -1, work: .85, rest: 1.4, hold: .75, brk: 40 },
  normal: { shift: 0, work: 1, rest: 1, hold: 1, brk: 30 },
  intense: { shift: 1, work: 1.15, rest: .75, hold: 1.2, brk: 25 }
};
const FRAME = { 10: { target: 600, warm: 3, cool: 2 }, 15: { target: 900, warm: 4, cool: 4 }, 20: { target: 1200, warm: 5, cool: 5 } };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n)), r5 = n => Math.round(n / 5) * 5;
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const effWeek = w => w <= 12 ? w : 9 + (w - 9) % 4;
const phaseOf = w => Math.floor((effWeek(w) - 1) / 4);

function timing(week, effort) {
  const [w, r, h] = LADDER[effWeek(week) - 1], e = EFFORT[effort];
  return { work: clamp(r5(w * e.work), 20, 60), rest: clamp(r5(r * e.rest), 10, 45), hold: clamp(r5(h * e.hold), 10, 75), brk: e.brk };
}
function allowed(ex, p) {
  const no = f => ex.has(f);
  return !(p.hide.includes(ex.id) || (no('d') && !p.gear.includes('d')) || (no('k') && !p.gear.includes('k')) || (no('c') && !p.gear.includes('c')) ||
    (no('j') && !p.jumps) || (no('w') && p.sore.includes('w')) || (no('n') && p.sore.includes('n')) || (no('b') && p.sore.includes('b')));
}
const pushLevel = (week, shift, p) => clamp(p.push + Math.floor((Math.min(week, 12) - 1) / 3) + shift, 1, 5);
/* Moves shown by the woman come first. The others are used only where none of hers suits the settings. */
const women = l => l.some(e => e.her) ? l.filter(e => e.her) : l;
function pool(slot, week, effort, p) {
  const shift = EFFORT[effort].shift; let list = Object.values(EX).filter(e => e.slot === slot && allowed(e, p) && !(effort === 'easy' && e.has('j')));
  list = women(list); const free = list.filter(e => !ANCHORS.has(e.id)); if (free.length) list = free;
  let L = slot === 'push' ? pushLevel(week, shift, p) : clamp(phaseOf(week) + 1 + shift, 1, 3), out = [];
  if (slot === 'push') { while (L > 0 && !(out = list.filter(e => e.level === L)).length) L--; }
  else { out = list.filter(e => e.level === L); for (let k = L - 1; k > 0 && out.length < 6; k--) out = out.concat(list.filter(e => e.level === k)); if (L === 1 && week > 2 && effort !== 'easy') out = out.concat(list.filter(e => e.level === 2)); }
  if (!out.length) out = list;
  return out.sort((a, b) => hash(a.id) - hash(b.id));
}
/* One exercise per slot. Position in the rotation moves on every time a slot is used, so nothing returns until its pool is used up. */
function pickDay(week, day, effort, p, swaps = {}) {
  const used = new Set(), perWeek = {}, before = {};
  DAYS.forEach((d, i) => d.slots.forEach(s => { if (!s.endsWith('*')) { perWeek[s] = (perWeek[s] || 0) + 1; if (i < day) before[s] = (before[s] || 0) + 1; } }));
  return DAYS[day].slots.map((raw, i) => {
    const slot = raw.replace('*', ''), key = `${week}-${day}-${i}`, sw = EX[swaps[key]];
    let ex;
    if (sw && sw.slot === slot && allowed(sw, p) && !used.has(sw.id)) ex = sw;
    else {
      if (raw.endsWith('*')) { const a = EX[ANCHOR[slot][clamp(phaseOf(week) + EFFORT[effort].shift, 0, 2)]]; if (allowed(a, p)) ex = a; }
      if (!ex) {
        const n = before[slot] = (before[slot] || 0) + 1, from = pool(slot, week, effort, p);
        for (let k = 0; k < from.length && !ex; k++) { const c = from[((week - 1) * (perWeek[slot] || 1) + n - 1 + k) % from.length]; if (!used.has(c.id)) ex = c; }
      }
    }
    /* Nothing left that suits the settings: borrow a gentle move from another area. */
    for (const alt of ['prone', 'plank', 'bridge', 'flex', 'oblique', 'sidehip', 'cardio', 'squat', 'hinge']) { if (ex) break; ex = pool(alt, week, effort, p).find(c => !used.has(c.id)); }
    if (ex) used.add(ex.id);
    return ex && { ex, key, slot: ex.slot };
  }).filter(Boolean);
}
function swapFor(item, session, p) {
  const inUse = new Set(session.items.map(i => i.ex.id)), max = item.slot === 'push' ? item.ex.level : Math.max(item.ex.level, 1);
  const c = women(Object.values(EX).filter(e => e.slot === item.slot && allowed(e, p) && e.level <= max)).sort((a, b) => hash(a.id) - hash(b.id));
  const at = c.findIndex(e => e.id === item.ex.id);
  for (let k = 1; k <= c.length; k++) { const e = c[(at + k) % c.length]; if (!inUse.has(e.id)) return e.id; }
  return null;
}
const SWITCH = 5;
/* Harder holds, one-sided moves and jumps get shorter turns than the week's headline number. */
const secsFor = (ex, t) => {
  if (ex.has('h')) return Math.max(10, r5(t.hold * [1, .8, .6][ex.level - 1] * (ex.has('s') && ex.level < 3 ? .8 : 1)));
  return Math.max(20, r5(t.work * (ex.has('s') ? .8 : 1) * (ex.has('j') ? .7 : 1)));
};
const cost = (ex, t) => secsFor(ex, t) * (ex.has('s') ? 2 : 1) + (ex.has('s') ? SWITCH : 0);
function mobility(kind, zone, week, day, n, secs, p) {
  const ok = women(Object.values(EX).filter(e => e.slot === kind && allowed(e, p) && (zone === 'a' || e.has(zone) || (kind === 'warm' && e.has('a')))));
  ok.sort((a, b) => hash(a.id + kind) - hash(b.id + kind));
  const out = []; let left = n, at = (week * 5 + day * 3) % ok.length;
  for (let k = 0; k < ok.length && left > 0; k++) { const e = ok[(at + k) % ok.length], c = e.has('s') ? 2 : 1; if (c <= left) { out.push({ ex: e, secs }); left -= c; } }
  return out;
}
function buildSession(week, day, len, effort, p, swaps = {}) {
  const f = FRAME[len], t = timing(week, effort), steps = [];
  const add = (s) => steps.push(s);
  const play = (ex, secs, part, extra = {}) => {
    if (ex.has('s')) { add({ kind: 'work', ex, secs, side: 'Left', part, ...extra }); if (part.startsWith('Block') || part === 'Finisher') add({ kind: 'rest', secs: SWITCH, sw: true, ex, side: 'Right', part, ...extra }); add({ kind: 'work', ex, secs, side: 'Right', part, ...extra }); }
    else add({ kind: 'work', ex, secs, side: '', part, ...extra });
  };
  const total = () => steps.reduce((a, s) => a + s.secs, 0);
  if (day === 5) {
    const hold = clamp({ easy: 25, normal: 30, intense: 40 }[effort] + phaseOf(week) * 5, 25, 50), all = Object.values(EX).filter(e => e.slot === 'stretch' && allowed(e, p));
    const by = z => all.filter(e => e.has(z)).sort((a, b) => hash(a.id) - hash(b.id)), lo = by('l'), up = by('u').filter(e => !e.has('l')), items = [];
    let left = f.target - 60, i = 0, a = (week * 5) % lo.length, b = (week * 4) % up.length;
    while (left >= hold && i < 60) {
      const e = i % 2 ? up[(b + (i >> 1)) % up.length] : lo[(a + (i >> 1)) % lo.length], c = hold * (e.has('s') ? 2 : 1);
      if (c <= left && !items.some(x => x.ex.id === e.id)) { items.push({ ex: e, secs: hold, slot: 'stretch' }); left -= c; }
      i++;
    }
    items.push({ ex: EX.corpse, secs: 60, slot: 'rest' });
    items.forEach(x => play(x.ex, x.secs, 'Stretch'));
    return { week, day, len, effort, t: { hold }, items, parts: [{ name: 'Stretch flow', rounds: 1, items }], steps, total: total() };
  }
  const zone = DAYS[day].warm, warm = mobility('warm', zone, week, day, f.warm, 30, p), cool = mobility('stretch', zone, week, day, f.cool, 30, p);
  const sum = l => l.reduce((a, x) => a + x.secs * (x.ex.has('s') ? 2 : 1), 0), main = f.target - sum(warm) - sum(cool);
  const picks = pickDay(week, day, effort, p, swaps), blk = l => l.reduce((a, x) => a + cost(x.ex, t) + t.rest, 0);
  let best = null;
  for (const ra of [1, 2, 3]) for (const rb of len === 10 ? [0] : [1, 2, 3]) for (let ka = 2; ka <= 5; ka++) for (const kb of rb ? [2, 3, 4, 5] : [0]) {
    if (ka + kb > picks.length || (rb && Math.abs(ka - kb) > 1)) continue;
    const A = picks.slice(0, ka), B = picks.slice(ka, ka + kb), fin = [];
    let used = blk(A) * ra + blk(B) * rb + (rb ? t.brk - t.rest : 0) - t.rest;
    if (used - main > 15) continue;
    for (const c of picks.slice(ka + kb)) { const k = t.rest + cost(c.ex, t); if (fin.length < 3 && used + k - main <= 15) { fin.push(c); used += k; } }
    const score = Math.abs(used - main) + (ra + rb > (rb ? 4 : 2) ? 25 : 0) + (ra === 1 ? 45 : 0) + (rb === 1 ? 45 : 0) + (ka < 3 ? 15 : 0) + fin.length * 8;
    if (!best || score < best.score) best = { A, B, ra, rb, fin, score };
  }
  const turn = l => l.length ? l.slice((week - 1) % l.length).concat(l.slice(0, (week - 1) % l.length)) : l;
  const A = turn(best.A), B = turn(best.B), dress = l => l.map(x => ({ ...x, secs: secsFor(x.ex, t) }));
  const blocks = [{ name: 'Block 1', rounds: best.ra, items: dress(A) }]; if (B.length) blocks.push({ name: 'Block 2', rounds: best.rb, items: dress(B) });
  if (best.fin.length) blocks.push({ name: 'Finisher', rounds: 1, items: dress(best.fin) });
  warm.forEach(x => play(x.ex, x.secs, 'Warm-up'));
  blocks.forEach((b, bi) => {
    if (bi) { steps.pop(); add({ kind: 'rest', secs: b.name === 'Finisher' ? t.rest : t.brk, part: b.name }); }
    for (let r = 1; r <= b.rounds; r++) b.items.forEach(x => { play(x.ex, x.secs, b.name, { round: r, rounds: b.rounds }); add({ kind: 'rest', secs: t.rest, part: b.name }); });
  });
  steps.pop();
  cool.forEach(x => play(x.ex, x.secs, 'Cool-down'));
  const items = blocks.flatMap(b => b.items);
  return { week, day, len, effort, t, items, parts: [{ name: 'Warm-up', rounds: 1, items: warm }, ...blocks, { name: 'Cool-down', rounds: 1, items: cool }], steps, total: total() };
}
