// ISLE.EraOpen — 재화를 모아 시대를 엶 (규칙만. 화면은 eraopen_ui.js). meet/22판_지시.md '5', meet/시대해금/반박_역사.md
//  스위치 ISLE.ERAOPEN. 저장: n.eo={s 연 단계 수 0~7, p:[재화마다 0~1], g 받은 선물 0~2, r 다 찬 것 알림}. 난수 안 씀. 아래 읽기 함수는 상태를 안 바꿈.
//
//  ── 화면이 쓸 것 ──
//  EraOpen.on()          켜져 있나
//  EraOpen.info(S)       내 나라의 지금 단계. 다 열었거나 나라가 없으면 null
//    { no 0~6 몇째 단계, id 'bronze'|'iron'|'castle'|'powder'|'steam'|'steel'|'oil', name '청동', title '청동 시대', era 열면 될 시대 1~6(쇠는 1 그대로), sub 쇠처럼 시대 안의 단계면 true,
//      pct 0~100 모두 합쳐, items [아래], early 가장 이른 해, late 늦어도 열리는 해, eta 지금대로면 다 차는 해, wait 앞으로 몇 해(0이면 지금),
//      full 다 찼나, can 지금 [열기]를 누를 수 있나, why 못 누르는 까닭 글(누를 수 있으면 ''), off 뒤처져서 받는 할인 0~40, gift 다음 선물 {at 33|66, t 글}|null }
//    items: 재화마다 { k 'copper', name '구리', pic 큰 그림 이름, icon 작은 그림 이름, got 모은 수, need 끝 수(모두 더하면 100), have 곳 수(장사 나라 것은 0.5), full 곳 수의 끝,
//      note 왜 모이나 한 줄(곳이 없어도 모이는 까닭, 뒤처져 배우는 몫),
//      eta 이것만 보면 차는 해, year 한 해에 느는 수, use 어디에 쓰나 글, from [{t '벨라 마을 구리 굴', city|nation}] 지금 들어오는 곳, ways [아래] }
//    ways(얻는 길, 넷. 모두 막히면 할 수 있는 것 하나가 맨 앞에 더 붙음): { k 'mine'|'trade'|'found'|'scout'(found 대신: 구름 밑일 때, 누르면 KnownUI.tap(nation))|'take'|'grow', t 단추 글, s 작은 설명, ok 지금 되나, city 마을 번호, spot 자리 번호, x, y 지도 자리, nation 나라 번호 }  없는 칸은 undefined
//  EraOpen.open(S)       [열기]. {ok, msg, no, era, gift 글}. 되면 이어서 ISLE.emit('era-open', …)
//  EraOpen.others(S)     만난 다른 나라 [{nation, no, name, pct}] 앞선 차례
//  EraOpen.table()       일곱 단계 표 [{id, name, title, early, late, need:[[k, 수]]}]
//  알림: ISLE.on('era-ready', {no})  다 차서 누를 수 있게 된 때 한 번(내 나라)
//        ISLE.on('era-open', {nation, no, id, era, auto, gift})  어느 나라든 연 때. 시대가 바뀌면 지금 있는 'era' 도 이어서 나옴
//        ISLE.on('era-gift', {no, at, t})  33%·66% 선물(내 나라)
(function (root) {
  'use strict';
  const ISLE = root.ISLE = root.ISLE || {}, W = () => ISLE.World, M = () => ISLE.Mines, J = (w, a, b) => ISLE.josa(w, a, b), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  if (ISLE.ERASTOP == null) ISLE.ERASTOP = true; if (ISLE.ERAOPEN == null) ISLE.ERAOPEN = true; // 22판부터 켬(01-02 09:10 팀장이 올림)
  const on = () => ISLE.ERAOPEN === true && !!M() && M().on();
  // [id, 이름, 긴 이름, 열면 될 시대, 가장 이른 해(4곳 몫), 늦어도(0곳), [[재화, 수, 곳 수의 끝]…], 함께 익히는 배움]
  const STEP = [
    ['bronze', '청동', '청동 시대', 1, -3000, -1800, [['copper', 60, 2], ['wood', 40, 2]], 'city write store bronze'],
    ['iron', '쇠', '쇠 시대', 1, -1200, -500, [['iron', 60, 2], ['wood', 40, 2]], 'iron'],
    ['castle', '돌성', '돌성 시대', 2, 300, 900, [['stone', 50, 2], ['iron', 30, 1], ['horse', 20, 1]], 'iron faith paper stirrup'],
    ['powder', '화약', '화약 시대', 3, 1300, 1560, [['charcoal', 50, 2], ['copper', 30, 1], ['iron', 20, 1]], 'cannon'],
    ['steam', '증기', '증기 시대', 4, 1760, 1880, [['coal', 60, 2], ['iron', 40, 2]], 'steam mfg'],
    ['steel', '강철', '강철 시대', 5, 1880, 1935, [['iron', 50, 2], ['coal', 30, 1], ['copper', 20, 1]], 'steel'],
    ['oil', '석유', '석유 시대', 6, 1950, 1975, [['oil', 50, 2], ['rubber', 30, 1], ['copper', 20, 1]], 'plane']].map(a => ({ id: a[0], name: a[1], title: a[2], era: a[3], early: a[4], late: a[5], need: a[6], tech: a[7].split(' ') }));
  const LOCK = { bronze: 1, iron: 2, cannon: 4, steam: 5, steel: 6 }; // 이 배움은 몇 단계를 연 뒤에만
  const NAME = { copper: '구리', wood: '나무', iron: '쇠', stone: '돌', horse: '말', charcoal: '숯', coal: '석탄', oil: '석유', rubber: '고무' };
  const USE = { copper: ['청동 칼과 창을 만들어요', '', '', '대포를 만들어요', '', '전깃줄을 만들어요', '전깃줄을 만들어요'], wood: ['구리를 녹일 불을 때요', '쇠를 녹일 불을 때요'], iron: ['', '쇠 칼과 쟁기를 만들어요', '갑옷과 성문을 만들어요', '총을 만들어요', '기계를 만들어요', '강철을 만들어요'], stone: ['', '', '성벽을 쌓아요'], horse: ['', '', '기사가 타요'], charcoal: ['', '', '', '화약을 만들어요'], coal: ['', '', '', '', '물을 끓여 기계를 돌려요', '강철을 녹여요'], oil: ['', '', '', '', '', '', '차와 비행기를 움직여요'], rubber: ['', '', '', '', '', '', '바퀴를 만들어요'] };
  const RULE = { fast: .1, off: .03, most: [.4, .4, .4, .4, .2, .2, .2], foe: .5, avg: .65, low: .35, sway: .1 }; // fast 아무리 빨라도 (늦어도 − 이른 해)의 이만큼은 걸림, off 뒤처진 나라가 해마다 받는 할인, most 그 끝(뒤 시대는 폭이 좁아 반만: 먼저 연 맛이 남게), foe 장사 나라의 한 곳, avg·low 여는 해 = 늦어도 − 폭 × (avg × 가중 평균 + low × 가장 모자란 것), sway 다른 나라마다 조금씩 어긋나게(한 해에 몰리지 않게)
  // 필요한 시대보다 한 단계 먼저 캠. 지도 자리 뽑기(claim.js spots)는 옛 시대 값을 그대로 써야 옛 저장의 자리 번호가 안 바뀜 → base(k)
  const SOON = { copper: 0, wood: 0, horse: 1, coal: 3 }, OLD = {};
  const early = () => { const K = M() && M().KIND; if (!K) return; for (const k in SOON) { if (OLD[k] == null) OLD[k] = K[k][1]; K[k][1] = on() ? SOON[k] : OLD[k]; } };
  const base = k => OLD[k] == null ? M().KIND[k][1] : OLD[k];

  const MIN = [0, 1, 3, 4, 5, 6, 7], me_ = S => S && S.player >= 0 ? S.nations[S.player] : null, towns = (S, n) => S.cities.filter(c => c.nation === n.id && !c.ruined);
  const fits = (n, s) => n.era === 1 ? s === 1 || s === 2 : s === MIN[n.era];
  // 옛 저장·다시 선 나라·갈라진 나라: 지금 시대에 맞는 단계, 모은 것은 지난 해만큼
  function guess(S, n) { const s = n.era === 1 ? n.techs.includes('iron') ? 2 : 1 : MIN[n.era], q = STEP[s]; if (!q) return { s, p: [], g: 0 }; const a = s ? STEP[s - 1].early : -4000, v = cl(Math.max((S.year - a) / (q.late - a), (n.ready || 0) / 100) * .9, 0, .9); return { s, p: q.need.map(() => v), g: v >= .66 ? 2 : v >= .33 ? 1 : 0 }; }
  const sane = n => !STEP[n.eo.s] || Array.isArray(n.eo.p) && n.eo.p.length === STEP[n.eo.s].need.length && n.eo.p.every(v => v >= 0 && v <= 1), look = (S, n) => n.eo && fits(n, n.eo.s) && sane(n) ? n.eo : guess(S, n), ensure = (S, n) => n.eo = look(S, n);
  const friend = (S, n, o) => { const m = S.nations[o], r = m && m.alive && W().rel(S, n.id, o).state; return r === 'trade' || r === 'ally'; };
  const LIKE = { horse: 'cattle' }; // 말이 없는 땅은 소가 반 몫을 함
  const works = (S, n, k) => towns(S, n).flatMap(c => (c.mines || []).filter(m => m.k === k && !m.out).map(m => [c, m]));
  function count(S, n, k, full) { let v = works(S, n, k).length; if (v < full && LIKE[k]) v += works(S, n, LIKE[k]).length * RULE.foe; if (v < full) for (const o of n.nb) if (friend(S, n, o) && works(S, S.nations[o], k).length) v += RULE.foe; return Math.min(full, v); }
  const lot = (S, n, s) => { let h = Math.imul(n.id + 3, 374761393) ^ Math.imul((S.seed | 0) + s * 7 + 1, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  // 재화마다 찬 몫(0~1) → 이대로면 여는 해. 하나가 없어도 나머지가 끌어 줌
  const shares = (S, n, q) => q.need.map(([k, , full]) => count(S, n, k, full) / full);
  function yearFor(S, n, s, h) { const q = STEP[s]; let f = RULE.avg * q.need.reduce((a, z, i) => a + z[1] / 100 * h[i], 0) + RULE.low * Math.min(...h); if (n.id !== S.player) { const l = lot(S, n, s); f = cl(f + (l - .5) * 2 * RULE.sway, l * RULE.sway, 1 - l * RULE.sway); } return q.late + (q.early - q.late) * f; }
  // 뒤처진 나라 할인: 사이를 아는 이웃이 먼저 연 해부터 해마다 3%, 많아야 40%
  // 이웃이 먼저 연 해부터 우리가 열 해까지를 줄임. 할인이 해마다 자라므로 "이 해에 열면 그때 할인이 이만큼"이 맞아떨어지는 해를 바로 셈 → 화면의 해와 실제가 같음. {Y 할인 앞, y 할인 뒤, d 줄어든 몫 0~most}
  function aimYear(S, n, s, h) { const q = STEP[s], Y = yearFor(S, n, s, h); let yo = null; for (const o of n.nb) { const m = S.nations[o], v = m && m.alive && m.eo && m.eo.s > s && m.eo.y ? m.eo.y[s] : null; if (v != null && (yo == null || v < yo)) yo = v; } if (yo == null || Y <= yo) return { Y, y: Y, d: 0 }; const G = Y - yo, y = Math.max(q.early, yo + Math.max((1 - RULE.most[s]) * G, G / (1 + RULE.off * G))); return { Y, y, d: Math.max(0, (Y - y) / G) }; }
  // 한 해에 차는 몫(모두 합쳐 0~1). 지금 곳 수 그대로면 여는 해에 딱 참
  function rate(S, n, e, h, y) { const q = STEP[e.s], left = 1 - pctOf(q, e.p) / 100, Y = aimYear(S, n, e.s, h).y, top = 1 / ((q.late - q.early) * RULE.fast); return Y > y ? Math.min(top, left / (Y - y)) : top; }
  // 그 몫을 재화에 나눔: 많이 들어오는 것이 먼저 차고, 다 찬 것의 몫은 남은 것으로
  function pour(q, p, h, v) { p = p.slice(); for (let g = 0; g < 4 && v > 1e-9; g++) { const w = q.need.map((z, i) => p[i] >= 1 ? 0 : z[1] / 100 * (.25 + h[i])), sum = w.reduce((a, b) => a + b, 0); if (!sum) break; let used = 0; w.forEach((x, i) => { if (!x) return; const z = q.need[i][1] / 100, give = Math.min((1 - p[i]) * z, v * x / sum); p[i] += give / z; if (p[i] > .99999) p[i] = 1; used += give; }); v -= used; } return p; }
  const pctOf = (q, p) => q.need.reduce((a, z, i) => a + z[1] * p[i], 0), filled = p => p.every(v => v >= .9999), gotOf = (need, v) => v >= .9999 ? need : Math.min(need - 1, Math.floor(need * v)), shown = (q, p) => q.need.reduce((a, z, i) => a + gotOf(z[1], p[i]), 0); // shown 화면에 보이는 %
  const block = (S, n) => S.clock.mode === 'gap' && n.id === S.clock.focus && n.gapEra; // 세월 한 번에 한 시대만

  // studies(world.js)가 나라마다 부름
  function tick(S, n, dt) {
    if (n.camp) return; const e = ensure(S, n), q = STEP[e.s]; if (!q) { n.ready = 0; return; } const me = n.id === S.player, y0 = S.year - dt, was = shown(q, e.p);
    if (!filled(e.p)) { const h = shares(S, n, q); e.p = pour(q, e.p, h, rate(S, n, e, h, y0) * dt * (1 + ISLE.Paths.V.door * (n.sh ? n.sh.learn : 0))); } if (S.year >= q.late) e.p = e.p.map(() => 1);
    const pc = pctOf(q, e.p); n.ready = Math.min(99, pc); // 다른 곳(뒤처짐 셈)이 보는 옛 값
    const sh = shown(q, e.p); while (e.g < 2 && sh >= [33, 66][e.g]) { const at = [33, 66][e.g]; e.g++; const t = gift(S, n, at); if (me && was < at) ISLE.emit('era-gift', { no: e.s, at, t: `${q.title} 자원을 ${at}% 모았어요. ${at === 33 ? '식량이 늘었어요' : '돈이 조금 들어왔어요'}` }); }
    if (!filled(e.p) || S.year < q.early) return;
    const live = S.clock.mode === 'live' && !S.clock.hold; if (me && live && S.year < q.late) { if (!e.r) { e.r = 1; ISLE.emit('era-ready', { no: e.s }); } return; } // 내 나라는 누를 때까지 기다림. 늦어도 여는 해에는 저절로
    if (me && ISLE.ERASTOP && S.clock.mode === 'gap' && S.year < q.late && !e.r) { if (!S.clock.stop && S.clock.left > 1) { S.clock.stop = `${q.title} 자원을 다 모아서`; S.clock.left = 1; } return; } /* 세월을 여기서 멈추고 손님이 [열기]. 한 시대에 한 번만(meet/튜튜/한판고침.md 1). 끄기 ISLE.ERASTOP=false */ if (q.era > n.era && block(S, n)) return; rise(S, n, true); }
  const giftText = at => at === 33 ? '식량이 늘어요' : '돈이 조금 들어와요';
  function gift(S, n, at) { if (at === 33) n.food *= 1.1; else n.gold += W().income(S, n.id) * .3; return giftText(at); }
  function rise(S, n, auto) { const e = n.eo, no = e.s, q = STEP[no], Y = Object.assign({}, e.y); Y[no] = Math.round(S.year); let g = ''; if (q.era > n.era && S.clock.mode === 'gap') n.gapEra = 1; n.eo = { s: no + 1, p: STEP[no + 1] ? STEP[no + 1].need.map(() => 0) : [], g: 0, y: Y }; W().eraRise(S, n, q.era, q.tech, no === 1 ? '쇠' : ''); if (no === 1 && n.arms && n.arms.melee != null) { n.arms.melee += 2; g = '쇠 칼 2개'; } ISLE.emit('era-open', { nation: n.id, no, id: q.id, era: n.era, auto: !!auto, gift: g }); return g; }
  function whyNot(S, n) { const e = look(S, n), q = STEP[e.s]; if (!q) return '모든 시대를 열었어요.'; if (n.camp) return '먼저 첫 움막을 지어요.'; if (S.clock.mode === 'gap' || S.clock.hold) return '세월이 흐르는 동안에는 못 해요.'; if (!filled(e.p)) { const i = e.p.indexOf(Math.min(...e.p)); return `${J(NAME[q.need[i][0]], '을', '를')} 더 모아야 해요.`; } return S.year < q.early ? `${ISLE.yearText(q.early)}부터 열 수 있어요.` : ''; }
  function open(S) { S = S || ISLE.S; const n = me_(S); if (!on() || !n || !n.alive) return { ok: false, msg: '지금은 못 해요.' }; const w = whyNot(S, n); if (w) return { ok: false, msg: w }; ensure(S, n); const no = n.eo.s, q = STEP[no], g = rise(S, n, false); return { ok: true, no, era: n.era, gift: g, msg: `${q.title}가 열렸어요!` }; }

  // ── 읽기
  function ways(S, n, k) {
    const l = [], K = M().KIND[k], nm = NAME[k], T = towns(S, n), C = ISLE.Claim && ISLE.Claim.on() ? ISLE.Claim : null, sp = C ? C.spots(S).filter(q => q.k === k) : [], pos = i => { const q = C.spots(S)[i]; return { spot: i, x: q.x, y: q.y }; };
    const can = T.map(c => [c, K[1] <= n.era && !(c.mines || []).some(m => m.k === k && !m.out) ? M().options(S, n, c).find(o => o.k === k) : null]).filter(z => z[1]).sort((a, b) => (b[0].mines || []).length < (a[0].mines || []).length ? 1 : -1)[0];
    l.push(can ? Object.assign({ k: 'mine', t: '캐기', s: `${can[0].name}에 ${J(K[0], '을', '를')} 열어요`, ok: true, city: can[0].id, x: can[0].x, y: can[0].y }, can[1].s != null ? pos(can[1].s) : {}) : { k: 'mine', t: '캐기', s: '둘레에 더 캘 곳이 없어요', ok: false });
    const P = ISLE.People, met = m => !P || !P.met || P.met(S, n.id, m.id), all = S.nations.filter(m => m.alive && m.id !== n.id && met(m) && works(S, m, k).length), have = all.filter(m => n.nb.includes(m.id)), far = all.find(m => !n.nb.includes(m.id)), foe0 = have.find(m => W().rel(S, n.id, m.id).state === 'war'), none = far ? `먼 나라 ${J(far.name, '이', '가')} 캐요` : `${J(nm, '을', '를')} 캐는 이웃이 아직 없어요`, tr = have.find(m => !friend(S, n, m.id) && W().rel(S, n.id, m.id).state !== 'war'), got = have.find(m => friend(S, n, m.id));
    l.push(tr ? { k: 'trade', t: '장사', s: `${tr.name}에 ${J(nm, '이', '가')} 있어요`, ok: true, nation: tr.id } : { k: 'trade', t: '장사', s: got ? `${got.name}에서 벌써 사 와요` : foe0 ? `${J(foe0.name, '과', '와')} 싸우는 중이에요` : none, ok: false, nation: got ? got.id : undefined });
    if (C) { const t = new Set(); for (const c of S.cities) if (!c.ruined) for (const m of c.mines || []) if (m.s >= 0) t.add(m.s); const o = i => S.owner ? S.owner[i] : -1, P0 = ISLE.People, seen = q => !P0 || !P0.seenLand || P0.seenLand(S, q.y * ISLE.W + q.x), Z = sp.filter(q => !t.has(q.i) && !(o(q.y * ISLE.W + q.x) >= 0)).map(q => [q, Math.min(...T.map(c => Math.hypot(c.x - q.x, c.y - q.y)))]).sort((a, b) => a[1] - b[1]), z = Z.find(z => seen(z[0])), un = !z && Z.length && P0.unmet ? P0.unmet(S).find(u => u.go && u.go.ok) : null; if (un) l.push({ k: 'scout', t: '사람 보내기', s: '구름 너머에 있을지 몰라요', ok: true, nation: un.id, x: un.x, y: un.y }); else if (!z && Z.length) l.push({ k: 'found', t: '새 마을', s: '보이는 땅에는 없어요', ok: false }); else l.push(z ? { k: 'found', t: '새 마을', s: `빈 땅에 ${nm} 자리가 있어요`, ok: true, spot: z[0].i, x: z[0].x, y: z[0].y } : { k: 'found', t: '새 마을', s: '빈 자리가 없어요', ok: false }); } else l.push({ k: 'found', t: '새 마을', s: '새 마을 둘레에서 찾아요', ok: true });
    const foe = have.slice().sort((a, b) => a.army - b.army)[0], fc = foe && works(S, foe, k)[0][0]; l.push(foe ? { k: 'take', t: '빼앗기', s: `${foe.name}의 ${fc.name}에 있어요`, ok: true, nation: foe.id, city: fc.id, x: fc.x, y: fc.y } : { k: 'take', t: '빼앗기', s: none, ok: false }); return l; }
  // 넷이 다 막혔을 때 할 수 있는 것 하나: 함께 모으는 다른 재화(여는 해는 모두 합쳐 정해지므로 정말 빨라짐) → 마을을 키워 닿기 → 그 자리가 있는 나라
  function rescue(S, n, z, items) {
    for (const o of items) if (o !== z && o.got < o.need && o.have < o.full) { const w = o.ways.find(w => w.ok && w.k !== 'grow'); if (w) return Object.assign({}, w, { t: `${o.name} 먼저 모으기`, s: `${w.t}: ${w.s}. 이것만 모아도 더 빨리 열려요` }); }
    const C = ISLE.Claim && ISLE.Claim.on() ? ISLE.Claim : null, T = C && C.taken(S), l = C ? C.spots(S).filter(q => q.k === z.k).map(q => C.info(S, q.i, T)).filter(Boolean) : [], P = ISLE.People, f = l.find(r => r.st === 'far'), a = l.find(r => r.st === 'land' && n.nb.includes(r.nation) && (!P || !P.met || P.met(S, n.id, r.nation)));
    if (f) return { k: 'grow', t: '마을 키우기', s: `${J(S.cities[f.town].name, '이', '가')} 더 커지면 ${z.name} 자리에 닿아요`, ok: true, city: f.town, spot: f.i, x: f.x, y: f.y }; if (a) return { k: 'take', t: '빼앗기', s: `${S.nations[a.nation].name} 땅에 빈 ${z.name} 자리가 있어요`, ok: true, nation: a.nation, spot: a.i, x: a.x, y: a.y };
    return { k: 'grow', t: '마을 늘리기', s: '마을이 늘면 이웃이 늘고 장사 길이 열려요', ok: true, city: n.capital, x: S.cities[n.capital].x, y: S.cities[n.capital].y }; }
  function info(S) { S = S || ISLE.S; const n = me_(S); if (!on() || !n || !n.alive) return null; const e = look(S, n), no = e.s, q = STEP[no]; if (!q) return null; const y = S.year, h = n.camp ? q.need.map(() => 0) : shares(S, n, q), A = aimYear(S, n, no, h), d = A.d, v = filled(e.p) ? 0 : rate(S, n, e, h, y), then = pour(q, e.p, h, v), all = v ? y + (1 - pctOf(q, e.p) / 100) / v : y;
    const items = q.need.map(([k, need, full], i) => { const have = h[i] * full, p = e.p[i], r = then[i] - p, from = works(S, n, k).map(([c]) => ({ t: `${c.name} ${M().KIND[k][0]}`, city: c.id })).concat(n.nb.filter(o => friend(S, n, o) && works(S, S.nations[o], k).length).map(o => ({ t: `${S.nations[o].name}에서 사 와요`, nation: o }))); if (LIKE[k] && h[i] < 1) for (const [c] of works(S, n, LIKE[k])) from.push({ t: `${c.name}의 소가 말을 대신해요`, city: c.id });
      return { k, name: NAME[k], pic: M().pic(k, Math.min(6, n.era)), icon: M().icon(k), got: gotOf(need, p), need, have, full, year: +(need * r).toFixed(2), eta: Math.round(p >= 1 ? y : Math.max(y, Math.min(q.late, all, r > 0 ? y + (1 - p) / r : q.late))), use: (USE[k] || [])[no] || '', from, note: p >= 1 ? '' : d > 0 ? '이웃에게 배워 더 빨리 모여요' : have ? '' : `가진 곳이 없어도 조금씩 모여 늦어도 ${q.late < 0 ? ISLE.yearText(q.late) : q.late + '년'}에는 열려요`, ways: n.camp ? [] : ways(S, n, k) }; });
    items.filter(z => z.ways.length && !z.ways.some(w => w.ok)).map(z => [z, rescue(S, n, z, items)]).forEach(([z, w]) => z.ways.unshift(w));
    const eta = Math.round(Math.max(q.early, y, Math.min(q.late, all))), why = whyNot(S, n), g = e.g < 2 ? [33, 66][e.g] : 0; return { no, id: q.id, name: q.name, title: q.title, era: q.era, sub: no === 1, pct: items.reduce((a, z) => a + z.got, 0), items, early: q.early, late: q.late, eta, wait: Math.max(0, Math.ceil(eta - y)), full: filled(e.p), can: !why, why, off: Math.round(d * 100), offYears: Math.round(A.Y - A.y), /* off 먼저 연 이웃과의 사이를 몇 % 줄이나, offYears 그래서 몇 해 일찍 */ gift: g ? { at: g, t: giftText(g) } : null }; }
  const others = S => { S = S || ISLE.S; const n = me_(S), P = ISLE.People; return !n ? [] : S.nations.filter(m => m.alive && m.id !== n.id && !m.camp && (P && P.met ? P.met(S, n.id, m.id) : n.nb.includes(m.id))).map(m => { const e = look(S, m), q = STEP[e.s]; return { nation: m.id, no: e.s, name: q ? q.name : '', pct: q ? Math.floor(pctOf(q, e.p)) : 100 }; }).sort((a, b) => b.no - a.no || b.pct - a.pct); };
  // ── 다른 부품이 부르는 것
  const locked = (n, id) => on() && LOCK[id] != null && (n.eo && fits(n, n.eo.s) ? n.eo.s : n.era === 1 ? n.techs.includes('iron') ? 2 : 1 : MIN[n.era]) < LOCK[id]; // 배움의 빗장
  const want = (S, n, k) => { if (!on() || n.camp) return 0; const e = look(S, n), q = STEP[e.s], i = q ? q.need.findIndex(z => z[0] === k) : -1; return i < 0 || e.p[i] >= 1 ? 0 : works(S, n, k).length < q.need[i][2] ? 1 : 0; }; // 캐는 곳 고를 때 먼저
  const keep = (S, n, k) => { if (!on()) return false; const e = look(S, n), q = STEP[e.s]; return !!q && q.need.some(z => z[0] === k); }; // 모으는 동안은 안 마름
  ISLE.EraOpen = { on, info, open, others, table: () => STEP.map(q => ({ id: q.id, name: q.name, title: q.title, early: q.early, late: q.late, need: q.need.map(z => [z[0], z[1]]) })), tick, locked, want, keep, base, early, RULE, STEP, guess };
  early();
})(typeof window !== 'undefined' ? window : globalThis);
