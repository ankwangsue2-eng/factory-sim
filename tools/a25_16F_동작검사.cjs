// 16층 사람 AI 동작 검사(헤드리스, Node) — Duet D10 (2026-12-20). 쓰는 법은 docs/duet/D10_16F검사.md
//   node tools/a25_16F_동작검사.cjs                       # 기본: a24 16층 사람(지금 있는 것)으로 틀이 도는지
//   node tools/a25_16F_동작검사.cjs --engine <엔진.js>    # a25 엔진이 오면(계약은 아래 '엔진 계약')
//   node tools/a25_16F_동작검사.cjs --selftest            # 검사기가 잘못을 제대로 잡는지 스스로 시험(가짜 엔진)
//   옵션: --runs 4 --hours 2 (기본 4번 × 2시간, 시작 10:00·12:00·17:00·20:30) · --day(시드 20 × 10:00~23:30, 회의 3-9 기준)
//         --판 a24 · --tick 0.05 · --check 0.2(검사 간격 초) · --json 결과.json · --no-force · --no-evac
// 근거: lab/gpt/in/16F/진행자_결과.md 3-5(걷는 속도·몸 반지름) · 3-6(1.2 m 통로 비켜서기 — 30초 넘게 막힘 0) ·
//       3-8 경우의 수 85줄 · 3-9 검사 매크로 ①~⑤ · 정식도면/16F_v5_안.json(벽·가구) · a24 floor-16F.json(바닥판·코어·구역)
// 판정은 엔진 깃발을 믿지 않고 7메서드 어댑터(docs/dept/ai/어댑터_규격.md)로 '그림에 넘어온 자리'만 받아 따로 셈(tools/dept_ai_check.js와 같은 방식).
// 셈하는 것:
//  ① 85줄이 실제로 일어났나(자연 발생 / 강제 발생 E.force(줄) / 안 일어남 = X)
//  ② 30초 넘게 막힌 사람 0(걷고 싶은데(state 'walk' 또는 setWalk 속도>0) 30초 동안 0.1 m도 못 감)
//  ③ 쉬기 못 한 직원 0(근무 중 A1·A2 없이 5시간 넘음 = 4시간 + 붐빔 미룸 60분) — 긴 실행(--day)에서만 뜻 있음
//  ④ 휴게 자리 없어 서성인 직원 0(state 'rest'인데 60초 넘게 계속 걸음)
//  ⑤ 비상 J2: 모든 손님이 3분 안에 피난 계단(계단·부속실)에 닿거나 거기서 사라짐
//  그 밖: 몸 겹침(앉은 사람 빼고, 반지름 손님 .25·쟁반 직원 .32·휠체어 .4·유아차 .35) · 벽 통과 · 가구 속 걸음(끼임) ·
//        손님 금지 칸(바·카페 뒤쪽, 주방 1, 휴게) · 순간이동(0.2초에 1 m 넘게) · 엉뚱한 곳에서 생김/사라짐(EV·계단·화물 EV 밖) ·
//        어댑터 계약(한 틀에 같은 id 두 번 0)
// 엔진 계약(a25에 넣을 것 — ChatGPT 지시에 그대로 붙이면 됨):
//   module.exports = { create(opt) }   또는 브라우저 꼴이면 globalThis.A25_16F = { create(opt) }
//   opt = { seed, start:'HH:MM', v5:<정식 도면 json>, floor:<floor-16F.json>, SIM }  — 시계는 opt.SIM.now()(게임 ms)만
//   E.tick(dt)            dt = 게임 초(검사기는 0.05초씩)
//   E.flush(ad)           7메서드 어댑터로 이번 틀 사람 전부(setPose(id,x,y,z,yaw) · setWalk(id,speed,phase) · flush())
//   E.who(id)             → { role:'guest'|'staff', kind:'adult'|'child'|'wheelchair'|'stroller'|'tray', state:'walk'|'sit'|'queue'|'rest'|'work'|'wait'|… }
//   E.onRule(cb)          3-8 한 줄이 실제로 일어날 때마다 cb('A1', id) (줄 번호는 표 그대로 A1~K5)
//   E.force(rule)         그 줄을 한 번 일으킴(확률 낮은 줄 시험용) — 없으면 강제 시험은 '확인 못 함'
//   좌표: setPose의 x·z = 층 묶음 좌표(a24와 같음, 평면 = (x−260, 18−z)). x<150이면 평면 좌표(x, z=평면 y)로 봄.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v };
const flag = k => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true };
const SELF = flag('--selftest'), DAY = flag('--day'), NOFORCE = flag('--no-force'), NOEVAC = flag('--no-evac');
const PAN = opt('--판', 'a24'), ENGINE = opt('--engine', null), JOUT = opt('--json', null);
const TICK = +opt('--tick', .05), CHK = +opt('--check', .2);
const RUNS = +opt('--runs', DAY ? 20 : 4), HOURS = +opt('--hours', DAY ? 13.5 : 2);
const STARTS = DAY ? ['10:00'] : ['10:00', '12:00', '17:00', '20:30'];

