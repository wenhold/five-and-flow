'use strict';
{
const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet'), player = $('#player');
const KEY = 'five-and-flow', WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const mmss = s => Math.floor(s / 60) + ':' + String(Math.max(0, s % 60)).padStart(2, '0');
const niceDate = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' }); };

/* ---------- Settings only, kept in this browser. Workouts are never logged. ---------- */
const DAY = 864e5, midnight = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
const weekday = n => (n + 3) % 7, monday = n => n - weekday(n);
const fresh = () => ({ ready: false, start: 0, push: 1, gear: ['d', 'k', 'c'], sore: [], jumps: true, len: 15, days: [0, 1, 2, 3, 4, 5], sound: true, voice: true, hide: [], swaps: {} });
const only = (v, ok) => Array.isArray(v) ? [...new Set(v.filter(x => ok.includes(x)))] : [];
function clean(s) {
  const o = fresh(); if (!s || s.ready !== true || !Number.isInteger(s.start)) return o;
  Object.assign(o, { ready: true, start: s.start, push: [1, 2, 4].includes(s.push) ? s.push : 1, gear: only(s.gear, ['d', 'k', 'c']), sore: only(s.sore, ['w', 'n', 'b']), jumps: s.jumps !== false, len: [10, 15, 20].includes(s.len) ? s.len : 15, sound: s.sound !== false, voice: s.voice !== false, hide: only(s.hide, Object.keys(EX)) });
  const d = only(s.days, [0, 1, 2, 3, 4, 5, 6]).sort(); if (d.length === 6) o.days = d;
  for (const [k, v] of Object.entries(s.swaps || {})) if (/^\d+-\d-\d+$/.test(k) && EX[v]) o.swaps[k] = v;
  return o;
}
let S = fresh();
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
/* The week follows the calendar from the first Monday. The arrows move it when life gets in the way. */
const week = () => clamp(Math.floor((monday(midnight()) - S.start) / 7) + 1, 1, 99);
const todaySlot = () => { if (midnight() < S.start) return 0; const n = weekday(midnight()), i = S.days.findIndex(d => d >= n); return i < 0 ? 0 : i; };
const session = (d = UI.day, len = UI.len, ef = UI.effort) => buildSession(week(), d, len, ef, S, S.swaps);

/* ---------- Page state ---------- */
const UI = { tab: 'today', day: 0, len: S.len, effort: 'normal', q: '', zone: 'All' };
let T = null;
/* Exercise pictures: one file for each position of a move. */
const src = (x, i) => { const f = `${x.pic}-${i + 1}`; return typeof PICS === 'object' ? PICS[f] : `img/${f}.webp`; };
const pic = (x, i = x.n - 1, flip = false, alt = '') => `<img src="${src(x, i)}" width="440" height="440" alt="${esc(alt)}" draggable="false"${flip ? ' class="flip"' : ''}>`;
const POS = x => x.n === 1 ? ['Hold this position'] : x.n === 2 ? ['Start', 'Finish'] : ['Start', 'Middle', 'Finish'];
/* The large view: a moving clip where there is one, otherwise the numbered positions take turns. */
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const reel = (x, flip) => {
  const label = `role="img" aria-label="${esc(x.name)}"`;
  if (x.clip && !calm()) return `<div class="reel clip" ${label}><figure class="on">${pic(x, 0, flip)}</figure><figure>${pic(x, 0, flip).replace(/src="[^"]*"/, `src="anim/${x.clip}.webp"`)}</figure></div>`;
  return `<div class="reel" ${label}>${POS(x).map((t, i) => `<figure${i ? '' : ' class="on"'}>${pic(x, i, flip)}${x.n > 1 ? `<figcaption><b>${i + 1}</b>${t}</figcaption>` : ''}</figure>`).join('')}</div>`;
};
const row = (x, sub, extra = '') => `<div class="ex"><button class="open" data-a="info" data-id="${x.id}"><span class="pic">${pic(x).replace('<img ', '<img loading="lazy" ')}</span><span class="txt"><b>${esc(x.name)}</b><small>${esc(sub)}</small></span></button>${extra}</div>`;
const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, l]) => `<button data-a="${name}" data-v="${v}" aria-pressed="${v == cur}">${l}</button>`).join('')}</div>`;
const EFF = [['easy', 'Easy'], ['normal', 'Normal'], ['intense', 'Intense']];
const EFFTXT = { easy: 'Gentler moves, shorter work and longer rests. Good for a long day.', normal: 'Finish each turn feeling you could do 2 or 3 more good reps.', intense: 'Harder moves and shorter rests. Stop when your form slips.' };

function draw() {
  $('#tabs').hidden = !S.ready;
  $('#tabs').innerHTML = [['today', 'Today'], ['library', 'Moves'], ['guide', 'Guide']].map(([k, l]) => `<button data-a="tab" data-v="${k}" ${UI.tab === k ? 'aria-current="page"' : ''}>${l}</button>`).join('');
  clearInterval(anim);
  view.innerHTML = !S.ready || UI.tab === 'setup' ? setupView() : { today: todayView, library: libraryView, guide: guideView }[UI.tab]();
  if ($('#star')) animate($('#star'), session().items[0].ex);
}
let anim = 0;

function setupView() {
  const s = S, g = (name, type, opts, cur) => `<div class="chips">${opts.map(([v, l]) => `<label><input type="${type}" name="${name}" id="${name}-${v}" value="${v}" ${[].concat(cur).map(String).includes(String(v)) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  return `<section class="hero"><div class="row"><div class="stack"><h1>${s.ready ? 'Your settings' : 'Five workouts, one stretch'}</h1><p class="lite">${s.ready ? 'Changes apply to every workout from now on.' : 'Answer these first and the 12 weeks will be built around you. You can change them at any time.'}</p></div>${s.ready ? '' : `<div class="reel one">${pic(EX.dblunge)}</div>`}</div></section>
  <form id="setup" class="band">
  <fieldset><legend>Do any of these apply to you?</legend>${g('health', 'checkbox', [['preg', 'Pregnant, or gave birth in the last 6 months'], ['heart', 'Heart condition, chest pain or fainting'], ['inj', 'Recent injury or surgery']], [])}
  <p id="healthnote" class="note" hidden>Please check with a doctor or physiotherapist before you start. This program isn't designed for these situations. Your answer here isn't saved.</p></fieldset>
  <fieldset><legend>Does anything get sore when you exercise?</legend>${g('sore', 'checkbox', [['w', 'Wrists'], ['n', 'Knees'], ['b', 'Lower back']], s.sore)}<p>Moves that load these areas will be left out. See a professional about pain that doesn't go away.</p></fieldset>
  <fieldset><legend>What push-ups can you do today?</legend>${g('push', 'radio', [['1', 'I struggle with them'], ['2', '8 or more from my knees'], ['4', 'A few full ones']], s.push)}</fieldset>
  <fieldset><legend>What can you use?</legend>${g('gear', 'checkbox', [['d', 'Two 3 kg dumbbells'], ['k', 'Kettlebell'], ['c', 'Sofa, sturdy chair or low step']], s.gear)}</fieldset>
  <fieldset><legend>Are you happy to jump?</legend>${g('jumps', 'radio', [['yes', 'Yes'], ['no', 'No, keep it quiet and low impact']], s.jumps ? 'yes' : 'no')}</fieldset>
  <fieldset><legend>How long is a usual workout?</legend>${g('len', 'radio', [['10', '10 min'], ['15', '15 min'], ['20', '20 min']], s.len)}<p>You can change this before every session.</p></fieldset>
  <fieldset><legend>Which 6 days suit you?</legend>${g('days', 'checkbox', WD.map((d, i) => [i, d]), s.days)}<p id="daynote">Five workouts, then a stretch on the last day.</p></fieldset>
  <fieldset><legend>What should you hear?</legend>${g('hear', 'checkbox', [['sound', 'Beeps'], ['voice', 'Exercise names read aloud']], [s.sound && 'sound', s.voice && 'voice'])}</fieldset>
  <fieldset class="stack"><button class="go">${s.ready ? 'Save settings' : 'Build my program'}</button>${s.ready ? '<button type="button" class="btn" data-a="tab" data-v="today">Cancel</button>' : ''}</fieldset></form>`;
}

function todayView() {
  const w = week(), d = UI.day, s = session(), D = DAYS[d], t = s.t, moves = s.steps.filter(x => x.kind === 'work').length;
  const plan = d === 5 ? `${t.hold} second holds` : `${t.work} s work, ${t.rest} s rest`;
  return `<section class="hero"><div class="wk"><button data-a="shift" data-v="-1" aria-label="Previous week" ${w === 1 ? 'disabled' : ''}>Back</button><span>Week ${w}${w <= 12 ? ' of 12' : ''}, ${PHASES[phaseOf(w)]}</span><button data-a="shift" data-v="1" aria-label="Next week">Next</button></div>
  <div class="days">${DAYS.map((x, i) => `<button data-a="day" data-v="${i}" aria-pressed="${i === d}" aria-label="${WD[S.days[i]]}, ${x.name}"><b>${WD[S.days[i]]}</b>${['Legs', 'Arms', 'Core', 'Back', 'Full', 'Flow'][i]}</button>`).join('')}</div>
  <div class="row"><div id="star">${reel(s.items[0].ex)}</div><div class="stack"><h1>${D.name}</h1><p class="lite">${plan}, ${moves} intervals. ${D.zones}.</p>
  ${seg('len', [[10, '10 min'], [15, '15 min'], [20, '20 min']], UI.len)}${seg('effort', EFF, UI.effort)}<p class="lite">${d === 5 ? { easy: 'Shorter holds.', normal: 'Ease into each stretch until you feel a gentle pull.', intense: 'Longer holds. It should never hurt.' }[UI.effort] : EFFTXT[UI.effort]}</p>
  <button class="go" data-a="start">Start, ${mmss(s.total)}</button></div></div></section>
  <section class="band">${s.parts.map(p => `<div class="part"><h2>${p.name}</h2><span>${p.rounds > 1 ? p.rounds + ' rounds' : ''}</span></div><div class="list">${p.items.map(i => row(i.ex, `${i.secs} s${i.ex.has('s') ? ' each side' : ''}${ZONE[i.ex.slot] === 'Stretch' || p.name === 'Warm-up' ? '' : ' · ' + ZONE[i.ex.slot]}`, i.key ? `<button class="icon" data-a="swap" data-id="${i.ex.id}" aria-label="Swap ${esc(i.ex.name)}">Swap</button>` : '')).join('')}</div>`).join('')}</section>`;
}

function libraryView() {
  const zones = ['All', 'Legs', 'Glutes', 'Chest', 'Arms', 'Back', 'Core', 'Cardio', 'Warm-up', 'Stretch', 'Hidden'];
  return `<section class="band"><h1>${Object.keys(EX).length} moves</h1><p style="margin-bottom:12px">Tap one to see how it's done, or to hide it from your sessions.</p>
  <input type="search" id="find" placeholder="Search moves" aria-label="Search moves" value="${esc(UI.q)}"><div class="chips" style="margin:12px auto">${zones.map(z => `<label><input type="radio" name="zone" id="zone-${z}" value="${z}" ${z === UI.zone ? 'checked' : ''}><span>${z}</span></label>`).join('')}</div><div class="list" id="found">${found()}</div></section>`;
}
const found = () => {
  const q = UI.q.trim().toLowerCase(), l = Object.values(EX).filter(e => (UI.zone === 'All' || (UI.zone === 'Hidden' ? S.hide.includes(e.id) : ZONE[e.slot] === UI.zone)) && e.name.toLowerCase().includes(q));
  return l.length ? l.map(e => row(e, ZONE[e.slot] + (['warm', 'stretch', 'rest', 'push'].includes(e.slot) ? '' : `, level ${e.level}`) + (e.slot === 'push' ? `, step ${e.level} of 5` : ''))).join('') : '<p>No moves match. Try a shorter word or another area.</p>';
};

function guideView() {
  const link = (u, t) => `<a href="${u}">${t}</a>`;
  return `<section class="hero"><h1>How the 12 weeks work</h1><p class="lite" style="margin-top:10px">Each week asks a little more. Work gets longer, rest gets shorter, and harder moves arrive in weeks 5 and 9.</p></section><section class="band prose">
  <h2>Work and rest at normal effort</h2>${LADDER.map(([a, b, h], i) => `<div class="bar"><span>Week ${i + 1}</span><div><i style="width:${a / 65 * 100}%"></i></div><span>${a} s / ${b} s</span></div>`).join('')}
  <p style="margin-top:12px">Elbow plank holds grow from ${LADDER[0][2]} seconds in week 1 to ${LADDER[11][2]} in week 12. Work drops slightly in weeks 5 and 9 because the moves get harder. After week 12 the program carries on with the last four weeks' timings and new combinations.</p>
  <h2>What changes and what stays</h2><p>The main squat, deadlift and row stay the same for four weeks, so you can feel yourself getting stronger. Everything else rotates, and so does the order. Push-ups follow their own five steps: counter, table, sofa, slow lowering, full.</p>
  <h2>Which week you're on</h2><p>The week moves on by itself every Monday. If you miss a lot of a week, tap Back at the top of the Today screen to repeat it.</p>
  <h2>Kettlebell</h2><p>It's only used for goblet squats, weighted glute bridges and, if you like, Romanian deadlifts, where strong muscles do the lifting. Lift it slowly. If it feels too heavy, tap Swap, or turn it off in settings.</p>
  <h2>How hard to work</h2><p>Aim to finish a turn with 2 or 3 good reps left. The dumbbells are light, so slow the lowering part and use the full time. When curls and presses feel easy even when slow, move up to 4 or 5 kg.</p>
  <h2>When to stop</h2><p>Muscle burn is fine. Stop for sharp pain, chest pain, dizziness or unusual breathlessness, and get medical help if it doesn't settle.</p>
  <h2>What the research says</h2><ul><li>Train each big muscle group at least twice a week. Around 10 sets a week builds more muscle, but less still works. Loads from 30% of your maximum upwards build similar muscle when sets are hard. ${link('https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823', 'American College of Sports Medicine, 2026')}</li>
  <li>Resting a muscle for more than 60 seconds may help it grow slightly more. That's why body areas alternate: one rests while another works. ${link('https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full', 'Rest interval review, 2024')}</li>
  <li>Planned variety helps, but constant random change can slow progress. The evidence is small: eight studies, all in young men. ${link('https://pubmed.ncbi.nlm.nih.gov/35438660/', 'Exercise variation review, 2022')}</li>
  <li>Varied workouts were more motivating in a small study of 19 trained men. ${link('https://pmc.ncbi.nlm.nih.gov/articles/PMC6934277', 'Baz-Valle, 2019')}</li>
  <li>A push-up at a raised surface or on your knees lifts about 41 to 55% of your body weight, against 64% for a full one. ${link('https://breakingmuscle.com/fitness/kinetic-analysis-of-the-push-up-which-version-is-hardest', 'Push-up force study, summary')}</li>
  <li>Training one area doesn't burn fat from that area. Core work builds the muscle. Fat loss comes from food, sleep and total activity. ${link('https://doi.org/10.5114/HM.2022.110373', 'Review of 13 studies, 2022')}</li>
  <li>About 10 minutes of stretching a muscle per week gave the best flexibility gains. A short weekly flow gives less than that per muscle, so the cool-downs count too. ${link('https://www.sciencealert.com/improving-flexibility-is-surprisingly-easy-study-says-heres-how', 'Summary of a 189-study review')}</li></ul><h2>Pictures</h2><p>Moving clips: exercise animations by ${link('https://github.com/murillowelsi/openreps', 'OpenReps')} (${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}), with colours and speed changed. Still pictures: drawn for this app from the ${link('https://github.com/makehumancommunity/mpfb2', 'MakeHuman')} model (${link('https://creativecommons.org/publicdomain/zero/1.0/', 'CC0')}). The red areas are the muscles that work. In stretches they are the muscles being stretched.</p><p>In a few pictures the person uses a gym bench. A firm sofa, a sturdy chair or the floor works too, as the steps explain.</p><p style="margin-top:20px"><button class="btn main" data-a="tab" data-v="setup">Change settings</button></p></section>`;
}

/* ---------- Exercise details ---------- */
/* Show the next position every second and a half, faster for cardio. */
function animate(host, ex) {
  clearInterval(anim); const f = [...host.querySelectorAll('.reel figure')]; if (f.length < 2) return;
  /* A clip starts once it has loaded, and gives way to the still start position while paused. */
  if (f[0].parentNode.matches('.clip')) {
    const m = f[1].firstChild, swap = () => { const go = m.complete && m.naturalWidth > 0 && !(T && !T.run && !T.over); f[0].className = go ? '' : 'on'; f[1].className = go ? 'on' : ''; if (!m.isConnected) clearInterval(anim); };
    m.onload = swap; anim = setInterval(swap, 120); return swap();
  }
  let i = 0; anim = setInterval(() => {
    if (!f[0].isConnected) return clearInterval(anim); if (T && !T.run && !T.over) return;
    f[i].className = ''; i = (i + 1) % f.length; f[i].className = 'on';
  }, ex.slot === 'cardio' ? 900 : 1600);
}
/* All positions next to each other. */
const spots = (ex, flip) => `<div class="spots n${ex.n}">${POS(ex).map((t, i) => `<figure>${pic(ex, i, flip, `${ex.name}, ${t.toLowerCase()}`)}<figcaption>${ex.n > 1 ? `<b>${i + 1}</b>` : ''}${t}</figcaption></figure>`).join('')}</div>`;
function info(id) {
  const e = EX[id], hid = S.hide.includes(id);
  sheet.innerHTML = `<div class="stack"><h2>${esc(e.name)}</h2>${e.clip ? reel(e) : ''}${e.n > 1 || !e.clip ? spots(e) : ''}<ol>${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${e.easier ? `<p class="note"><b>Easier:</b> ${esc(e.easier)}</p>` : ''}
  <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.name + ' exercise how to')}" target="_blank" rel="noopener">Find a video of this move on YouTube</a><div class="btns"><button class="btn main" data-a="close">Close</button>${e.slot === 'rest' ? '' : `<button class="btn" data-a="hide" data-id="${id}">${hid ? 'Use this move again' : 'Hide from my sessions'}</button>`}</div></div>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; animate(sheet, e);
}
function toast(m) { document.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3200); }

