/* node test.js: checks every session the app can build. */
const fs = require('fs'), vm = require('vm'), c = { console }; vm.createContext(c);
vm.runInContext(['exercises.js', 'plan.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') + ';Object.assign(this,{EX,DAYS,ZONE,buildSession,allowed,timing,swapFor})', c);
const { EX, DAYS, ZONE, buildSession, allowed } = c, base = { hide: [], gear: ['d', 'k', 'c'], sore: [], jumps: true, push: 1 };
let n = 0, bad = 0; const fail = m => { if (bad++ < 25) console.log('FAIL', m); };
const profiles = { base, bare: { ...base, gear: [] }, sore: { ...base, sore: ['w', 'n', 'b'], jumps: false }, bareSore: { hide: [], gear: [], sore: ['w', 'n', 'b'], jumps: false, push: 1 }, strong: { ...base, push: 4 }, noSofa: { ...base, gear: ['d', 'k'] } };
let lo = 9e9, hi = -9e9;
for (const [pn, p] of Object.entries(profiles)) for (let w = 1; w <= 20; w++) for (let d = 0; d < 6; d++) for (const len of [10, 15, 20]) for (const ef of ['easy', 'normal', 'intense']) {
  const s = buildSession(w, d, len, ef, p), id = [pn, w, d, len, ef].join('/'); n++;
  const diff = s.total - len * 60; lo = Math.min(lo, diff); hi = Math.max(hi, diff);
  if (diff > 16 || diff < -75) fail(`${id} off by ${diff}s`);
  if (s.steps.some(x => !(x.secs > 0) || !x.kind)) fail(id + ' bad step');
  if (s.steps[s.steps.length - 1].kind !== 'work') fail(id + ' ends in rest');
  const ids = s.items.map(i => i.ex.id); if (new Set(ids).size !== ids.length) fail(id + ' duplicate');
  if (s.items.some(i => !allowed(i.ex, p))) fail(id + ' not allowed');
  if (ef === 'easy' && s.items.some(i => i.ex.has('j'))) fail(id + ' jump on easy');
}
console.log(`${n} sessions, ${bad} failures, length off by ${lo} to ${hi} s`);
const need = new Set(); for (const e of Object.values(EX)) if (e.clip && !fs.existsSync(`${__dirname}/anim/${e.clip}.webp`)) fail('no clip for ' + e.id);
{ const s = { main: [0, 0], all: [0, 0] }; for (let w = 1; w <= 12; w++) for (let d = 0; d < 6; d++) for (const ef of ['easy', 'normal', 'intense']) for (const len of [10, 15, 20]) for (const x of buildSession(w, d, len, ef, base).steps) if (x.kind === 'work') { s.all[1] += x.secs; if (!x.ex.her && !['stretch', 'rest'].includes(x.ex.slot)) fail('not shown by the woman: ' + x.ex.id); if (x.ex.her) s.all[0] += x.secs; if (x.round) { s.main[1] += x.secs; if (x.ex.her) s.main[0] += x.secs; } } console.log('time shown by the woman: main sets', Math.round(100 * s.main[0] / s.main[1]) + '%, everything', Math.round(100 * s.all[0] / s.all[1]) + '%'); }
 for (const e of Object.values(EX)) for (let i = 1; i <= e.n; i++) { need.add(`${e.pic}-${i}.webp`); if (!fs.existsSync(`${__dirname}/img/${e.pic}-${i}.webp`)) fail('no picture for ' + e.id); }
for (const f of fs.readdirSync(__dirname + '/img')) if (!need.has(f)) fail('unused picture ' + f);
console.log(Object.keys(EX).length, 'moves,', need.size, 'pictures');
for (const len of [10, 15, 20]) { console.log('len', len);
  let prev = null, rep = []; for (let w = 1; w <= 12; w++) { const z = {}, ids = new Set(); for (let d = 0; d < 5; d++) { const s = buildSession(w, d, len, 'normal', base); s.steps.forEach((x, i) => { if (x.kind === 'work' && x.round && x.side !== 'Right') z[ZONE[x.ex.slot]] = (z[ZONE[x.ex.slot]] || 0) + 1; }); s.items.forEach(i => ids.add(i.ex.id)); }
    if (prev) rep.push(Math.round(100 * [...ids].filter(i => prev.has(i)).length / ids.size)); prev = ids; if ([1, 6, 12].includes(w)) console.log(' week', w, JSON.stringify(z), ids.size, 'moves'); }
  console.log(' % repeated from week before:', rep.join(' ')); }
if (process.argv[2]) for (const w of [1, 2, 5, 9, 12]) for (let d = 0; d < 6; d++) { const s = buildSession(w, d, 15, 'normal', base); console.log(w, DAYS[d].name, s.total, JSON.stringify(s.t), s.parts.map(p => p.name + 'x' + p.rounds + ': ' + p.items.map(i => i.ex.name + ' ' + i.secs).join(', ')).join(' | ')); }
process.exitCode = bad ? 1 : 0;
