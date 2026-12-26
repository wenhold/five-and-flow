'use strict';
{
const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet'), player = $('#player');
const KEY = 'five-and-flow', WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const mmss = s => Math.floor(s / 60) + ':' + String(Math.max(0, s % 60)).padStart(2, '0');
const niceDate = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' }); };

/* ---------- Saved data: settings, workout log and check-ins, each safe to merge between devices ---------- */
const fresh = () => ({ set: { ts: 0, ready: false, week: 1, push: 1, gear: ['d', 'k', 'c'], sore: [], jumps: true, len: 15, effort: 'normal', days: [0, 1, 2, 3, 4, 5], sound: true, voice: true, hide: [], swaps: {} }, log: {}, checks: {} });
const num = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) && v !== null && v !== '' ? clamp(n, a, b) : d; };
const only = (v, ok) => Array.isArray(v) ? [...new Set(v.filter(x => ok.includes(x)))] : [];
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d);
function clean(raw) {
  const out = fresh(), s = raw && raw.set || {}, o = out.set;
  o.ts = num(s.ts, 0, 9e15, 0); o.ready = s.ready === true; o.week = Math.round(num(s.week, 1, 99, 1)); o.push = [1, 2, 4].includes(s.push) ? s.push : 1;
  if (s.ready) { o.gear = only(s.gear, ['d', 'k', 'c']); o.sore = only(s.sore, ['w', 'n', 'b']); }
  o.jumps = s.jumps !== false; o.len = [10, 15, 20].includes(s.len) ? s.len : 15; o.effort = EFFORT[s.effort] ? s.effort : 'normal'; o.sound = s.sound !== false; o.voice = s.voice !== false;
  const d = only(s.days, [0, 1, 2, 3, 4, 5, 6]).sort(); if (d.length === 6) o.days = d;
  o.hide = only(s.hide, Object.keys(EX));
  for (const [k, v] of Object.entries(s.swaps || {})) if (/^\d+-\d-\d+$/.test(k) && EX[v]) o.swaps[k] = v;
  for (const [k, v] of Object.entries(raw && raw.log || {})) if (/^[a-z0-9]{4,24}$/.test(k) && v && isDay(v.date)) out.log[k] = { ts: num(v.ts, 0, 9e15, 0), date: v.date, week: Math.round(num(v.week, 1, 99, 1)), day: Math.round(num(v.day, 0, 5, 0)), len: [10, 15, 20].includes(v.len) ? v.len : 15, effort: EFFORT[v.effort] ? v.effort : 'normal', mins: Math.round(num(v.mins, 0, 60, 0)), feel: ['easy', 'right', 'hard'].includes(v.feel) ? v.feel : '', del: v.del === true };
  for (const [k, v] of Object.entries(raw && raw.checks || {})) if (isDay(k) && v) out.checks[k] = { ts: num(v.ts, 0, 9e15, 0), push: num(v.push, 0, 300, null), plank: num(v.plank, 0, 1800, null), waist: num(v.waist, 40, 200, null), del: v.del === true };
  return out;
}
function merge(a, b) {
  const pick = (x, y) => { const o = { ...x }; for (const k in y) if (!o[k] || y[k].ts > o[k].ts) o[k] = y[k]; return o; };
  return { set: b.set.ts > a.set.ts ? b.set : a.set, log: pick(a.log, b.log), checks: pick(a.checks, b.checks) };
}
let S = fresh(), store = null, cloud = false, busy = false, dirty = false;
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const saveLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
function save(settings) { if (settings) S.set.ts = Date.now(); saveLocal(); push(); }
async function push() {
  if (!store || !cloud) return; dirty = true; if (busy) return; busy = true;
  while (dirty) { dirty = false; try { await store.set(JSON.parse(JSON.stringify(S))); } catch (e) { cloud = false; } }
  busy = false;
}
(async () => {
  try {
    if (!self.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    store = db.doc('data/users/' + id + '/app');
    store.onSnapshot(snap => {
      if (snap.metadata && snap.metadata.fromCache) return;
      const first = !cloud, wasNew = !S.set.ready; cloud = true;
      if (snap.exists) { const m = merge(S, clean(snap.data())), a = JSON.stringify(m), changed = a !== JSON.stringify(S); S = m; saveLocal(); if (wasNew && S.set.ready) { UI.len = S.set.len; UI.day = nextDay(); if (sheet.open) sheet.close(); draw(); } else if (changed && player.hidden && !sheet.open && !$('#setup') && !(document.activeElement && document.activeElement.closest('#check'))) draw(); }
      if (first && (!snap.exists || JSON.stringify(clean(snap.data())) !== JSON.stringify(S)) && (S.set.ready || Object.keys(S.log).length)) push();
    }, () => { cloud = false; });
  } catch (e) {}
})();

/* ---------- Progress maths ---------- */
const logs = () => Object.entries(S.log).filter(([, l]) => !l.del).map(([id, l]) => ({ id, ...l })).sort((a, b) => a.ts - b.ts);
const isDone = (w, d) => logs().some(l => l.week === w && l.day === d);
/* Two "too easy" ratings in a row add 5 seconds of work and remove 5 of rest. One "too hard" does the reverse. */
function adjust() { let a = 0, run = 0; for (const l of logs()) { if (l.day === 5) continue; if (l.feel === 'hard') { a--; run = 0; } else if (l.feel === 'easy' && l.effort !== 'easy') { if (++run === 2) { a++; run = 0; } } else if (l.feel) run = 0; a = clamp(a, -2, 2); } return a; }
const session = (w, d, len = UI.len, ef = UI.effort) => buildSession(w, d, len, ef, S.set, adjust(), S.set.swaps);
const nextDay = () => { for (let d = 0; d < 6; d++) if (!isDone(S.set.week, d)) return d; return 5; };

/* ---------- Page state ---------- */
const UI = { tab: 'today', day: 0, len: S.set.len, effort: S.set.effort, q: '', zone: 'All' };
let T = null;
const TICK = '<svg viewBox="0 0 20 20" role="img" aria-label="Done"><path d="M3 11l5 5L17 5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const row = (x, sub, extra = '') => `<div class="ex"><button class="open" data-a="info" data-id="${x.id}"><span class="pic">${fig(x, 1)}</span><span class="txt"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span></button>${extra}</div>`;
const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, l]) => `<button data-a="${name}" data-v="${v}" aria-pressed="${v == cur}">${l}</button>`).join('')}</div>`;
const EFF = [['easy', 'Easy'], ['normal', 'Normal'], ['intense', 'Intense']];
const EFFTXT = { easy: 'Gentler moves, shorter work and longer rests. Good for a long day.', normal: 'Finish each turn feeling you could do 2 or 3 more good reps.', intense: 'Harder moves and shorter rests. Stop when your form slips.' };

function draw() {
  $('#tabs').hidden = !S.set.ready;
  $('#tabs').innerHTML = [['today', 'Today'], ['library', 'Moves'], ['progress', 'Progress'], ['guide', 'Guide']].map(([k, l]) => `<button data-a="tab" data-v="${k}" ${UI.tab === k ? 'aria-current="page"' : ''}>${l}</button>`).join('');
  view.innerHTML = !S.set.ready || UI.tab === 'setup' ? setupView() : { today: todayView, library: libraryView, progress: progressView, guide: guideView }[UI.tab]();
}

function setupView() {
  const s = S.set, g = (name, type, opts, cur) => `<div class="chips">${opts.map(([v, l]) => `<label><input type="${type}" name="${name}" id="${name}-${v}" value="${v}" ${[].concat(cur).map(String).includes(String(v)) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  return `<section class="hero"><div class="row"><div class="stack"><h1>${s.ready ? 'Your settings' : 'Five workouts, one stretch'}</h1><p class="lite">${s.ready ? 'Changes apply to every session from now on.' : 'Answer these first and the 12 weeks will be built around you. You can change them at any time.'}</p></div>${s.ready ? '' : fig(EX.ohlunge, 1)}</div></section>
  <form id="setup" class="band">
  <fieldset><legend>Do any of these apply to you?</legend>${g('health', 'checkbox', [['preg', 'Pregnant, or gave birth in the last 6 months'], ['heart', 'Heart condition, chest pain or fainting'], ['inj', 'Recent injury or surgery']], [])}
  <p id="healthnote" class="note" hidden>Please check with a doctor or physiotherapist before you start. This program isn't designed for these situations. Your answer here isn't saved.</p></fieldset>
  <fieldset><legend>Does anything get sore when you exercise?</legend>${g('sore', 'checkbox', [['w', 'Wrists'], ['n', 'Knees'], ['b', 'Lower back']], s.sore)}<p>Moves that load these areas will be left out. See a professional about pain that doesn't go away.</p></fieldset>
  <fieldset><legend>What push-ups can you do today?</legend>${g('push', 'radio', [['1', 'I struggle with them'], ['2', '8 or more from my knees'], ['4', 'A few full ones']], s.push)}</fieldset>
  <fieldset><legend>What can you use?</legend>${g('gear', 'checkbox', [['d', 'Two 3 kg dumbbells'], ['k', '16 kg kettlebell'], ['c', 'Sofa, counter or sturdy chair']], s.gear)}</fieldset>
  <fieldset><legend>Are you happy to jump?</legend>${g('jumps', 'radio', [['yes', 'Yes'], ['no', 'No, keep it quiet and low impact']], s.jumps ? 'yes' : 'no')}</fieldset>
  <fieldset><legend>How long is a usual workout?</legend>${g('len', 'radio', [['10', '10 min'], ['15', '15 min'], ['20', '20 min']], s.len)}<p>You can change this before every session.</p></fieldset>
  <fieldset><legend>Which 6 days suit you?</legend>${g('days', 'checkbox', WD.map((d, i) => [i, d]), s.days)}<p id="daynote">Five workouts, then a stretch on the last day.</p></fieldset>
  <fieldset><legend>What should you hear?</legend>${g('hear', 'checkbox', [['sound', 'Beeps'], ['voice', 'Exercise names read aloud']], [s.sound && 'sound', s.voice && 'voice'])}</fieldset>
  <fieldset class="stack"><button class="go">${s.ready ? 'Save settings' : 'Build my program'}</button>${s.ready ? '<button type="button" class="btn" data-a="tab" data-v="today">Cancel</button>' : '<button type="button" class="btn" data-a="restore">I have a backup code</button>'}</fieldset></form>`;
}

function todayView() {
  const w = S.set.week, d = UI.day, s = session(w, d), D = DAYS[d], star = s.items[0].ex, left = 5 - [0, 1, 2, 3, 4].filter(i => isDone(w, i)).length, wd = S.set.days;
  const t = s.t, plan = d === 5 ? `Hold each stretch for ${t.hold} seconds` : `${t.work} seconds work, ${t.rest} seconds rest, ${t.hold} second holds`;
  return `<section class="hero"><div class="wk"><span>Week ${w}${w <= 12 ? ' of 12' : ''}, ${PHASES[phaseOf(w)]}</span><button data-a="week">Change week</button></div>
  <div class="days">${DAYS.map((x, i) => `<button data-a="day" data-v="${i}" aria-pressed="${i === d}" aria-label="${WD[wd[i]]}, ${x.name}${isDone(w, i) ? ', done' : ''}"><b>${isDone(w, i) ? TICK : WD[wd[i]]}</b>${['Legs', 'Arms', 'Core', 'Back', 'Full', 'Flow'][i]}</button>`).join('')}</div>
  <div class="row">${fig(star, 1)}<div class="stack"><h1>${D.name}</h1><p class="lite">${D.zones}. ${plan}.</p>
  ${seg('len', [[10, '10 min'], [15, '15 min'], [20, '20 min']], UI.len)}${seg('effort', EFF, UI.effort)}<p class="lite">${d === 5 ? { easy: 'Shorter holds.', normal: 'Ease into each stretch until you feel a gentle pull.', intense: 'Longer holds. It should never hurt.' }[UI.effort] : EFFTXT[UI.effort]}</p>
  <button class="go" data-a="start">${isDone(w, d) ? 'Do it again' : 'Start'}, ${Math.round(s.total / 60)} min</button></div></div></section>
  <section class="band">${left === 0 ? `<div class="note stack"><b>All five workouts done this week.</b><span>${isDone(w, 5) ? 'The stretch is done too.' : 'The stretch session is still open if you want it.'}</span><button class="btn main" data-a="goweek" data-v="${w + 1}">Move on to week ${w + 1}</button></div>` : ''}
  ${s.parts.map(p => `<div class="part"><h2>${p.name}</h2><span>${p.rounds > 1 ? p.rounds + ' rounds' : ''}</span></div><div class="list">${p.items.map(i => row(i.ex, `${i.secs} s${i.ex.has('s') ? ' each side' : ''}${ZONE[i.ex.slot] === 'Stretch' || p.name === 'Warm-up' ? '' : ' · ' + ZONE[i.ex.slot]}`, i.key ? `<button class="icon" data-a="swap" data-id="${i.ex.id}" aria-label="Swap ${esc(i.ex.name)}">Swap</button>` : '')).join('')}</div>`).join('')}</section>`;
}

function libraryView() {
  const zones = ['All', 'Legs', 'Glutes', 'Chest', 'Arms', 'Back', 'Core', 'Cardio', 'Warm-up', 'Stretch', 'Hidden'];
  return `<section class="band"><h1>${Object.keys(EX).length} moves</h1><p style="margin-bottom:12px">Tap one to see how it's done, or to hide it from your sessions.</p>
  <input type="search" id="find" placeholder="Search moves" aria-label="Search moves" value="${esc(UI.q)}"><div class="chips" style="margin:12px auto">${zones.map(z => `<label><input type="radio" name="zone" id="zone-${z}" value="${z}" ${z === UI.zone ? 'checked' : ''}><span>${z}</span></label>`).join('')}</div><div class="list" id="found">${found()}</div></section>`;
}
const found = () => {
  const q = UI.q.trim().toLowerCase(), l = Object.values(EX).filter(e => (UI.zone === 'All' || (UI.zone === 'Hidden' ? S.set.hide.includes(e.id) : ZONE[e.slot] === UI.zone)) && e.name.toLowerCase().includes(q));
  return l.length ? l.map(e => row(e, ZONE[e.slot] + (['warm', 'stretch', 'rest', 'push'].includes(e.slot) ? '' : `, level ${e.level}`) + (e.slot === 'push' ? `, step ${e.level} of 5` : ''))).join('') : '<p>No moves match. Try a shorter word or another area.</p>';
};

function progressView() {
  const L = logs(), w = S.set.week, mins = L.reduce((a, l) => a + l.mins, 0), ch = Object.entries(S.checks).filter(([, c]) => !c.del).sort((a, b) => a[0] < b[0] ? 1 : -1), top = Math.max(12, w), from = top > 12 ? top - 11 : 1;
  const step = pushLevel(w, 0, S.set), names = ['Counter', 'Knees', 'Sofa', 'Slow lowering', 'Full push-ups'];
  return `<section class="hero"><h1>${L.length ? `${L.length} session${L.length > 1 ? 's' : ''} done` : 'Your first session is waiting'}</h1><div class="big"><div><b>${mins}</b><span>minutes moved</span></div><div><b>${[0, 1, 2, 3, 4, 5].filter(d => isDone(w, d)).length}/6</b><span>done in week ${w}</span></div><div><b>${step}/5</b><span>push-up step: ${names[step - 1].toLowerCase()}</span></div></div></section>
  <section class="band"><h2>Weeks</h2><div class="grid">${Array.from({ length: 12 }, (_, i) => from + i).map(k => `<div class="${k === w ? 'now' : ''}"><span>Week ${k}</span>${DAYS.map((D, d) => `<i class="${isDone(k, d) ? (d === 5 ? 'st' : 'on') : ''}" role="img" aria-label="${D.name}${isDone(k, d) ? ' done' : ' not done'}"></i>`).join('')}</div>`).join('')}</div>
  <h2>Check-in</h2><p>Do this in weeks 1, 4, 8 and 12, on a fresh day. Test push-ups the same way each time. Measure your waist at belly-button height.</p>
  <form id="check"><div class="fields"><label>Push-ups in a row<input type="number" id="c-push" min="0" max="300" inputmode="numeric"></label><label>Elbow plank (s)<input type="number" id="c-plank" min="0" max="1800" inputmode="numeric"></label><label>Waist (cm)<input type="number" id="c-waist" min="40" max="200" step="0.1" inputmode="decimal"></label></div><button class="btn main">Save check-in</button></form>
  ${ch.map(([d, c]) => `<div class="log"><span>${niceDate(d)}<small>${[c.push != null && `${c.push} push-ups`, c.plank != null && `${c.plank} s plank`, c.waist != null && `${c.waist} cm waist`].filter(Boolean).join(', ')}</small></span><button class="icon" data-a="delcheck" data-v="${d}">Delete</button></div>`).join('')}
  <h2>Sessions</h2>${L.length ? L.slice().reverse().slice(0, 40).map(l => `<div class="log"><span>${DAYS[l.day].name}<small>${niceDate(l.date)}, ${l.mins} min, ${l.effort}${l.feel ? `, felt ${{ easy: 'too easy', right: 'just right', hard: 'too hard' }[l.feel]}` : ''}</small></span><button class="icon" data-a="dellog" data-v="${l.id}">Delete</button></div>`).join('') : '<p>Finished sessions show up here.</p>'}
  <h2>Settings and backup</h2><p>${cloud ? 'Your progress is saved to your Claude account.' : 'Your progress is saved in this browser only. Copy a backup code now and then.'}</p><div class="btns" style="margin-top:12px"><button class="btn" data-a="tab" data-v="setup">Change settings</button><button class="btn" data-a="backup">Copy backup code</button><button class="btn" data-a="restore">Restore from code</button></div></section>`;
}

function guideView() {
  const link = (u, t) => `<a href="${u}">${t}</a>`;
  return `<section class="hero"><h1>How the 12 weeks work</h1><p class="lite" style="margin-top:10px">Each week asks a little more. Work gets longer, rest gets shorter, and harder moves arrive in weeks 5 and 9.</p></section><section class="band prose">
  <h2>Work and rest at normal effort</h2>${LADDER.map(([a, b, h], i) => `<div class="bar"><span>Week ${i + 1}</span><div><i style="width:${a / 65 * 100}%"></i></div><span>${a} s / ${b} s</span></div>`).join('')}
  <p style="margin-top:12px">Elbow plank holds grow from ${LADDER[0][2]} seconds in week 1 to ${LADDER[11][2]} in week 12. Work drops slightly in weeks 5 and 9 because the moves get harder. After week 12 the program carries on with the last four weeks' timings and new combinations.</p>
  <h2>What changes and what stays</h2><p>The main squat, deadlift and row stay the same for four weeks, so you can feel yourself getting stronger. Everything else rotates, and so does the order. Push-ups follow their own five steps: counter, knees, sofa, slow lowering, full.</p>
  <h2>It adapts to you</h2><p>After each workout, say how it felt. Two "too easy" ratings in a row add 5 seconds of work and take 5 from rest. One "too hard" does the opposite. Weeks only move on when you say so. If you did fewer than three workouts, repeat the week.</p>
  <h2>How hard to work</h2><p>Aim to finish a turn with 2 or 3 good reps left. The dumbbells are light, so slow the lowering part and use the full time. When curls and presses feel easy even when slow, move up to 4 or 5 kg.</p>
  <h2>When to stop</h2><p>Muscle burn is fine. Stop for sharp pain, chest pain, dizziness or unusual breathlessness, and get medical help if it doesn't settle.</p>
  <h2>What the research says</h2><ul><li>Train each big muscle group at least twice a week. Around 10 sets a week builds more muscle, but less still works. Loads from 30% of your maximum upwards build similar muscle when sets are hard. ${link('https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823', 'American College of Sports Medicine, 2026')}</li>
  <li>Resting a muscle for more than 60 seconds may help it grow slightly more. That's why body areas alternate: one rests while another works. ${link('https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full', 'Rest interval review, 2024')}</li>
  <li>Planned variety helps, but constant random change can slow progress. The evidence is small: eight studies, all in young men. ${link('https://pubmed.ncbi.nlm.nih.gov/35438660/', 'Exercise variation review, 2022')}</li>
  <li>Varied workouts were more motivating in a small study of 19 trained men. ${link('https://pmc.ncbi.nlm.nih.gov/articles/PMC6934277', 'Baz-Valle, 2019')}</li>
  <li>A push-up at a raised surface or on your knees lifts about 41 to 55% of your body weight, against 64% for a full one. ${link('https://breakingmuscle.com/fitness/kinetic-analysis-of-the-push-up-which-version-is-hardest', 'Push-up force study, summary')}</li>
  <li>Training one area doesn't burn fat from that area. Core work builds the muscle. Fat loss comes from food, sleep and total activity. ${link('https://doi.org/10.5114/HM.2022.110373', 'Review of 13 studies, 2022')}</li>
  <li>About 10 minutes of stretching a muscle per week gave the best flexibility gains. A short weekly flow gives less than that per muscle, so the cool-downs count too. ${link('https://www.sciencealert.com/improving-flexibility-is-surprisingly-easy-study-says-heres-how', 'Summary of a 189-study review')}</li></ul></section>`;
}

/* ---------- Exercise details ---------- */
let anim = 0;
function animate(host, ex, flip) {
  cancelAnimationFrame(anim); const g = host.querySelector('.mv'); if (!g || ex.has('h') || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const t0 = performance.now(), span = ['stretch', 'rest'].includes(ex.slot) ? 7000 : ex.slot === 'cardio' ? 1300 : 3200;
  const f = now => { if (!g.isConnected) return; g.innerHTML = figInner(ex, (1 - Math.cos((now - t0) / span * 2 * Math.PI)) / 2); anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f);
}
function info(id) {
  const e = EX[id], hid = S.set.hide.includes(id);
  sheet.innerHTML = `<div class="stack">${fig(e, 1)}<h2>${esc(e.name)}</h2><ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${e.easier ? `<p class="note"><b>Easier:</b> ${esc(e.easier)}</p>` : ''}
  <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.name + ' exercise how to')}" target="_blank" rel="noopener">Find a video of this move on YouTube</a><div class="btns"><button class="btn main" data-a="close">Close</button>${e.slot === 'rest' ? '' : `<button class="btn" data-a="hide" data-id="${id}">${hid ? 'Use this move again' : 'Hide from my sessions'}</button>`}</div></div>`;
  if (!sheet.open) sheet.showModal(); animate(sheet, e);
}
function toast(m) { document.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3200); }