// ---------- 기준 자료 ----------
const V5DIR = path.join(ROOT, 'lab/gpt/in/16F/정식도면'), V5F = opt('--기준', null) || path.join(V5DIR, fs.readdirSync(V5DIR).filter(f => /^16F_v5.*_안\.json$/.test(f)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).pop()); // 가장 새 판(v5 → v5b …)
const V5 = JSON.parse(fs.readFileSync(V5F, 'utf8'));
const FL = JSON.parse(fs.readFileSync(path.join(ROOT, 'lab/gpt/a24/src/layout20/floor-16F.json'), 'utf8'));
const MD = fs.readFileSync(path.join(ROOT, 'lab/gpt/in/16F/진행자_결과.md'), 'utf8');
// 줄 목록 = D15 사람 검사표(docs/duet/D15_16F_사람검사표.csv — 85줄 + v5g·기본 흐름, 시간대 칸 포함). 없으면 진행자_결과.md 3-8 85줄.
const CSVF = opt('--표', path.join(ROOT, 'docs/duet/D15_16F_사람검사표.csv'));
function csvRows(t) { const out = []; let row = [], f = '', q = false; t = t.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++ } else if (c === '"') q = false; else f += c }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = '' } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); out.push(row); row = []; f = '' } else f += c }
  if (f || row.length) { row.push(f); out.push(row) } return out }
const RULES = [];
if (fs.existsSync(CSVF)) { const [h, ...rs] = csvRows(fs.readFileSync(CSVF, 'utf8')); const ix = k => h.indexOf(k);
  for (const r of rs) { if (!r[ix('id')]) continue; const win = (r[ix('시간대')] || '').match(/(\d+):(\d+)-(\d+):(\d+)/);
    RULES.push({ id: r[ix('id')], what: r[ix('상황')], who: r[ix('누가')], win: win ? [+win[1] * 60 + +win[2], +win[3] * 60 + +win[4]] : null }) } }
else { const sec = MD.slice(MD.indexOf('### 3-8'), MD.indexOf('### 3-9'));
  for (const ln of sec.split('\n')) { const m = ln.match(/^\| ([A-K]\d+) \| ([^|]*)\| ([^|]*)\|/); if (m) RULES.push({ id: m[1], what: m[2].trim(), who: m[3].trim(), win: null }) } }
const NR = RULES.length, N85 = RULES.filter(r => /^[A-K]\d+$/.test(r.id)).length;
if (N85 !== 85) console.log(`※ 회의 85줄 중 읽은 것 ${N85}개`);
const WIN = new Map(RULES.filter(r => r.win).map(r => [r.id, r.win]));

const box = b => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
const mirX = P => P.map(([x, y]) => [80 - x, y]);
const union = (...ps) => ps;                               // 여러 다각형 = 배열
function pip(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }
const inAny = (PS, x, y) => PS.some(P => pip(P, x, y));
function segX(a, b, c, d) { // 두 선분 교차
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0 }
function dSeg(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]) }
const dPoly = (P, p) => { if (pip(P, p[0], p[1])) return 0; let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, dSeg(p, P[i], P[(i + 1) % P.length])); return m };

// 벽(문·오픈 선반은 지나갈 수 있음 — pass는 위가 뚫린 선반이라 사람은 못 지나감 → 벽으로 침)
const WALLS = V5.walls.filter(w => ['wall', 'glass_int', 'glass_ext', 'pass'].includes(w.kind)).map(w => [w.a, w.b]);
// 가구 속 걸음(끼임) — 앉는 것(의자·스툴·소파·벤치)은 뺌(앉으러 다가가고 휠체어 자리에서 의자를 치움)
const SOLID = V5.objs.filter(o => !['zone', 'sign', 'chair', 'stool', 'sofa', 'bench', 'staffchair', 'pass'].includes(o.kind)).map(o => {
  if (o.shape === 'poly') return { P: o.pts, lab: o.label }; if (o.c) return { c: o.c, r: o.r, lab: o.label }; return { P: box(o.box), lab: o.label } });