/* ---------- Player ---------- */
let audio = null, lock = null;
const beep = (f = 880, d = .12) => { if (!S.sound || !audio) return; try { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); } catch (e) {} };
const say = t => { if (!S.voice || !self.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; speechSynthesis.speak(u); } catch (e) {} };
const wake = async on => { try { if (on) lock = await navigator.wakeLock.request('screen'); else if (lock) { lock.release(); lock = null; } } catch (e) {} };
function start() {
  const s = session();
  T = { s, steps: [{ kind: 'ready', secs: 10, part: 'Get ready' }, ...s.steps], i: 0, left: 10, run: true, at: performance.now(), whole: s.total + 10 };
  T.count = s.steps.filter(x => x.kind === 'work').length;
  try { audio = audio || new (self.AudioContext || self.webkitAudioContext)(); audio.resume(); } catch (e) {}
  document.querySelectorAll('.toast').forEach(t => t.remove()); player.hidden = false; document.body.style.overflow = 'hidden'; wake(true); show(); tick();
}
const ICON = { back: 'M7 5h3v14H7zM20 5v14L10.500 12z', pause: 'M6.500 5H10v14H6.500zM14 5h3.500v14H14z', play: 'M7 4.500v15L19.500 12z', skip: 'M14 5h3v14h-3zM4 5v14l9.500-7z' };
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`, RING = 2 * Math.PI * 54;
const upcoming = i => T.steps.slice(i + 1).find(x => x.kind === 'work');
function show() {
  const x = T.steps[T.i], work = x.kind === 'work', n = work ? x : upcoming(T.i), ex = n.ex, after = work ? upcoming(T.i) : null;
  const at = T.steps.slice(0, T.i + 1).filter(y => y.kind === 'work').length + (work ? 0 : 1), label = work ? (ex.n === 1 && ex.slot !== 'cardio' ? 'Hold' : ex.slot === 'warm' ? 'Move' : 'Work') : x.kind === 'ready' ? 'Get ready' : x.sw ? 'Switch sides' : 'Rest';
  player.className = work ? '' : 'rest';
  player.innerHTML = `<div class="top"><button class="btn" data-a="quit">End</button><div><b id="tot" role="timer" aria-label="Total time left"></b><span>total left</span></div><span>${at} of ${T.count}</span></div>
  <div class="track"><i id="trk"></i></div>
  <div class="nm"><h2>${work ? '' : 'Next: '}${esc(ex.name)}</h2><p><b>${label}</b>${n.side ? `<span>${n.side} side</span>` : ''}</p></div>
  <div class="stage">${work ? reel(ex, n.side === 'Right') : spots(ex, n.side === 'Right')}<b id="cd" aria-hidden="true"></b></div>
  <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle id="arc" cx="60" cy="60" r="54" stroke-dasharray="${RING.toFixed(1)}"/></svg><b id="clk" role="timer" aria-label="Seconds left"></b></div>
  <p class="cue" id="cue"></p>
  <div class="ctl"><button data-a="back" aria-label="Back">${icon('back')}</button><button class="p" data-a="pause" aria-label="${T.run ? 'Pause' : 'Resume'}">${icon(T.run ? 'pause' : 'play')}</button><button data-a="skip" aria-label="Skip">${icon('skip')}</button></div>
  <p class="next">${esc(x.kind === 'ready' ? n.part : x.part)}${x.rounds > 1 ? `, round ${x.round} of ${x.rounds}` : ''}. ${work ? after ? 'Next: ' + esc(after.ex.name) + (after.side ? ', ' + after.side.toLowerCase() : '') : 'Last one' : `${n.secs} seconds coming up`}</p>`;
  if (work) animate(player, ex); else clearInterval(anim);
  if (after && after.ex.clip) new Image().src = `anim/${after.ex.clip}.webp`;
  if (!work && ex.clip) new Image().src = `anim/${ex.clip}.webp`;
  if (after) for (let i = 0; i < after.ex.n; i++) new Image().src = src(after.ex, i);
  paint();
  if (work) beep(1040, .4); if (x.kind === 'ready' || (x.kind === 'rest' && !x.sw)) say((x.kind === 'ready' ? 'Get ready. ' : 'Rest. Next, ') + ex.name + (n.side ? ', ' + n.side + ' side' : '')); else if (x.sw) say('Switch sides'); else if (T.i && T.steps[T.i - 1].kind === 'work') say(ex.name + (x.side ? ', ' + x.side + ' side' : ''));
}
function paint() {
  const x = T.steps[T.i], n = x.kind === 'work' ? x : upcoming(T.i), before = T.steps.slice(0, T.i).reduce((a, s) => a + s.secs, 0), gone = before + x.secs - T.left, sec = Math.ceil(T.left);
  $('#clk').textContent = sec; $('#arc').style.strokeDashoffset = RING * (1 - T.left / x.secs); $('#tot').textContent = mmss(Math.max(0, T.whole - before - x.secs + sec)); $('#trk').style.width = gone / T.whole * 100 + '%';
  /* Last three seconds: large over the figure while waiting, on the ring while working so the move stays visible. */
  const cd = x.kind === 'work' ? $('#clk') : $('#cd'), c = sec <= 3 && sec > 0 ? String(sec) : '';
  if (cd.dataset.n !== c) { cd.dataset.n = c; if (cd.id === 'cd') cd.textContent = c; cd.className = ''; void cd.offsetWidth; if (c) cd.className = 'pop'; }
  const cues = n.ex.steps, cue = cues[x.kind === 'work' ? Math.min(cues.length - 1, Math.floor((x.secs - T.left) / x.secs * cues.length)) : 0]; if ($('#cue').textContent !== cue) $('#cue').textContent = cue;
}
let loop = 0;
function tick() {
  clearInterval(loop); T.at = performance.now();
  loop = setInterval(() => {
    if (!T || !T.run) return; const now = performance.now(), d = Math.min(1.5, (now - T.at) / 1000), was = Math.ceil(T.left); T.at = now; T.left -= d;
    if (T.left <= 0) return go(1); const s = Math.ceil(T.left); if (s !== was && s <= 3) beep(660); paint();
  }, 100);
}
function go(n) { if (n < 0 && T.steps[T.i].secs - T.left > 3) n = 0; T.i = Math.max(0, T.i + n); if (T.i >= T.steps.length) return finish(); T.left = T.steps[T.i].secs; show(); }
function finish() {
  clearInterval(loop); T.run = false; T.over = true; wake(false); beep(1320, .5); say('Well done. Workout complete.');
  player.className = ''; player.innerHTML = `<div class="done">${`<div class="reel one">${pic(EX.jacks)}</div>`}<h1>Workout complete</h1><p>${DAYS[T.s.day].name}, ${T.s.len} minutes.</p><button class="go" data-a="quit">Done</button></div>`; clearInterval(anim);
}
function closePlayer() { clearInterval(loop); clearInterval(anim); wake(false); try { speechSynthesis.cancel(); } catch (e) {} T = null; player.hidden = true; document.body.style.overflow = ''; draw(); scrollTo(0, 0); }
const pause = on => { if (!T || T.over) return; T.run = !on; T.at = performance.now(); wake(!on); const b = player.querySelector('[data-a=pause]'); if (b) { b.innerHTML = icon(on ? 'play' : 'pause'); b.setAttribute('aria-label', on ? 'Resume' : 'Pause'); } };
document.addEventListener('visibilitychange', () => { if (document.hidden && T && T.run) pause(true); });

/* ---------- Actions ---------- */
const act = {
  tab: v => { UI.tab = v; draw(); scrollTo(0, 0); }, day: v => { UI.day = +v; draw(); }, len: v => { UI.len = +v; draw(); }, effort: v => { UI.effort = v; draw(); },
  info: (v, id) => info(id), close: () => sheet.close(), start,
  swap: (v, id) => { const s = session(), it = s.items.find(i => i.ex.id === id), to = it && swapFor(it, s, S); if (!to) return toast('No other move fits your settings here.'); S.swaps[it.key] = to; for (const k in S.swaps) if (+k.split('-')[0] < week() - 1) delete S.swaps[k]; save(); draw(); toast('Swapped for ' + EX[to].name); },
  hide: (v, id) => { const h = S.hide, on = h.includes(id); S.hide = on ? h.filter(x => x !== id) : [...h, id]; save(); sheet.close(); draw(); toast(on ? 'Back in your sessions' : 'Hidden from your sessions'); },
  shift: v => { S.start = monday(midnight()) - (clamp(week() + Number(v), 1, 99) - 1) * 7; save(); draw(); },
  pause: () => pause(T.run), skip: () => go(1), back: () => go(-1), quit: closePlayer
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a](b.dataset.v, b.dataset.id); else if (e.target === sheet) sheet.close(); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'find') UI.q = t.value; else if (t.name === 'zone') UI.zone = t.value; else { if (t.name === 'health') $('#healthnote').hidden = !document.querySelector('[name=health]:checked'); return; } $('#found').innerHTML = found(); });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'setup') {
    const f = new FormData(e.target), days = f.getAll('days').map(Number), s = S; if (days.length !== 6) { toast(`Pick 6 days. You have ${days.length}.`); $('#days-0').focus(); return; }
    const now = midnight(), first = !s.ready;
    /* Starting on a Thursday or later counts the next full week as week 1. */
    if (first) s.start = monday(now) + (weekday(now) > 2 ? 7 : 0);
    Object.assign(s, { ready: true, sore: f.getAll('sore'), gear: f.getAll('gear'), push: +f.get('push'), jumps: f.get('jumps') === 'yes', len: +f.get('len'), days: days.sort(), sound: f.getAll('hear').includes('sound'), voice: f.getAll('hear').includes('voice') });
    save(); UI.tab = 'today'; UI.len = s.len; UI.day = first ? 0 : todaySlot(); draw(); scrollTo(0, 0);
  }
});

/* A new version of the page reloads it: keep the place, a running workout and half-filled forms. */
const hot = self.claude && claude.hot;
const grab = () => { const f = $('#setup'); return { ui: UI, form: f && [...f.elements].filter(x => x.id).map(x => [x.id, /checkbox|radio/.test(x.type) ? x.checked : x.value]), live: T && !T.over ? { day: T.s.day, len: T.s.len, effort: T.s.effort, week: T.s.week, i: T.i, left: T.left } : null }; };
function boot(d) {
  if (S.ready) UI.day = todaySlot();
  if (d && d.ui) { Object.assign(UI, { tab: ['today', 'library', 'guide', 'setup'].includes(d.ui.tab) ? d.ui.tab : 'today', day: clamp(+d.ui.day || 0, 0, 5), len: FRAME[d.ui.len] ? +d.ui.len : 15, effort: EFFORT[d.ui.effort] ? d.ui.effort : 'normal' }); }
  draw();
  for (const [id, v] of d && d.form || []) { const x = document.getElementById(id); if (x) { if (typeof v === 'boolean') x.checked = v; else x.value = v; } }
  if (d && d.live && d.live.week === week()) { UI.day = d.live.day; UI.len = d.live.len; UI.effort = d.live.effort; start(); T.i = Math.min(d.live.i, T.steps.length - 1); T.left = Math.min(d.live.left, T.steps[T.i].secs); show(); pause(true); }
}
if (hot && hot.snapshot) hot.snapshot(grab);
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