/* ---------- Player ---------- */
let audio = null, lock = null;
const beep = (f = 880, d = .12) => { if (!S.set.sound || !audio) return; try { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch (e) {} };
const say = t => { if (!S.set.voice || !self.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; speechSynthesis.speak(u); } catch (e) {} };
const wake = async on => { try { if (on) lock = await navigator.wakeLock.request('screen'); else if (lock) { lock.release(); lock = null; } } catch (e) {} };
function start() {
  const s = session(S.set.week, UI.day);
  T = { s, steps: [{ kind: 'ready', secs: 10, part: 'Get ready' }, ...s.steps], i: 0, left: 10, run: true, at: performance.now(), worked: 0, whole: s.total + 10 };
  try { audio = audio || new (self.AudioContext || self.webkitAudioContext)(); audio.resume(); } catch (e) {}
  player.hidden = false; document.body.style.overflow = 'hidden'; wake(true); show(); tick();
}
const upcoming = i => T.steps.slice(i + 1).find(x => x.kind === 'work');
function show() {
  const x = T.steps[T.i], work = x.kind === 'work', n = work ? x : upcoming(T.i), ex = n.ex, after = work ? upcoming(T.i) : null;
  player.className = work ? '' : 'rest';
  player.innerHTML = `<div class="top"><button class="btn" data-a="quit" style="background:#ffffff33">End</button><span>${esc(x.part)}${x.rounds > 1 ? `, round ${x.round} of ${x.rounds}` : ''}</span><span id="tot"></span></div><div class="track" style="margin-top:8px"><i id="trk"></i></div>
  <div class="stage">${fig(ex, 1, n.side === 'Right')}</div><div class="nm"><h2>${work ? '' : x.sw ? 'Switch sides: ' : 'Next: '}${esc(ex.name)}</h2><span>${n.side ? n.side + ' side' : ''}${ex.has('h') ? (n.side ? ', hold' : 'Hold') : ''}</span></div>
  <div class="clock" id="clk" role="timer"></div><p class="cue" id="cue"></p><div class="ctl"><button data-a="back">Back</button><button class="p" data-a="pause">${T.run ? 'Pause' : 'Resume'}</button><button data-a="skip">Skip</button></div><p class="next">${work ? after ? 'Next: ' + esc(after.ex.name) + (after.side ? ', ' + after.side.toLowerCase() : '') : 'Last one' : `${n.secs} seconds`}</p>`;
  animate(player, ex); paint();
  if (work) beep(1040, .3); if (x.kind === 'ready' || (x.kind === 'rest' && !x.sw)) say('Next, ' + ex.name); else if (x.sw) say('Switch sides'); else if (T.i && T.steps[T.i - 1].kind === 'work') say(ex.name + (x.side ? ', ' + x.side : ''));
}
function paint() {
  const x = T.steps[T.i], n = x.kind === 'work' ? x : upcoming(T.i), before = T.steps.slice(0, T.i).reduce((a, s) => a + s.secs, 0), gone = before + x.secs - T.left, sec = Math.ceil(T.left);
  $('#clk').textContent = sec; $('#tot').textContent = mmss(Math.max(0, Math.round(T.whole - gone))) + ' left'; $('#trk').style.width = gone / T.whole * 100 + '%';
  const cues = n.ex.steps, cue = cues[x.kind === 'work' ? Math.min(cues.length - 1, Math.floor((x.secs - T.left) / x.secs * cues.length)) : 0]; if ($('#cue').textContent !== cue) $('#cue').textContent = cue;
}
let loop = 0;
function tick() {
  clearInterval(loop); T.at = performance.now();
  loop = setInterval(() => {
    if (!T || !T.run) return; const now = performance.now(), d = Math.min(1.5, (now - T.at) / 1000), was = Math.ceil(T.left); T.at = now; T.left -= d; if (T.steps[T.i].kind === 'work') T.worked += d;
    if (T.left <= 0) return go(1); const s = Math.ceil(T.left); if (s !== was) { if (s <= 3) beep(660); paint(); }
  }, 100);
}
function go(n) { if (n < 0 && T.steps[T.i].secs - T.left > 3) n = 0; T.i = Math.max(0, T.i + n); if (T.i >= T.steps.length) return finish(true); T.left = T.steps[T.i].secs; show(); }
function finish(full) {
  clearInterval(loop); T.run = false; wake(false); beep(1320, .5); const mins = Math.max(1, Math.round(T.steps.slice(0, T.i).reduce((a, s) => a + s.secs, 0) / 60)); T.mins = mins; if (full) say('Well done');
  player.className = ''; player.innerHTML = `<div class="done"><h1>${full ? 'Session done' : 'Good effort'}</h1><p>${mins} minute${mins > 1 ? 's' : ''} of ${DAYS[T.s.day].name.toLowerCase()} on ${T.s.effort} effort.</p><h2>How did it feel?</h2><div class="btns"><button class="btn" data-a="feel" data-v="easy">Too easy</button><button class="btn" data-a="feel" data-v="right">Just right</button><button class="btn" data-a="feel" data-v="hard">Too hard</button></div>${full ? '' : '<button class="btn" data-a="drop">Don\'t save this session</button>'}</div>`;
}
function closePlayer() { clearInterval(loop); cancelAnimationFrame(anim); wake(false); try { speechSynthesis.cancel(); } catch (e) {} T = null; player.hidden = true; document.body.style.overflow = ''; draw(); }
const pause = on => { if (!T || T.mins) return; T.run = !on; T.at = performance.now(); wake(!on); const b = player.querySelector('[data-a=pause]'); if (b) b.textContent = on ? 'Resume' : 'Pause'; };
document.addEventListener('visibilitychange', () => { if (document.hidden && T && T.run) pause(true); });

/* ---------- Actions ---------- */
const act = {
  tab: v => { UI.tab = v; draw(); scrollTo(0, 0); }, day: v => { UI.day = +v; draw(); }, len: v => { UI.len = +v; draw(); }, effort: v => { UI.effort = v; draw(); },
  info: (v, id) => info(id), close: () => sheet.close(), start,
  swap: (v, id) => { const s = session(S.set.week, UI.day), it = s.items.find(i => i.ex.id === id), to = it && swapFor(it, s, S.set); if (!to) return toast('No other move fits your settings here.'); S.set.swaps[it.key] = to; for (const k in S.set.swaps) if (+k.split('-')[0] < S.set.week - 1) delete S.set.swaps[k]; save(true); draw(); toast('Swapped for ' + EX[to].name); },
  hide: (v, id) => { const h = S.set.hide, on = h.includes(id); S.set.hide = on ? h.filter(x => x !== id) : [...h, id]; save(true); sheet.close(); draw(); toast(on ? 'Back in your sessions' : 'Hidden from your sessions'); },
  week: () => { const w = S.set.week; sheet.innerHTML = `<div class="stack"><h2>Which week do you want?</h2><p>Repeat a week whenever you need to. Your log stays as it is.</p><div class="btns">${Array.from({ length: Math.max(12, w + 1) }, (_, i) => `<button class="btn ${i + 1 === w ? 'main' : ''}" data-a="goweek" data-v="${i + 1}">${i + 1}</button>`).join('')}</div><button class="btn" data-a="close">Close</button></div>`; sheet.showModal(); },
  goweek: v => { S.set.week = clamp(+v, 1, 99); save(true); UI.day = nextDay(); if (sheet.open) sheet.close(); draw(); scrollTo(0, 0); },
  pause: () => pause(T.run), skip: () => go(1), back: () => go(-1), quit: () => { if (T.i === 0) closePlayer(); else finish(false); }, drop: closePlayer,
  feel: v => { const s = T.s; S.log[Date.now().toString(36) + Math.random().toString(36).slice(2, 6)] = { ts: Date.now(), date: today(), week: s.week, day: s.day, len: s.len, effort: s.effort, mins: T.mins, feel: v, del: false }; save(); UI.day = nextDay(); closePlayer(); scrollTo(0, 0); toast('Session saved'); },
  dellog: v => { S.log[v] = { ...S.log[v], del: true, ts: Date.now() }; save(); draw(); }, delcheck: v => { S.checks[v] = { ...S.checks[v], del: true, ts: Date.now() }; save(); draw(); },
  backup: async () => { const c = btoa(JSON.stringify(S)); try { await navigator.clipboard.writeText(c); toast('Backup code copied. Paste it somewhere safe.'); } catch (e) { sheet.innerHTML = `<div class="stack"><h2>Your backup code</h2><textarea id="code" rows="6" readonly>${esc(c)}</textarea><button class="btn main" data-a="close">Close</button></div>`; sheet.showModal(); $('#code').select(); } },
  restore: () => { sheet.innerHTML = `<div class="stack"><h2>Restore from a code</h2><p>This adds the saved sessions to the ones here.</p><textarea id="code" rows="6" aria-label="Backup code"></textarea><div class="btns"><button class="btn main" data-a="dorestore">Restore</button><button class="btn" data-a="close">Cancel</button></div></div>`; sheet.showModal(); },
  dorestore: () => { try { const r = JSON.parse(atob($('#code').value.trim())); if (!r || !r.set) throw 0; S = merge(S, clean(r)); save(); UI.len = S.set.len; UI.day = nextDay(); UI.tab = 'today'; sheet.close(); draw(); toast('Progress restored'); } catch (e) { toast('That code isn\'t complete. Copy the whole code and try again.'); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](b.dataset.v, b.dataset.id); else if (e.target === sheet) sheet.close(); });
sheet.addEventListener('close', () => cancelAnimationFrame(anim));
document.addEventListener('input', e => { const t = e.target; if (t.id === 'find') UI.q = t.value; else if (t.name === 'zone') UI.zone = t.value; else { if (t.name === 'health') $('#healthnote').hidden = !document.querySelector('[name=health]:checked'); return; } $('#found').innerHTML = found(); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'setup') {
    const f = new FormData(e.target), days = f.getAll('days').map(Number), s = S.set; if (days.length !== 6) { toast(`Pick 6 days. You have ${days.length}.`); $('#days-0').focus(); return; }
    const first = !s.ready; Object.assign(s, { ready: true, sore: f.getAll('sore'), gear: f.getAll('gear'), push: first || +f.get('push') !== s.push ? +f.get('push') : s.push, jumps: f.get('jumps') === 'yes', len: +f.get('len'), days: days.sort(), sound: f.getAll('hear').includes('sound'), voice: f.getAll('hear').includes('voice') });
    save(true); UI.tab = 'today'; UI.len = s.len; UI.day = nextDay(); draw(); scrollTo(0, 0);
  } else if (e.target.id === 'check') {
    const v = id => $('#c-' + id).value === '' ? null : Number($('#c-' + id).value), c = { push: v('push'), plank: v('plank'), waist: v('waist') }; if (Object.values(c).every(x => x === null)) return toast('Fill in at least one number.');
    const old = S.checks[today()], keep = old && !old.del ? old : {}; for (const k in c) if (c[k] === null) c[k] = keep[k] ?? null; S.checks[today()] = { ...c, ts: Date.now(), del: false }; save(); draw(); toast('Check-in saved');
  }
});