const SGRID = new Map(); // 1 m 칸마다 가구 목록(사람 185명 × 가구 300개를 매번 다 보지 않게)
for (const s of SOLID) { const P = s.c ? [[s.c[0] - s.r, s.c[1] - s.r], [s.c[0] + s.r, s.c[1] + s.r]] : s.P; const xs = P.map(q => q[0]), ys = P.map(q => q[1]);
  for (let gx = Math.floor(Math.min(...xs)); gx <= Math.floor(Math.max(...xs)); gx++) for (let gy = Math.floor(Math.min(...ys)); gy <= Math.floor(Math.max(...ys)); gy++) { const k = gx + ',' + gy; (SGRID.get(k) || SGRID.set(k, []).get(k)).push(s) } }
const inSolid = (x, y) => (SGRID.get(Math.floor(x) + ',' + Math.floor(y)) || []).find(s => s.c ? Math.hypot(x - s.c[0], y - s.c[1]) < s.r - .08 : (pip(s.P, x, y) && edgeIn(s.P, x, y) > .08));
function edgeIn(P, x, y) { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, dSeg([x, y], P[i], P[(i + 1) % P.length])); return m }
// 손님 금지 칸(진행자_결과 3-5 끝 줄)
const zone = id => { const k = FL.zoneIDs.indexOf(id); return k < 0 ? null : FL.zones[k][2][0] };
const BAN = [
  ['바 뒤쪽', [...V5.objs.filter(o => o.kind === 'zone' && o.room === '바 직원 자리' && o.box).map(o => box(o.box)), box([65.95, 60.7, 75.99, 61.6]), box([74.85, 60.45, 75.99, 60.7]), box([67.9, 61.6, 75.99, 61.65]), box([67.9, 61.65, 72.0, 63.8]), box([72.0, 61.65, 75.99, 62.6])]],
  ['카페 뒤쪽', [...(V5.objs.filter(o => o.kind === 'zone' && o.room === '카페 직원 자리' && o.box).map(o => box(o.box)) || []), box([18.4, 62.6, 24.0, 63.8])].filter(Boolean)],
  ['주방 1', [zone('16F-15')].filter(Boolean)], ['휴게(동)', [zone('16F-05')].filter(Boolean)], ['휴게(서)', [zone('16F-09')].filter(Boolean)]];
const STAIRS = FL.cores.filter(c => c[0] === 'stair' || (c[0] === 'vest' && /부속실|승강장/.test(c[2]))).map(c => c[3]);
const SPAWN = FL.cores.filter(c => c[0] === 'ev' || c[0] === 'stair' || c[0] === 'vest' || (c[0] === 'shaft' && /화물/.test(c[2]))).map(c => c[3]);
const nearSpawn = (x, y) => SPAWN.some(P => dPoly(P, [x, y]) < 2.5);
const REST = [zone('16F-05'), zone('16F-09')].filter(Boolean);
const RAD = { tray: .32, wheelchair: .4, stroller: .35, child: .2, adult: .25 };

// ---------- 엔진 ----------
function SIMclock(startMin) { let t = 0; return { adv(dt) { t += dt }, get t() { return t }, now: () => (startMin * 60 + t) * 1000 } }
function loadEngine() {
  if (SELF) return selfEngine;
  if (!ENGINE || ENGINE === 'a24') return a24Engine;
  const p = path.resolve(ENGINE); globalThis.window = globalThis;
  let m = null; try { m = require(p) } catch (e) { console.log('엔진 require 실패, 브라우저 꼴로 다시 읽음:', e.message.slice(0, 120)); }
  if (!m || !m.create) { (0, eval)(fs.readFileSync(p, 'utf8')); m = globalThis.A25_16F }
  if (!m || !m.create) { console.log('엔진에서 create를 못 찾음(엔진 계약 참고)'); process.exit(2) }
  return m;
}
// a24: 16층 사람 = packs/people.js byFloor21['16F'](직원 3명, 길이 0 = 제자리). 규칙 0줄 → 검사표 줄 모두 '안 일어남'이 정상.
const a24Engine = { create() {
  const s = fs.readFileSync(path.join(ROOT, 'lab/gpt', PAN, 'packs/people.js'), 'utf8'); const i = s.indexOf('const byFloor21=') + 16;
  let depth = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') depth++; else if (s[j] === '}' && --depth === 0) break }
  const rows = (JSON.parse(s.slice(i, j + 1))['16F'] || []);
  return { tick() {}, flush(ad) { rows.forEach((r, k) => { ad.setPose(k, r[1], r[2], r[3], r[6]); ad.setWalk(k, 0, 0) }); ad.flush() },
    who: () => ({ role: 'staff', kind: 'adult', state: 'work' }), onRule() {}, n: rows.length } } };

