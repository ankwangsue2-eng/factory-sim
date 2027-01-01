// ISLE.Claim — 지도 위 자원 자리를 먼저 차지하기 (화면은 claim_ui.js). meet/자원/선점_결론.md
//  스위치 ISLE.CLAIM 이 true 일 때만(19판부터 기본 켬). 캐는 곳(mines.js)과 한 몸: 차지 = 그 마을의 c.mines 에 자리 번호 s 가 붙은 것. 돈·덤·깊이 파기·다 캠은 모두 mines.js 셈.
//  자리 자체는 저장하지 않음(바탕 땅 S.base·S.ore 에서 늘 같은 자리가 나옴). 저장에 더해지는 것: m.s 자리 번호(-1 = 자리 없는 옛 것), m.w 나눠 쓰는 나라, n.eye 이웃이 노리는 자리. 난수 안 씀.
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, T = ISLE.T, M = () => ISLE.Mines, W = () => ISLE.World, J = (w, a, b) => ISLE.josa(w, a, b), num = v => Math.round(v).toLocaleString('ko');
  if (ISLE.CLAIM == null) ISLE.CLAIM = true; /* 19판부터 켬 */ const on = () => ISLE.CLAIM === true && !!M() && M().on();
  const C = { grid: 5, near: 5, far: 8, eye: 3, buy: 2, share: 1, part: .4, like: 20 }; // 자리 촘촘함(칸), 마을이 닿는 거리(칸) = near + 마을 단계(끝 far), 몇 해 앞서 노림을 알리나, 사는 값·나눠 쓰는 값(짓는 값의 몇 배), 나눠 쓰는 몫, 나눠 쓸 사이
  const rock = [T.HILL, T.MOUNT], wood = [T.FOREST], grass = [T.GRASS, T.FARM], snow = [T.SNOW], bog = [T.SWAMP];
  const ON = { stone: rock, copper: rock, iron: rock, gold: rock, silver: rock, gem: rock, coal: rock.concat(wood), spa: rock.concat(snow), hunt: wood, honey: wood, wood, charcoal: wood, silk: wood.concat(grass), rubber: wood.concat(bog), fur: snow, herb: bog.concat(wood), gas: bog, oil: [T.SAND, T.SWAMP, T.GRASS], rare: [T.MOUNT, T.HILL, T.SAND], solar: [T.SAND, T.GRASS] }, COAST = { fish: 1, salt: 1, wind: 1 }, RIV = { clay: 1, panning: 1, hydro: 1 }, ERAW = [3.6, 1.1, 1, .9, .8, .8, .6];
  const hash = (a, b) => { let h = Math.imul(a + 11, 374761393) ^ Math.imul(b + 29, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
  // ── 자리. [{i 번호, k 무엇, x, y}] 섬마다 한 번 셈
  let base = null, LIST = []; function spots(S) {
    if (base === S.base) return LIST; base = S.base; LIST = []; const w = ISLE.W, h = ISLE.H, K = M().KIND, sea = (x, y) => { const b = S.base[y * w + x]; return b === T.SEA || b === T.DEEP; }, B = [], g = C.grid;
    for (let Y = 1; Y < h - 1; Y += g) for (let X = 1; X < w - 1; X += g) { const o = M().land(S, { id: 'r', x: Math.min(w - 2, X + (g >> 1)), y: Math.min(h - 2, Y + (g >> 1)) }), at = {}; let any = false; const ks = Object.keys(K).filter(k => K[k][5](o)); if (!ks.length) continue;
      for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const x = X + i, y = Y + j; if (x >= w - 1 || y >= h - 1) continue; const q = y * w + x, b = S.base[q], wet = sea(x, y), by = sea(x - 1, y) || sea(x + 1, y) || sea(x, y - 1) || sea(x, y + 1), riv = S.river && S.river[q], nr = S.river && (S.river[q - 1] || S.river[q + 1] || S.river[q - w] || S.river[q + w]), r = hash(x, y); if (riv) continue;
        for (const k of ks) { if (k === 'pearl' ? !(wet && (!sea(x - 1, y) || !sea(x + 1, y) || !sea(x, y - 1) || !sea(x, y + 1))) : wet || !(COAST[k] ? by : RIV[k] ? nr : (ON[k] || grass).includes(b))) continue; if (!at[k] || r < at[k][2]) at[k] = [x, y, r]; any = true; } }
      if (any) B.push([hash(X, Y + 7), at]); }
    const cnt = {}; for (const [, at] of B.sort((a, b) => a[0] - b[0])) { let best = null, v = 1e9; for (const k in at) { const q = ((cnt[k] || 0) + 1) / ERAW[K[k][1]] * (LIST.some(z => z.k === k && Math.hypot(z.x - at[k][0], z.y - at[k][1]) < 9) ? 4 : 1); /* 같은 것이 나란히 있지 않게 */ if (q < v) { v = q; best = k; } } if (LIST.some(q => Math.abs(q.x - at[best][0]) < 3 && Math.abs(q.y - at[best][1]) < 2)) continue; cnt[best] = (cnt[best] || 0) + 1; LIST.push({ i: LIST.length, k: best, x: at[best][0], y: at[best][1] }); }
    return LIST; }
  const reach = c => (ISLE.S.nations[c.nation] || {}).capital === c.id ? C.far : Math.min(C.far, C.near + (c.level || 0)), /* 도읍은 처음부터 끝까지 닿음: 첫 마을에 자리가 하나도 없는 일을 막음 */ dist = (c, q) => Math.hypot(c.x - q.x, c.y - q.y), alive = S => S.cities.filter(c => !c.ruined && c.pop > 0);
  const taken = S => { const m = new Map(); for (const c of S.cities) if (!c.ruined && c.mines) for (const q of c.mines) if (q.s >= 0) m.set(q.s, [c, q]); m.own = alive(S).filter(c => c.nation === S.player); return m; };
  const landOf = (S, q) => { const o = S.owner ? S.owner[q.y * ISLE.W + q.x] : -1; return o >= 0 && S.nations[o] && S.nations[o].alive ? o : -1; };
  // 이 마을이 지금 차지할 수 있는 자리: 무엇 → 가장 가까운 빈 자리. 남의 땅 안은 안 됨, 주인 없는 땅은 먼저 누르는 나라 것
  function free(S, n, c) { const t = taken(S), r = reach(c), m = {}; for (const q of spots(S)) { if (t.has(q.i) || M().KIND[q.k][1] > n.era) continue; const d = dist(c, q); if (d > r) continue; const o = landOf(S, q); if (o >= 0 && o !== n.id) continue; if (!m[q.k] || d < m[q.k].d) m[q.k] = { i: q.i, d }; } return m; }
  const LV = [0, 45, 700, 4500, 26e3, 14e4, 6e5]; // world.js LEVEL 과 같음
  // 자리 하나 보기. st: mine 우리 것 / theirs 남의 것 / open 지금 됨 / far 마을이 더 커야 / none 닿는 마을 없음 / land 남의 땅 / later 시대 / eyed 는 덧붙는 칸
  function info(S, i, T0) {
    const q = spots(S)[i], n = S.nations[S.player], K = q && M().KIND[q.k]; if (!q || !n) return null; const tk = T0 || taken(S), hit = tk.get(i), r = { i, k: q.k, x: q.x, y: q.y, name: K[0], why: K[6], eyed: -1 };
    for (const m of S.nations) if (m.alive && m.eye === i && m.id !== n.id && !hit) r.eyed = m.id;
    if (hit) { const [c, m] = hit; r.town = c.id; r.nation = c.nation; r.m = m; r.st = c.nation === n.id ? 'mine' : 'theirs'; r.share = m.w === n.id; return r; }
    if (K[1] > n.era) return r.st = 'later', r; const o = landOf(S, q); if (o >= 0 && o !== n.id) return r.st = 'land', r.nation = o, r; const near = tk.own.map(c => [c, dist(c, q)]).sort((a, b) => a[1] - b[1]);
    const ok = near.filter(([c, d]) => d <= reach(c)); if (ok.length) { const [c] = ok.sort((a, b) => M().slots(n) - (b[0].mines || []).length - (M().slots(n) - (a[0].mines || []).length) || a[1] - b[1])[0]; r.st = 'open'; r.town = c.id; return r; }
    const g = near.filter(([, d]) => d <= C.far).map(([c, d]) => { const l = Math.ceil(d - C.near); return [c, LV[l] - c.pop, LV[l]]; }).sort((a, b) => a[1] - b[1])[0]; if (g) { r.st = 'far'; r.town = g[0].id; r.need = LV.includes(g[2]) ? g[2] : 0; r.short = Math.max(1, Math.ceil(g[1])); return r; }
    r.st = 'none'; if (near[0]) { r.town = near[0][0].id; r.away = Math.ceil(near[0][1] - C.far); } return r; }
  // 이웃 것을 얻는 길. 사려면 우리 마을이 닿아야 하고, 나눠 쓰기는 사이가 좋아야 함
  function deal(S, i) { const r = info(S, i), n = S.nations[S.player]; if (!r || r.st !== 'theirs') return null; const o = S.nations[r.nation], c = S.cities[r.town], R = W().rel(S, n.id, o.id), like = Math.round(R.like || 0), q = spots(S)[i], yr = M().yearly(S, o, c, r.k, r.m), price = Math.ceil(Math.max(yr, M().yearly(S, n, S.cities[n.capital] || c, r.k)) * M().RULE.back), t = alive(S).filter(z => z.nation === n.id && dist(z, q) <= reach(z)).sort((a, b) => dist(a, q) - dist(b, q))[0], war = R.state === 'war';
    const buy = { cost: price * C.buy, to: t ? t.id : -1, no: war ? '전쟁 중이에요' : like < 0 ? `사이가 나빠서 안 팔아요 (지금 ${sg(like)}, 0부터)` : !t ? '우리 마을이 멀어요' : n.gold < price * C.buy ? `돈이 ${num(Math.ceil(price * C.buy - Math.max(0, n.gold)))} 모자라요` : '' };
    const share = { cost: price * C.share, yr: yr * C.part, no: r.m.w === n.id ? '이미 나눠 써요' : r.m.w >= 0 ? '다른 나라와 나눠 써요' : war ? '전쟁 중이에요' : like < C.like ? `사이가 ${C.like}부터 돼요 (지금 ${sg(like)})` : n.gold < price * C.share ? `돈이 ${num(Math.ceil(price * C.share - Math.max(0, n.gold)))} 모자라요` : '' };
    return { buy, share, like, war, nation: o.id, town: c.id, yr }; }
  const sg = v => v < 0 ? '−' + -v : '' + v, gap = S => S.clock.mode === 'gap' || S.clock.hold ? '세월이 흐르는 동안에는 못 해요.' : '';
  function buy(S, i) { const g = gap(S), d = on() && deal(S, i); if (!d || g) return { ok: false, msg: g || '지금은 못 해요.' }; if (d.buy.no) return { ok: false, msg: d.buy.no + '.' }; const r = info(S, i), a = S.cities[r.town], b = S.cities[d.buy.to], n = S.nations[S.player], o = S.nations[d.nation]; n.gold -= d.buy.cost; o.gold += d.buy.cost; a.mines.splice(a.mines.indexOf(r.m), 1); M().add(S, n, b, r.k, i); Object.assign(b.mines[b.mines.length - 1], { t: r.m.t }, r.m.out ? { out: 1 } : {}, r.m.deep ? { deep: 1 } : {}); o.mb = M().bonus(S, o); n.mb = M().bonus(S, n); ISLE.emit('claim', { k: r.k, s: i, city: b.id, how: 'buy' }); return { ok: true, msg: `${o.name}에서 ${J(r.name, '을', '를')} 샀어요.` }; }
  function share(S, i) { const g = gap(S), d = on() && deal(S, i); if (!d || g) return { ok: false, msg: g || '지금은 못 해요.' }; if (d.share.no) return { ok: false, msg: d.share.no + '.' }; const r = info(S, i), n = S.nations[S.player], o = S.nations[d.nation]; n.gold -= d.share.cost; o.gold += d.share.cost; r.m.w = n.id; ISLE.emit('claim', { k: r.k, s: i, city: r.town, how: 'share' }); return { ok: true, msg: `${J(o.name, '과', '와')} ${J(r.name, '을', '를')} 나눠 써요. 해마다 돈 +${num(d.share.yr)}` }; }
  const take = (S, i) => { const r = info(S, i); if (!r || r.st !== 'open') return { ok: false, msg: '지금은 차지할 수 없어요.' }; return M().build(S, r.town, r.k, i); };
  // ── 흐름: 옛 저장의 캐는 곳에 자리 이어 주기, 나눠 쓰는 돈, 이웃이 노리는 자리
  function tick(S, dt) { if (!on()) return; const L = spots(S), t = new Map();
    for (const c of S.cities) if (!c.ruined && c.mines) for (const m of c.mines) if (m.s >= 0) { if (t.has(m.s) || !L[m.s] || L[m.s].k !== m.k) m.s = -1; else t.set(m.s, c); }
    for (const c of S.cities) if (!c.ruined && c.mines) for (const m of c.mines) if (m.s == null) { const q = L.filter(q => q.k === m.k && !t.has(q.i) && dist(c, q) <= C.far).sort((a, b) => dist(c, a) - dist(c, b))[0]; m.s = q ? q.i : -1; if (q) t.set(q.i, c); }
    for (const c of S.cities) if (c.mines) for (const m of c.mines) if (m.w != null) { const a = S.nations[c.nation], b = S.nations[m.w]; if (c.ruined || !b || !b.alive || b === a || W().rel(S, a.id, b.id).state === 'war') { delete m.w; continue; } const v = M().yearly(S, a, c, m.k, m) * C.part * dt; a.gold -= v; b.gold += v; }
    const me = S.nations[S.player], K = ISLE.Paths && ISLE.Paths.gapK ? ISLE.Paths.gapK(S) : 1; for (const n of S.nations) { if (n.eye != null && (!n.alive || t.has(n.eye))) delete n.eye; if (!n.alive || n.camp || n === me || !me || n.eye != null || (n.mineY || 0) + C.eye < M().RULE.aiY || (n.mineY || 0) >= M().RULE.aiY - dt * K) continue;
      const nx = M().next(S, n); if (!nx) continue; const i = nx[1].s; n.eye = i; if (info(S, i).st === 'open') ISLE.emit('claim-eye', { nation: n.id, k: L[i].k, s: i, y: C.eye }); } }
  const count = S => { const t = taken(S), n = S.nations[S.player]; let open = 0, me = 0; for (const q of spots(S)) { const r = info(S, q.i, t); if (r.st === 'open') open++; else if (r.st === 'mine') me++; } return { all: spots(S).length, seen: spots(S).filter(q => M().KIND[q.k][1] <= n.era).length, open, me, taken: t.size }; };
  ISLE.Claim = { C, on, spots, free, info, deal, buy, share, take, taken, reach, count, tick };
  if (ISLE.addSys) ISLE.addSys({ name: 'claim', order: 12.4, tick });
})(typeof window !== 'undefined' ? window : globalThis);
