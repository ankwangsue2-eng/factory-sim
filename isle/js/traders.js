// 상인 수레 (meet/뽑기/사람들.md 1등 안의 ①). 스위치 ISLE.FOLK === true 일 때만. 19판부터 기본 켬
// 평화인 이웃마다 하나, 장사 길·동맹이면 둘. 돈은 이미 벌이(world.js income)에 들어 있는 몫을 보여 주기만 함: 더하지 않음, 저장(S)도 안 바꿈, 게임 난수도 안 씀
// map.js 가 부름: draw(L, K) 마을 크기, isle(K) 섬 크기, tap(x,y,dpr) 누름(맞으면 true). K = 지도 도구 묶음
(function (root) {
  'use strict';
  const ISLE = root.ISLE = root.ISLE || {}, doc = root.document, W = () => ISLE.World, J = (w, a, b) => ISLE.josa(w, a, b);
  if (ISLE.FOLK == null) ISLE.FOLK = true; // 19판부터 켬
  const on = () => ISLE.FOLK === true, LOOP = 50; // 한 번 오가는 데 1배로 50초(두 해 반)
  const NAME = ['짐 썰매', '나귀 짐', '천막 수레', '큰 천막 수레', '김 수레', '짐차', '짐차'], BOAT = ['뗏목', '노 젓는 배', '돛단배', '큰 돛배', '증기선', '짐배', '큰 짐배'], YEARS = 2.5;
  let R = [], RS = null, sig = '', next = 0, hits = [], sel = null, stop = [], pics = new Map(), wait = [];
  const nat = (S, i) => S.nations.find(n => n.id === i), mine = S => S.player >= 0 ? nat(S, S.player) : null, rel = (S, a, b) => W().rel(S, a, b).state, good = s => s === 'peace' || s === 'trade' || s === 'ally';
  // 이 이웃과 오가는 돈: 지금 벌이에서 전쟁일 때의 벌이를 뺀 것
  function money(S, n, x) { const r = W().rel(S, n.id, x), k = r.state; if (k === 'war') return 0; const a = W().income(S, n.id); let b = a; try { r.state = 'war'; b = W().income(S, n.id); } finally { r.state = k; } return Math.max(0, a - b); }
  // ── 길 찾기: 땅은 길·마을 먼저, 없으면 들로. 바다는 두 마을 가까운 물에서 물로. 한 화면에 하나씩만 찾음
  function way(S, K, q) {
    const A = S.cities[q.a], B = S.cities[q.b], w = K.W, e = B.y * w + B.x; if (!A || !B) return null;
    if (!q.sea) { const C = new Set(S.cities.map(c => c.y * w + c.x)), rd = i => K.rd(i % w, i / w | 0) > 0 || C.has(i) || K.ground(i) && ( Math.hypot(i % w - A.x, (i / w | 0) - A.y) < 2.5 || Math.hypot(i % w - B.x, (i / w | 0) - B.y) < 2.5);
      return K.bfs(A.x, A.y, rd, i => i === e, 9000) || K.bfs(A.x, A.y, i => rd(i) || K.ground(i), i => i === e, 9000); }
    // 뱃길: 가장 가까운 두 마을이 바닷가가 아니거나 물이 안 이어지면, 두 나라의 바닷가 마을 가운데 가까운 짝을 차례로 다섯까지
    const sea = (A, B) => { const s = K.shore(A), t = K.shore(B); return s && t ? K.bfs(s[0], s[1], K.water, i => i === t[1] * w + t[0], w * K.H) : null; }, p = sea(A, B); if (p) return p;
    // 물길 번호: 이어진 물마다 하나(호수와 바다를 가림). 마을 세 칸 안의 물 가운데 번호가 같은 짝만 봄
    const N = w * K.H, id = new Int32Array(N); let no = 0; for (let i = 0; i < N; i++) { if (id[i] || !K.water(i)) continue; const l = [i]; id[i] = ++no; for (let h = 0; h < l.length; h++) { const x = l[h] % w, y = l[h] / w | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b, z = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < K.H && !id[z] && K.water(z)) { id[z] = no; l.push(z); } } } }
    const near = (c, far) => { const m = new Map(); for (let r = 1; r < far; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = c.x + a, Y = c.y + b; if (Math.max(Math.abs(a), Math.abs(b)) !== r || X < 0 || Y < 0 || X >= w || Y >= K.H) continue; const z = id[Y * w + X]; if (z && !m.has(z)) m.set(z, [X, Y]); } return m; }, of = (n, far) => S.cities.filter(c => c.nation === n && !c.ruined).map(c => [c, near(c, far)]).filter(q => q[1].size);
    for (const far of [4, 16]) { const L = [], BB = of(B.nation, far); for (const [a, m] of of(A.nation, far)) for (const [b, k] of BB) for (const [z, s] of m) if (k.has(z)) L.push([Math.hypot(a.x - b.x, a.y - b.y), a, b, s, k.get(z)]); L.sort((x, y) => x[0] - y[0] || x[1].id - y[1].id || x[2].id - y[2].id);
    for (const [, a, b, s, t] of L.slice(0, 3)) { const z = K.bfs(s[0], s[1], K.water, i => i === t[1] * w + t[0], N); if (z) { q.a = a.id; q.b = b.id; return z; } } } return null; // 세 칸 안에 바다가 없는 안쪽 나라는 열다섯 칸 안의 가장 가까운 바닷가에서 배를 탐
  }
  function plan(S, K) {
    const n = mine(S); if (!n || !n.alive) { R = []; return; }
    const now = n.nb.filter(o => { const m = nat(S, o); return m && m.alive; }).map(o => [o, rel(S, n.id, o)]), z = S.player + '|' + now.join(';') + '|' + S.cities.filter(c => c.nation === n.id && !c.ruined).length + '|' + (S.cities.length) + '|' + n.era; if (RS !== S) { R = []; RS = S; sig = ''; stop = []; wait = []; close(); } if (z === sig) return; sig = z;
    const old = R; for (const r of old) { const s = now.find(q => q[0] === r.n); if (s && s[1] === 'war' && r.p && !stop.some(q => q.n === r.n)) stop.push({ n: r.n, p: r.p, t: 30 }); } stop = stop.filter(q => { const s = now.find(u => u[0] === q.n); return s && s[1] === 'war'; });
    R = []; wait = []; let k = 0; for (const [o, s] of now) { if (!good(s)) continue; const d = W().dist(S, n.id, o); if (d.a < 0) continue; const was = old.filter(r => r.n === o && r.a0 === d.a && r.b0 === d.b); for (let i = 0; i < (s === 'peace' ? 1 : 2); i++) { const r = was[i] || { n: o, i, a: d.a, b: d.b, a0: d.a, b0: d.b, sea: d.sea, u: ((k * .37 + i * .5) % 1), p: null }; r.s = s; R.push(r); if (!r.p) wait.push(r); } k++; }
    if (sel && !R.includes(sel)) close();
  }
  // ── 그림: 나라 색으로 물들인 것을 한 번만 만듦
  function pic(e, sea, f, col) { const k = [e, sea, f, col].join(); if (pics.has(k)) return pics.get(k); const im = ISLE.IMG && ISLE.IMG[(sea ? 'merw_' : 'mer_') + e + '_' + f]; if (!im) return null; let c = im; try { c = ISLE.ART.recolor ? ISLE.ART.recolor(im, col) || im : im; } catch (z) { c = im; }
    const o = doc.createElement('canvas'); o.width = 48; o.height = 36; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#1c1422'; for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(c, x, 4 + y); g.globalCompositeOperation = 'source-in'; g.fillRect(0, 0, 48, 36); g.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 4); // 어두운 테 하나: 눈밭과 들 어디서나 또렷하게
    if (!sea && (e === 1 || e === 3)) { g.fillStyle = '#1c1422'; g.fillRect(23, 0, 1, 9); g.fillRect(24, 0, 8, 6); g.fillStyle = col; g.fillRect(24, 1, 7, 4); } pics.set(k, o); return o; }
  const pos = r => { const u = r.u % 1; return u < .46 ? [u / .46, 1] : u < .5 ? [1, 0] : u < .96 ? [1 - (u - .5) / .46, -1] : [0, 0]; }; // [길 위 자리 0~1, 가는 1 · 오는 -1 · 마을 안 0]
  function step(S, K) { // 시간이 흐를 때만. 같은 쪽으로 가는 둘이 가까우면 뒤의 것이 기다림
    plan(S, K); if (wait.length && K.now > next) { next = K.now + .25; const r = wait.shift(); const o = R.find(q => q !== r && q.p && q.a0 === r.a0 && q.b0 === r.b0); if (o) { r.p = o.p; r.a = o.a; r.b = o.b; } else r.p = way(S, K, r); }
    for (const q of stop) q.t -= K.dt; if (!K.dt) return;
    for (const r of R) { if (!r.p) continue; const [v, d] = pos(r); r.hold = false; if (d && r.at) for (const o of R) if (o !== r && o.at && o.d === d && !o.hold && Math.hypot(o.at[0] - r.at[0], o.at[1] - r.at[1]) < 34 && (o.u % 1 > r.u % 1 || o.u === r.u && o.n > r.n)) { r.hold = true; break; } if (!r.hold) r.u = (r.u + K.dt / LOOP) % 1; }
  }
  function place(r, K) { const [v, d] = pos(r); r.d = d; if (!r.p || !d) { r.at = null; return null; } const q = K.spot(r.p, v * (r.p.length - 1)), L = Math.hypot(q[2], q[3]) || 1, off = 13 * d; r.at = [q[0] - q[3] / L * off, q[1] + q[2] / L * off * .8, q[2] * d]; return r.at; } // 가는 수레와 오는 수레는 길의 서로 다른 쪽
  const dots = new WeakMap(); // 점선 자리는 3초에 한 번만 다시 셈
  function line(K, p, bad) { const g = K.g, s = Math.max(1, Math.round(K.isle ? K.dpr : K.Z * .8)); let o = dots.get(p); if (!o || o.isle !== K.isle || K.now - o.t > 3 || K.now < o.t) { const l = []; let acc = 0, was = null; for (let i = 0; i <= (p.length - 1) * 4; i++) { const q = K.spot(p, i / 4); if (was) acc += Math.hypot(q[0] - was[0], q[1] - was[1]); was = q; if (acc < (K.isle ? 20 : 13)) continue; acc = 0; if (K.isle || !K.inTown(q[0], q[1], 0)) l.push([q[0], q[1]]); } o = { l, isle: K.isle, t: K.now }; dots.set(p, o); }
    for (const q of o.l) { if (!K.inV(q[0], q[1], 4)) continue; const x = K.sx(q[0]), y = K.sy(q[1]); g.fillStyle = '#2a1e28'; g.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s); g.fillStyle = bad ? '#e0503a' : '#ffe48a'; g.fillRect(x - s, y - s, 2 * s, 2 * s); } }
  function run(K, put) {
    const S = ISLE.S; hits = []; if (!on() || !S || !(S.player >= 0)) { close(); return; } step(S, K); const n = mine(S); if (!n) return; const seen = new Set();
    for (const r of R) if (r.p && !seen.has(r.p)) { seen.add(r.p); line(K, r.p); } for (const q of stop) if (q.t > 0) { line(K, q.p, true); const m = K.spot(q.p, (q.p.length - 1) / 2), c = ISLE.IMG.rmk_cut; if (c) put(c, m[0], m[1], m[1] + 4, 1, false); hits.push([K.sx(m[0]), K.sy(m[1]), { cut: q.n }]); }
    for (const r of R) { const a = place(r, K); if (!a || !K.inV(a[0], a[1], 30) || !K.isle && K.inTown(a[0], a[1] - 4, 4)) continue; const c = pic(Math.max(0, Math.min(6, n.era | 0)), r.sea ? 1 : 0, K.dt && Math.floor(K.now * 4) & 1 ? 'r2' : 'r1', n.color); if (!c) continue; put(c, a[0], a[1] + 4, a[1] + 2, K.isle ? .6 : .8, a[2] < 0); hits.push([K.sx(a[0]), K.sy(a[1] - 6), r]); if (r.d < 0 && !K.isle) { const m = ISLE.IMG.rmk_coin; if (m) put(m, a[0], a[1] - 20, a[1] + 2.1, .7, false); } }
  }
  const draw = (L, K) => run(K, (c, x, y, z, k, f) => L.push([z, c, x, y, c.width / 2, c.height, k, f]));
  const isle = K => run(K, (c, x, y, z, k, f) => { const s = K.dpr * k, w = Math.round(c.width * s), h = Math.round(c.height * s), g = K.g; g.save(); g.imageSmoothingEnabled = false; g.translate(K.sx(x), K.sy(y)); if (f) g.scale(-1, 1); g.drawImage(c, -(w >> 1), -h, w, h); g.restore(); });
  // ── 누르면 까닭 줄
  const CSS = '#tdr{position:fixed;left:6px;right:6px;bottom:calc(6px + env(safe-area-inset-bottom));z-index:60;background:var(--paper-lo);border:4px solid #241c20;color:var(--ink);padding:10px;display:flex;gap:11px;align-items:center;font:400 17px/1.35 var(--title)}#tdr canvas{width:96px;height:72px;image-rendering:pixelated;background:#7fae58;border:3px solid #241c20;flex:none}#tdr>div{flex:1;min-width:0}#tdr b{display:block;font-weight:400;font-size:20px}#tdr i{font-style:normal;color:var(--good);display:block}#tdr i.r{color:var(--bad)}#tdr button{width:48px;height:48px;border:3px solid #241c20;background:#575452;color:#fff3dc;font-size:22px;flex:none;align-self:flex-start;padding:0}';
  let box = null; function close() { sel = null; if (box) { box.remove(); box = null; } }
  const num = v => ISLE.fmt ? ISLE.fmt(v) : Math.round(v).toLocaleString('ko-KR');
  function words(S, r) { // 화면에 적는 세 줄. 시험도 이것을 부름
    const n = mine(S); if (r.cut != null) { const m = nat(S, r.cut); return { t: '멈춘 상인 수레', a: '', b: `${J(m.name, '과', '와')} 전쟁이라 오가지 못해요.`, bad: true }; }
    const m = nat(S, r.n), A = S.cities[r.a], B = S.cities[r.b], d = pos(r)[1], v = money(S, n, r.n), c = R.filter(q => q.n === r.n).length, e = Math.max(0, Math.min(6, n.era | 0)); const what = (r.sea ? BOAT : NAME)[e];
    return { t: `${A.name} 상인`, a: d < 0 ? `${m.name}에서 물건을 팔고 돌아와요.` : `${J(what, '으로', '로')} ${B.name}에 가요.`, b: r.s === 'peace' ? `${J(m.name, '과', '와')} 평화라서 생겼어요.` : r.s === 'ally' ? `${J(m.name, '과', '와')} 동맹이라 둘이 다녀요.` : `${J(m.name, '과', '와')} 장사 길을 열어 둘이 다녀요.`, c: v >= 1 ? `이 나라와 오가며 해마다 ${n.era < 1 ? '곡식' : '돈'} ${num(v)}쯤 벌어요.` : '', each: v / c * YEARS };
  }
  function open(r) {
    const S = ISLE.S; close(); sel = r.cut != null ? null : r; if (!doc.getElementById('tdrcss')) { const s = doc.createElement('style'); s.id = 'tdrcss'; s.textContent = CSS; doc.head.append(s); } const o = words(S, r), n = mine(S), el = (t, x, c) => { const z = doc.createElement(t); if (c) z.className = c; z.textContent = x; return z; };
    box = doc.createElement('div'); box.id = 'tdr'; const cv = doc.createElement('canvas'); cv.width = 48; cv.height = 36; const p = pic(Math.max(0, Math.min(6, n.era | 0)), r.sea ? 1 : 0, 'r1', n.color); if (p) cv.getContext('2d').drawImage(p, 0, 0); const t = doc.createElement('div'); t.append(el('b', o.t)); if (o.a) t.append(el('span', o.a)); t.append(el('i', o.b, o.bad ? 'r' : '')); if (o.c) t.append(el('span', o.c)); const x = el('button', '✕'); x.setAttribute('aria-label', '닫기'); x.onclick = close; box.append(cv, t, x); doc.body.append(box);
  }
  function tap(px, py, dpr) { if (!on()) return false; let b = null, d = 26 * dpr; for (const q of hits) { const e = Math.hypot(q[0] - px, q[1] - py); if (e < d) d = e, b = q[2]; } const had = !!box; if (b) { open(b); return true; } if (had) { close(); return true; } return false; }
  ISLE.Traders = { on, draw, isle, tap, close, money, words, routes: () => R, stops: () => stop, spots: () => hits, LOOP };
})(typeof window !== 'undefined' ? window : globalThis);