// 가짜 엔진(--selftest): 일부러 잘못을 넣고 검사기가 다 잡는지 봄
const selfEngine = { create(o) {
  // 손님 6명이 카페 창가 통로 안 고리(x 6~18, y 58.85·59.45 두 줄)를 같은 속도로 4.2 m 간격으로 돎 → 원래 잘못 0
  const cbs = []; let t = 0, fired = false; const dirty = !o.clean, LEN = 25.2;
  const P = []; for (let k = 0; k < 6; k++) P.push({ s: k * 4.2, v: .8, over: null, st: 'walk' });
  const at = s => { s = ((s % LEN) + LEN) % LEN; if (s < 12) return [6 + s, 59.45]; if (s < 12.6) return [18, 59.45 - (s - 12)]; if (s < 24.6) return [18 - (s - 12.6), 58.85]; return [6, 58.85 + (s - 24.6)] };
  return { tick(dt) { t += dt; for (const p of P) { p.s += p.v * dt; p.over = null }
      if (!fired && t > 5) { fired = true; for (const r of RULES) if (r.id !== 'K5' && !r.win) cbs.forEach(c => c(r.id, 0)); if (dirty && WIN.has('B2')) cbs.forEach(c => c('B2', 0)) }  // B2(14:30~15:00)를 10:00에 = 시간대 밖
      if (!dirty) return;
      if (t > 100 && t < 101) P[1].over = (() => { const q = at(P[0].s); return [q[0] + .1, q[1]] })();   // 겹침(+순간이동)
      if (t > 200 && t < 240) P[2].s -= P[2].v * dt;                                                    // 막힘: 걷기 상태인데 제자리
      if (t > 300 && t < 300.3) P[3].over = [69, 62.8];                                                  // 손님이 바 주방에
    },
    flush(ad) { P.forEach((p, k) => { const q = p.over || at(p.s); ad.setPose(k, 260 + q[0], 68.3, 18 - q[1], 0); ad.setWalk(k, p.v, 0) }); ad.flush() },
    who: k => ({ role: 'guest', kind: 'adult', state: P[k].st }), onRule: cb => cbs.push(cb), force: r => cbs.forEach(c => c(r, 0)) } } };

// ---------- 기록 어댑터(7메서드) ----------
function recorder() { const cur = new Map(), pend = new Map(); let frames = 0, dup = 0;
  return { cur, get frames() { return frames }, get dup() { return dup },
    attach() {}, setDoor() {}, setDrive() {}, dispose() {},
    setPose(id, x, y, z, yaw) { if (pend.has(id)) dup++; const q = x > 150 ? [x - 260, 18 - z] : [x, z]; const o = pend.get(id) || { sp: 0 }; o.x = q[0]; o.y = q[1]; pend.set(id, o) },
    setWalk(id, sp) { const o = pend.get(id) || {}; o.sp = sp; pend.set(id, o) },
    flush() { cur.clear(); for (const [k, v] of pend) if (v.x !== undefined) cur.set(k, v); pend.clear(); frames++ } } }