/* A new version of the page reloads it: keep the place, a running workout and half-filled forms. */
const hot = self.claude && claude.hot;
const grab = () => { const f = $('#setup') || $('#check'); return { ui: UI, form: f && [...f.elements].filter(x => x.id).map(x => [x.id, /checkbox|radio/.test(x.type) ? x.checked : x.value]), live: T && !T.mins ? { day: T.s.day, len: T.s.len, effort: T.s.effort, week: T.s.week, i: T.i, left: T.left } : null }; };
function boot(d) {
  if (S.set.ready) UI.day = nextDay();
  if (d && d.ui) { Object.assign(UI, { tab: ['today', 'library', 'progress', 'guide', 'setup'].includes(d.ui.tab) ? d.ui.tab : 'today', day: clamp(+d.ui.day || 0, 0, 5), len: FRAME[d.ui.len] ? +d.ui.len : 15, effort: EFFORT[d.ui.effort] ? d.ui.effort : 'normal' }); }
  draw();
  for (const [id, v] of d && d.form || []) { const x = document.getElementById(id); if (x) { if (typeof v === 'boolean') x.checked = v; else x.value = v; } }
  if (d && d.live && d.live.week === S.set.week) { UI.day = d.live.day; UI.len = d.live.len; UI.effort = d.live.effort; start(); T.i = Math.min(d.live.i, T.steps.length - 1); T.left = Math.min(d.live.left, T.steps[T.i].secs); show(); pause(true); }
}
if (hot && hot.snapshot) hot.snapshot(grab);
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