// ---------- 한 번 돌리기 ----------
const hhmm = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m };
function runOnce({ seed, start, secs, forceAt = null, forceRule = null, evacAt = null, label, clean = false }) {
  const M = loadEngine(), clk = SIMclock(hhmm(start)); globalThis.SIM = { now: clk.now };
  const E = M.create({ seed, start, v5: V5, floor: FL, SIM: globalThis.SIM, clean });
  const ad = recorder(), fires = [], X = []; let nX = 0;
    const bad = (what, id, p) => { nX++; if (X.length < 40) X.push(`${label} ${fmt(clk.t, start)} · ${what}${id != null ? ' · 사람 ' + id : ''}${p ? ` (${p.x.toFixed(2)},${p.y.toFixed(2)})` : ''}`) };
  const st = new Map(); // id → {px,py,mt(마지막으로 움직인 시각),mx,my,rest(쉬며 걸은 초),work(일한 초)}
  const C = { overlap: 0, wall: 0, solid: 0, ban: 0, tele: 0, spawn: 0, stuck: 0, restWalk: 0, noBreak: 0, dup: 0, win: 0 };
  const seenStuck = new Set();
  if (E.onRule) E.onRule((r, who) => { fires.push([r, who, clk.t]); const w = WIN.get(r); const m = hhmm(start) + clk.t / 60;
    if (w && forceAt == null && evacAt == null && (m < w[0] || m > w[1])) { C.win++; bad(`시간대 밖 ${r}(${fmt(clk.t, start)}, 맞는 때 ${String(Math.floor(w[0] / 60)).padStart(2, '0')}:${String(w[0] % 60).padStart(2, '0')}~${String(Math.floor(w[1] / 60)).padStart(2, '0')}:${String(w[1] % 60).padStart(2, '0')})`, who) } });
  let evac = null; const every = Math.max(1, Math.round(CHK / TICK)), steps = Math.round(secs / TICK);
  let prev = new Map();
  for (let k = 0; k < steps; k++) {
    if (forceAt != null && Math.abs(clk.t - forceAt) < TICK / 2 && E.force) E.force(forceRule);
    if (evacAt != null && Math.abs(clk.t - evacAt) < TICK / 2) { if (E.force) { E.force('J2'); evac = { t: clk.t, guests: new Map(), done: new Set() } } }
    E.tick(TICK); clk.adv(TICK);
    if (k % every) continue;
    E.flush(ad); if (ad.dup) C.dup = ad.dup;
    const now = clk.t, cur = ad.cur;
    // 생김·사라짐·순간이동
    for (const [id, p] of cur) { const q = prev.get(id);
      if (!q) { if (k > every && !nearSpawn(p.x, p.y)) { C.spawn++; bad('엉뚱한 곳에서 생김', id, p) } }
      else if (Math.hypot(p.x - q.x, p.y - q.y) > 1.0) { C.tele++; bad(`순간이동 ${Math.hypot(p.x - q.x, p.y - q.y).toFixed(1)} m`, id, p) }
      else for (const [a, b] of WALLS) if (segX([q.x, q.y], [p.x, p.y], a, b)) { C.wall++; bad('벽 통과', id, p); break } }
    for (const [id, q] of prev) if (!cur.has(id) && !nearSpawn(q.x, q.y) && !(evac && inAny(STAIRS.map(P => P), q.x, q.y))) { C.spawn++; bad('엉뚱한 곳에서 사라짐', id, q) }
    // 사람마다
    const list = [];
    for (const [id, p] of cur) {
      const w = E.who ? (E.who(id) || {}) : {}, role = w.role || 'guest', state = w.state || (p.sp > .05 ? 'walk' : 'idle');
      const s = st.get(id) || { mx: p.x, my: p.y, mt: now, rest: 0, work: 0 }; st.set(id, s);
      if (Math.hypot(p.x - s.mx, p.y - s.my) >= .1) { s.mx = p.x; s.my = p.y; s.mt = now }
      const wants = state === 'walk' || (!w.state && p.sp > .05);
      if (wants && now - s.mt > 30 && !seenStuck.has(id)) { seenStuck.add(id); C.stuck++; bad('30초 넘게 막힘', id, p) }
      if (!wants) s.mt = now;
      if (wants && inSolid(p.x, p.y)) { C.solid++; bad(`가구 속 걸음(${inSolid(p.x, p.y).lab})`, id, p) }
      if (role === 'guest') for (const [nm, PS] of BAN) if (inAny(PS, p.x, p.y)) { C.ban++; bad(`손님 금지 칸(${nm})`, id, p); break }
      if (role === 'staff') { if (state === 'rest') { s.work = 0; s.rest = wants ? s.rest + CHK : 0; if (s.rest > 60 && !s.rw) { s.rw = 1; C.restWalk++; bad('쉬는 중 60초 넘게 서성임', id, p) } } else { s.work += CHK; if (s.work > 300 * 60 && !s.nb) { s.nb = 1; C.noBreak++; bad('5시간 넘게 쉬기 없음', id, p) } } }
      if (state !== 'sit') list.push([id, p, RAD[w.kind] || .25]);
      if (evac && role === 'guest') { if (!evac.guests.has(id)) evac.guests.set(id, null); if (evac.guests.get(id) == null && STAIRS.some(P => dPoly(P, [p.x, p.y]) < .6)) evac.guests.set(id, now - evac.t) }
    }
    if (evac) for (const id of evac.guests.keys()) if (!cur.has(id) && evac.guests.get(id) == null) { const q = prev.get(id); if (q && STAIRS.some(P => dPoly(P, [q.x, q.y]) < 1.5)) evac.guests.set(id, now - evac.t) }
    // 몸 겹침(칸 나눠 찾기)
    const grid = new Map(); for (const e of list) { const key = Math.floor(e[1].x) + ',' + Math.floor(e[1].y); (grid.get(key) || grid.set(key, []).get(key)).push(e) }
    for (const e of list) { const gx = Math.floor(e[1].x), gy = Math.floor(e[1].y);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const f of grid.get((gx + dx) + ',' + (gy + dy)) || []) {
        if (f[0] <= e[0]) continue; const d = Math.hypot(e[1].x - f[1].x, e[1].y - f[1].y); if (d < e[2] + f[2] - .02) { C.overlap++; bad(`몸 겹침 ${e[0]}·${f[0]} (${d.toFixed(2)} m)`, null, e[1]) } } }
    prev = new Map([...cur].map(([k, v]) => [k, { x: v.x, y: v.y }]));
  }
  let evacR = null;
  if (evac) { const late = [...evac.guests].filter(([, t]) => t == null || t > 180); evacR = { guests: evac.guests.size, late: late.length, max: Math.max(0, ...[...evac.guests.values()].filter(v => v != null)) };
    if (late.length) bad(`비상 J2: 손님 ${late.length}명이 3분 안에 피난 계단에 못 닿음`) }
  return { C, nX, X, fires, evacR, people: st.size, frames: ad.frames, hasForce: !!E.force, hasRule: !!E.onRule, hasWho: !!E.who };
}
const fmt = (t, start) => { const m = hhmm(start) + t / 60; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}:${String(Math.floor((t % 60))).padStart(2, '0')}` };

// ---------- 본 실행 ----------
const t0 = Date.now(); const out = { 판: PAN, engine: SELF ? 'selftest' : (ENGINE || 'a24'), runs: [], rules: {}, X: [] };
const nat = new Map(RULES.map(r => [r.id, 0]));
const secs = SELF ? 600 : HOURS * 3600;
let first = null, cleanX = null;
if (SELF) { const c = runOnce({ seed: 1, start: '10:00', secs, label: '자체 시험(잘못 없음)', clean: true }); cleanX = c.nX; console.log(`자체 시험 — 잘못 없는 가짜 엔진: X ${c.nX}` + (c.nX ? ' ← 0이어야 함: ' + c.X.slice(0, 3).join(' / ') : '')) }
for (let i = 0; i < (SELF ? 1 : RUNS); i++) {
  const start = STARTS[i % STARTS.length], seed = i + 1, label = `시드 ${seed}·${start}`;
  const r = runOnce({ seed, start, secs, label }); r.fires.forEach(([id]) => nat.set(id, (nat.get(id) || 0) + 1));
  out.runs.push({ seed, start, 사람: r.people, 틀: r.frames, ...r.C }); out.X.push(...r.X); if (!first) first = r;
  console.log(`${label} · ${(secs / 3600).toFixed(1)}시간 · 사람 ${r.people} · 일어난 줄 ${new Set(r.fires.map(f => f[0])).size} · 겹침 ${r.C.overlap} 막힘 ${r.C.stuck} 벽 ${r.C.wall} 가구 ${r.C.solid} 금지칸 ${r.C.ban} 순간이동 ${r.C.tele} 생김/사라짐 ${r.C.spawn} 쉬며서성 ${r.C.restWalk} 쉬기없음 ${r.C.noBreak} id두번 ${r.C.dup}`);
}
// 강제 발생 시험(자연히 안 일어난 줄)
const forced = new Map();
if (!NOFORCE && first && first.hasForce) for (const r of RULES) { if (nat.get(r.id)) continue;
  const q = runOnce({ seed: 99, start: /마감|마지막|퇴근|닫/.test(r.what) ? '22:00' : '12:30', secs: SELF ? 120 : 660, forceAt: 60, forceRule: r.id, label: `강제 ${r.id}` });
  out.X.push(...q.X.filter(x => !/^강제/.test(x) || true).slice(0, 3));
  forced.set(r.id, q.fires.some(f => f[0] === r.id)) }
// 비상 J2(시드 2개, 점심 붐빌 때)
const evacs = [];
if (!NOEVAC && first && first.hasForce && !SELF) for (const seed of [1, 2]) { const r = runOnce({ seed, start: '12:00', secs: 30 * 60 + 240, evacAt: 30 * 60, label: `비상 J2 시드 ${seed}` }); evacs.push(r.evacR); out.X.push(...r.X) }

let rX = 0;
for (const r of RULES) { const n = nat.get(r.id) || 0, f = forced.get(r.id); const s = n ? `자연 ${n}번` : f ? '강제로만 일어남' : (first && first.hasForce && !NOFORCE ? 'X 안 일어남(강제해도)' : 'X 안 일어남'); if (!n && !f) rX++; out.rules[r.id] = s }
console.log(`\n== 16층 동작 검사(${out.engine}, ${PAN}, 기준 ${path.basename(V5F)}) — ${((Date.now() - t0) / 1000).toFixed(1)}초`);
if (first && !first.hasRule) console.log('  ※ 엔진에 onRule 없음 → 85줄은 셀 수 없음(모두 X)');
if (first && !first.hasWho) console.log('  ※ 엔진에 who 없음 → 손님/직원 구분 못 함(모두 손님으로 봄), 걷기 판단은 setWalk 속도로');
console.log(`① 검사표 ${NR}줄(회의 ${N85} + 더 넣은 ${NR - N85}): 일어남 ${NR - rX} · 안 일어남 ${rX}` + (rX ? ' — ' + RULES.filter(r => !nat.get(r.id) && !forced.get(r.id)).map(r => r.id).join(' ') : ''));
const sum = k => out.runs.reduce((a, r) => a + r[k], 0);
console.log(`시간대 밖에서 일어남 ${sum('win')}(시간대 있는 줄 ${WIN.size}개)`);
console.log(`② 30초 넘게 막힘 ${sum('stuck')} · ③ 쉬기 없음 ${sum('noBreak')}${DAY ? '' : '(2시간 실행이라 못 잡음 — --day로)'} · ④ 쉬며 서성임 ${sum('restWalk')}`);
console.log(`⑤ 비상 J2: ` + (evacs.length ? evacs.map((e, i) => `시드 ${i + 1} 손님 ${e.guests}명 중 3분 넘음 ${e.late}명(가장 늦게 ${e.max.toFixed(0)}초)`).join(' / ') : '안 함(엔진에 force 없음 또는 --no-evac)'));
console.log(`그 밖: 겹침 ${sum('overlap')} · 벽 통과 ${sum('wall')} · 가구 속 ${sum('solid')} · 손님 금지 칸 ${sum('ban')} · 순간이동 ${sum('tele')} · 엉뚱한 생김/사라짐 ${sum('spawn')} · 같은 틀 id 두 번 ${sum('dup')}`);
for (const x of out.X.slice(0, 15)) console.log('  X', x);
const total = rX + ['stuck', 'noBreak', 'restWalk', 'overlap', 'wall', 'solid', 'ban', 'tele', 'spawn', 'dup', 'win'].reduce((a, k) => a + sum(k), 0) + evacs.reduce((a, e) => a + (e.late ? 1 : 0), 0);
if (JOUT) fs.writeFileSync(JOUT, JSON.stringify({ ...out, evacs }, null, 1));
if (SELF) { // 넣은 잘못을 다 잡았나
  const want = { clean0: cleanX === 0, overlap: sum('overlap') > 0, stuck: sum('stuck') > 0, ban: sum('ban') > 0, tele: sum('tele') > 0, rulesAll: rX === 0 && forced.get('K5') === true && (nat.get('K5') || 0) === 0, win: sum('win') > 0 };
  const okAll = Object.values(want).every(Boolean); console.log('\n자체 시험:', JSON.stringify(want), okAll ? '→ 통과(검사기가 넣은 잘못을 다 잡음)' : '→ 실패'); process.exit(okAll ? 0 : 1) }
console.log(`\n합계 X ${total}`); process.exit(total ? 1 : 0);
