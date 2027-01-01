// ISLE.Units — 부대 뽑기 셈 (화면은 units_ui.js). meet/부대/결론.md·약속.md
//  스위치 ISLE.UNITS 가 true 일 때만 살아남. n.army 가 진짜 병사 수이고 부대는 그것을 나눠 가진 자리.
//  보기 함수(info mix seats …)는 상태를 안 바꿈. 난수는 안 씀(같은 씨앗이면 같은 결과).
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, cl = (v, a, b) => v < a ? a : v > b ? b : v, J = (w, a, b) => ISLE.josa(w, a, b);
  const K = ['melee', 'guard', 'range', 'fast', 'siege'], NAME = { melee: '칼', guard: '창', range: '활', fast: '기병', siege: '포' };
  const COST = { melee: .15, guard: .15, range: .2, fast: .35, siege: .5 }, YEARS = { melee: 1, guard: 1, range: 2, fast: 3, siege: 4 };
  const WIN = { melee: 'guard', guard: 'fast', range: 'melee', fast: 'range' }, LOSE = { melee: 'range', guard: 'melee', range: 'fast', fast: 'guard', siege: 'fast' };
  const SEAT = [[20, 12], [13, 10], [8, 9], [4, 7], [0, 6]], RULE = { up: .5, upY: .5, ups: 3, heavy: .5, third: 3, town: .2, star: 10, forge: 1.1, low: .1, slots: 3, poor: .3, buy: 1.5, again: .5, rush: .1, rushY: .5, armor: .08, armorX: .1, drill: .25, drillY: 5, small: 5 }; // up 새 무기 값, heavy 기병·포가 더 쓰는 돈, town 한 마을에서 데려오는 몫, low 부대가 하나도 없어도 남는 군사
  if (ISLE.UNITS == null) ISLE.UNITS = true; // 19판부터 켬. 끄려면 units.js 앞에서 ISLE.UNITS = false
  const on = () => ISLE.UNITS === true, nat = (S, i) => S.nations[i], me_ = S => S.player >= 0 ? nat(S, S.player) : null, W = () => ISLE.World;
  const towns = (S, n) => S.cities.filter(c => c.nation === n && !c.ruined), war = (S, c) => ISLE.Paths && ISLE.Paths.level ? ISLE.Paths.level(S, c, 'war') : 0;
  const seatsFor = n => n > 20 ? 12 + Math.floor((n - 20) * .4) : SEAT.find(q => n >= q[0])[1], seats = (S, n) => seatsFor(towns(S, n).length);
  const hasForge = (S, n) => towns(S, n).some(c => c.forge || c.forgeUp && S.year >= c.forgeUp.y1), forge = (S, n) => hasForge(S, n) ? RULE.forge : 1;
  // 그 병과를 뽑을 수 있나. 못 하면 까닭
  function why(S, N, k) {
    const T = N.techs || []; if (k === 'range') return N.era > 0 || T.includes('bow') ? '' : '활을 아직 몰라요.'; if (k === 'fast') return N.era < 1 || T.includes('horse') || T.includes('cav') ? '' : '말타기를 아직 몰라요.';
    if (k === 'siege') return N.era < 1 ? '고대부터 뽑을 수 있어요.' : N.id !== S.player || hasForge(S, N.id) ? '' : '대장간이 있어야 해요.'; return '';
  }
  // 캐는 곳(mines.js)이 있으면 제값, 없으면 이웃에서 사 와서 1.5배. 창은 늘 제값이라 아무도 못 뽑는 나라는 없음. 시대마다 [앞에서부터 하나만 있으면 됨]
  const KEY = { melee: e => e < 1 ? [] : ['iron', 'copper'], range: e => e < 1 ? [] : ['wood', 'charcoal', 'rubber'], fast: e => e < 1 ? [] : e < 5 ? ['horse'] : ['oil', 'horse'], siege: e => e < 1 ? [] : e < 5 ? ['iron', 'copper', 'coal'] : ['oil', 'coal', 'iron'], guard: () => [] };
  const KEYN = { melee: '쇠', range: '나무', fast: '말', siege: '쇠' }, keyOf = (S, N, k) => { const l = KEY[k](N.era); if (!l.length || !(ISLE.Mines && ISLE.Mines.on())) return { need: '', have: true }; const got = towns(S, N.id).flatMap(c => c.mines || []).filter(m => !m.out).map(m => m.k), h = l.find(q => got.includes(q)); return { need: N.era > 4 && (k === 'fast' || k === 'siege') ? '석유' : KEYN[k], have: !!h, k: h || l[0] }; };
  const price = (S, N, k) => COST[k] * (keyOf(S, N, k).have ? 1 : RULE.buy);
  const cap = (S, N, k) => k === 'fast' || k === 'siege' ? Math.floor(seats(S, N.id) / RULE.third) : 99;
  // ── 솜씨 0~1: 0.5가 ★, 1이 ★★. 전쟁 길을 걷는 나라는 빨리 늚
  function skill(S, u) { const N = me_(S), q = (1 + (N && N.sh ? N.sh.war : 0)) * (N && towns(S, N.id).length <= RULE.small ? 2 : 1), f = u.f || 0; return cl(Math.max(u.s || 0, Math.min(.5, Math.max(0, S.year - u.y) * q / RULE.star * .5), f >= 5 ? 1 : f >= 2 ? .5 + (f - 2) / 6 : f * .2), 0, 1); }
  const starOf = (u, S) => { const v = skill(S, u); return v >= .999 ? 2 : v >= .499 ? 1 : 0; }, fresh = (S, u) => u.e >= nat(S, S.player).era;
  // ── 저절로 고르는 병과
  function even(S, N, l, cheap) { // 기병·포 하나씩, 나머지는 칼·창·활 고르게
    const n = k => l.filter(q => q === k).length; if (!cheap) for (const k of ['fast', 'siege']) if (l.length > 2 && !n(k) && cap(S, N, k) > 0 && !why(S, N, k)) return k; return ['guard', 'range', 'melee'].filter(k => !why(S, N, k) && (!cheap || COST[k] <= .15)).sort((a, b) => n(a) - n(b))[0] || 'melee';
  }
  const LOVE = { '싸움꾼': ['melee', 'siege'], '뱃사람': ['range'], '농사꾼': ['guard'], '장사꾼': ['fast'], '똑똑이': ['siege', 'range'], '멋쟁이': ['fast', 'melee'] };
  function mix(S, nid) { // 병과 목록. 컴퓨터 나라는 성격이 좋아하는 병과를 한 자리 걸러 하나씩
    const N = nat(S, nid); if (!N) return []; if (nid === S.player) return units(S, N).map(u => u.k); const l = [], lv = LOVE[N.trait] || [], n = seats(S, nid), c = k => l.filter(q => q === k).length;
    for (let i = 0; i < n; i++) { const k = lv[(i >> 1) % Math.max(1, lv.length)]; l.push(i % 2 === 0 && k && !why(S, N, k) && c(k) < cap(S, N, k) ? k : even(S, N, l)); } return l;
  }
  // ── 옛 저장 옮기기. 순수한 셈: 저장된 부대가 없으면 여기서 만든 것을 봄
  function build(S, N) {
    const n = seats(S, N.id), want = [], ts = towns(S, N.id).sort((a, b) => war(S, b) - war(S, a) || b.pop - a.pop || a.id - b.id), A = N.arms || {}, put = (k, m) => { for (let i = 0; i < m && want.length < n; i++) want.push(k); };
    put('fast', why(S, N, 'fast') ? 0 : Math.floor((N.herd || 0) / 2)); const ks = ['melee', 'guard', 'range'].filter(k => !why(S, N, k)), left = n - want.length, sum = ks.reduce((a, k) => a + Math.floor(A[k] || 0), 0); for (const k of ks) put(k, Math.floor(Math.floor(A[k] || 0) * Math.min(1, left / Math.max(1, sum)))); while (want.length < n) want.push(ks.slice().sort((a, b) => want.filter(q => q === a).length - want.filter(q => q === b).length)[0]);
    return want.map((k, i) => ({ i: i + 1, k, e: N.era, c: ts.length ? ts[i % ts.length].id : -1, y: Math.floor(S.year), f: 0, s: cl((N.drill || 0) / 100, 0, 1) }));
  }
  const units = (S, N) => N.units || build(S, N);
  function ensure(S) { const N = me_(S); if (!N || !N.alive) return null; if (!N.units) { N.units = build(S, N); N.unitI = N.units.length; N.uq = []; } return N; }
  // ── 군대 크기에 걸리는 몫(world.js 가 부름). 꺼졌거나 남의 나라면 1
  const mineOn = (S, n) => on() && n.id === S.player && !!n.units;
  const share = (S, n) => mineOn(S, n) ? Math.max(RULE.low, Math.min(1, n.units.length / seats(S, n.id))) : 1;
  const upkeep = (S, n) => mineOn(S, n) && n.units.length ? 1 + RULE.heavy * n.units.filter(u => u.k === 'fast' || u.k === 'siege').length / n.units.length : 1;
  const avgSkill = (S, l) => l.length ? l.reduce((a, u) => a + skill(S, u), 0) / l.length : 0;
  const per = (S, N) => { const l = units(S, N).length, n = seats(S, N.id); return l ? N.army / l : N.army / Math.max(1, n); }; // 지금 한 부대의 병사
  // 한 부대 정원: 군사는 늘 [부대 수 × 정원]까지 차고, 하나 뽑으면 정원만큼 늘고 하나 사라지면 그만큼 줄어듦
  const quota = (S, N) => { const k = units(S, N).length; if (!W().armyAim) return per(S, N); const a = W().armyAim(S, N.id), n = seats(S, N.id); return a / Math.max(n, k, 1); };
  // ── 줄
  const slots = (S, N) => Math.min(RULE.slots, 1 + Math.floor(towns(S, N.id).filter(c => c.path === 'war').length / 2));
  const busyQ = (S, N) => { let a = slots(S, N), b = RULE.ups; return (N.uq || []).filter(q => q.rush || (q.up ? b-- > 0 : a-- > 0)); }; // 지금 만드는 것. 새 무기 주기는 새 부대 줄과 따로, 셋씩
  const empty = (S, N) => Math.max(0, seats(S, N.id) - units(S, N).length - (N.uq || []).filter(q => !q.up && !q.rep).length), count = (S, N, k) => units(S, N).filter(u => u.k === k && !(N.uq || []).some(q => q.rep === u.i)).length + (N.uq || []).filter(q => q.k === k && !q.up).length;
  const worst = (S, l) => l.slice().sort((a, b) => a.e - b.e || skill(S, a) - skill(S, b) || b.i - a.i)[0];
  function swapFor(S, N, k) { const busy = (N.uq || []).flatMap(q => [q.rep, q.up]), l = units(S, N).filter(u => u.k !== k && !busy.includes(u.i)), n = q => l.filter(u => u.k === q).length, foot = K.filter(q => COST[q] <= .2 && n(q)), ks = foot.length ? foot : K.filter(n), q = ks.sort((a, b) => n(b) - n(a) || COST[a] - COST[b])[0]; return worst(S, l.filter(u => u.k === q)) || null; } // 가장 많은 싼 병과부터. 비싼 기병·포는 마지막에
  const take = (S, N, m) => { const unit = W().price(m).unit, q0 = unit === '식량' ? N.food : N.gold, e = W().pay(S, N.id, m); return e ? { why: e } : { unit, paid: q0 - (unit === '식량' ? N.food : N.gold) }; };
  function can(S, N, k) { const w = why(S, N, k); if (N.camp) return '먼저 첫 움막을 지어요.'; if (w) return w; if (count(S, N, k) >= cap(S, N, k)) return `${J(NAME[k], '은', '는')} ${cap(S, N, k)}부대까지예요.`; return W().pay(S, N.id, price(S, N, k), true); }
  function short(S, N, k) { const w = why(S, N, k); return N.camp ? '움막 먼저' : w ? k === 'fast' ? '말타기 먼저' : k === 'range' ? '활 먼저' : N.era < 1 ? '고대부터' : '대장간' : count(S, N, k) >= cap(S, N, k) ? `${J(NAME[k], '은', '는')} ${cap(S, N, k)}까지` : W().pay(S, N.id, price(S, N, k), true) ? `${W().price(price(S, N, k)).unit} 모자람` : ''; } // 회색 칸에 적는 짧은 까닭
  function order(S, k, o = {}) {
    if (!on() || !K.includes(k)) return { ok: false, msg: '지금은 못 뽑아요.' }; const N = ensure(S); if (!N) return { ok: false, msg: '지금은 못 뽑아요.' }; let n = 0, e = '';
    if (empty(S, N) < 1) { e = can(S, N, k); if (e) return { ok: false, msg: e }; const u = swapFor(S, N, k); if (!u) return { ok: false, msg: '빈자리가 없어요.' }; if (!o.swap) return { ok: false, full: true, swap: u.k, msg: `자리가 다 찼어요. 가장 서툰 ${NAME[u.k]} 부대와 바꿀까요?` }; const p = take(S, N, price(S, N, k)); if (p.why) return { ok: false, msg: p.why }; N.uq.push({ k, left: YEARS[k], all: YEARS[k], paid: p.paid, unit: p.unit, rep: u.i }); return { ok: true, n: 1, msg: `${NAME[u.k]} 부대를 ${J(NAME[k], '으로', '로')} 바꿔요. ${YEARS[k]}년 걸려요.` }; }
    do { e = can(S, N, k); if (e) break; const p = take(S, N, price(S, N, k)); if (p.why) { e = p.why; break; } N.uq.push({ k, left: YEARS[k], all: YEARS[k], paid: p.paid, unit: p.unit }); n++; } while (o.all && empty(S, N) > 0);
    return n ? { ok: true, n, msg: `${NAME[k]} ${n > 1 ? n + '부대를' : '한 부대를'} 뽑아요.` } : { ok: false, msg: e };
  }
  function cancel(S, i) { const N = ensure(S), q = N && N.uq[i]; if (!q) return { ok: false, msg: '벌써 끝났어요.' }; N.uq.splice(i, 1); if (q.unit === '식량') N.food += q.paid; else N.gold += q.paid; return { ok: true, msg: `그만두고 ${J(q.unit, '을', '를')} 돌려받았어요.` }; }
  function dismiss(S, k) { const N = ensure(S), u = N && worst(S, N.units.filter(u => u.k === k)); if (!u) return { ok: false, msg: '그런 부대가 없어요.' }; if (N.units.length < 2) return { ok: false, msg: '마지막 부대는 남겨야 해요.' }; const m = per(S, N), c = S.cities[u.c]; N.units = N.units.filter(q => q !== u); N.uq = N.uq.filter(q => { if (q.up !== u.i && q.rep !== u.i) return true; if (q.unit === '식량') N.food += q.paid; else N.gold += q.paid; return false; }); N.army = Math.max(0, N.army - m); const t = c && !c.ruined && c.nation === N.id ? c : S.cities[N.capital]; if (t) t.pop += m; return { ok: true, msg: `${NAME[k]} 한 부대가 집으로 돌아갔어요.` }; }
  const olds = (S, N) => units(S, N).filter(u => u.e < N.era && !(N.uq || []).some(q => q.up === u.i || q.rep === u.i)), upQ = (u, p) => ({ k: u.k, left: RULE.upY, all: RULE.upY, paid: p.paid, unit: p.unit, up: u.i });
  function renew(S) { const N = ensure(S); if (!N) return { ok: false, msg: '지금은 못 해요.' }; let n = 0, e = ''; for (const u of olds(S, N)) { const p = take(S, N, COST[u.k] * RULE.up); if (p.why) { e = p.why; break; } N.uq.push(upQ(u, p)); n++; } return n ? { ok: true, n, msg: `${n}부대에 새 무기를 줘요.` } : { ok: false, msg: e || '모두 새 무기예요.' }; }
  function auto(S, v) { const N = ensure(S); if (!N) return { ok: false, msg: '' }; if (v) delete N.uauto; else N.uauto = 0; return { ok: true, msg: v ? '빈자리를 알아서 채워요.' : '이제 직접 뽑아요.' }; }
  // ── 알맞게 모두: 옛 무기 → 빈자리 → 갑옷. 금고에 있는 만큼, 까닭과 함께. 보기만
  function foeTop(S, N) { const c = {}; for (const o of N.nb) { const m = nat(S, o), r = m.alive && W().rel(S, N.id, o).state; if (!m.alive || r === 'ally') continue; for (const k of mix(S, o)) c[k] = (c[k] || 0) + (r === 'war' ? 3 : 1); } return K.filter(k => c[k]).sort((a, b) => c[b] - c[a])[0] || ''; }
  function plan(S) {
    const N = me_(S), out = []; if (!N || N.camp) return { list: out, cost: 0, unit: '돈' }; const P = m => W().price(m), unit = P(.1).unit; let left = Math.max(0, unit === '식량' ? N.food - N.pop * .15 : N.gold), sum = 0; const put = (o, m) => { const c = P(m).cost; if (c > left) return false; left -= c; sum += c; out.push(Object.assign(o, { m, cost: c })); return true; };
    const old = olds(S, N); let n = 0; for (const u of old) if (put({ t: 'up', i: u.i, k: u.k, why: '옛 무기라 힘이 모자라요' }, COST[u.k] * RULE.up)) n++; else break;
    const l = units(S, N).map(u => u.k).concat((N.uq || []).filter(q => !q.up && !q.rep).map(q => q.k)), foe = foeTop(S, N), anti = K.find(k => WIN[k] === foe); for (let i = empty(S, N); i > 0; i--) { const cnt = k => l.filter(q => q === k).length, okk = k => k && !why(S, N, k) && cnt(k) < cap(S, N, k); let k = okk(anti) && cnt(anti) < Math.ceil(seats(S, N.id) / 3) ? anti : even(S, N, l), w = k === anti ? `이웃에 ${J(NAME[foe], '이', '가')} 많아요` : '빈자리를 채워요'; if (!put({ t: 'new', k, why: w }, price(S, N, k))) { k = 'guard'; if (!put({ t: 'new', k, why: '빈자리를 채워요' }, price(S, N, k))) break; } l.push(k); }
    if (N.era > 0) for (const u of units(S, N)) if (!u.a && !put({ t: 'armor', i: u.i, k: u.k, why: '갑옷이 없어요' }, RULE.armor)) break; return { list: out, cost: sum, unit };
  }
  function best(S, only) { const N = ensure(S); if (!on() || !N) return { ok: false, msg: '지금은 못 뽑아요.' }; const p = plan(S), c = { up: 0, new: 0, armor: 0 }; for (const o of p.list) { if (only && o.t !== only) continue; const q = take(S, N, o.m); if (q.why) break; const u = N.units.find(u => u.i === o.i); if (o.t === 'up') N.uq.push(upQ(u, q)); else if (o.t === 'armor') u.a = 1; else N.uq.push({ k: o.k, left: YEARS[o.k], all: YEARS[o.k], paid: q.paid, unit: q.unit }); c[o.t]++; } const w = [c.new && `새 부대 ${c.new}`, c.up && `새 무기 ${c.up}`, c.armor && `갑옷 ${c.armor}`].filter(Boolean); return w.length ? { ok: true, n: c, msg: w.join(', ') + '. 알맞게 갖췄어요.' } : { ok: false, msg: empty(S, N) || olds(S, N).length || N.units.some(u => !u.a) ? '돈이 모자라요.' : '모두 갖췄어요.' }; }
  function rush(S) { const N = ensure(S); if (!on() || !N) return { ok: false, msg: '지금은 못 모아요.' }; if (!W().atWar(S, N.id)) return { ok: false, msg: '전쟁 때만 급히 모아요.' }; if (empty(S, N) < 1) return { ok: false, msg: '빈자리가 없어요.' }; let n = 0; while (empty(S, N) > 0) { const p = take(S, N, RULE.rush); if (p.why) break; N.uq.unshift({ k: 'guard', left: RULE.rushY, all: RULE.rushY, paid: p.paid, unit: p.unit, rush: 1 }); n++; } return n ? { ok: true, n, msg: `창 ${n}부대를 급히 모아요. 반 해 걸려요.` } : { ok: false, msg: '돈이 모자라요.' }; }
  function armor(S, k) { const N = ensure(S), u = N && N.era > 0 && N.units.filter(u => u.k === k && !u.a).sort((a, b) => skill(S, b) - skill(S, a))[0]; if (!u) return { ok: false, msg: N && N.era < 1 ? '고대부터 갑옷을 입어요.' : '모두 갑옷을 입었어요.' }; const p = take(S, N, RULE.armor); if (p.why) return { ok: false, msg: p.why }; u.a = 1; return { ok: true, msg: `${NAME[k]} 한 부대가 갑옷을 입었어요.` }; }
  function elite(S, k) { const N = ensure(S), l = N ? N.units.filter(u => u.k === k && skill(S, u) < 1) : [], u = l.filter(u => S.year - (u.tr == null ? -1e9 : u.tr) >= RULE.drillY).sort((a, b) => skill(S, b) - skill(S, a))[0]; if (!u) return { ok: false, msg: l.length ? '얼마 전에 훈련했어요.' : '모두 가장 솜씨가 좋아요.' }; const p = take(S, N, RULE.drill); if (p.why) return { ok: false, msg: p.why }; u.s = Math.min(1, skill(S, u) + .5); u.tr = S.year; return { ok: true, msg: `${NAME[k]} 한 부대를 정예로 키웠어요.` }; }
  // 갑옷 입은 몫 0~1. 컴퓨터 나라는 싸움을 좋아하면 절반, 아니면 넷에 하나
  const armorOf = (S, nid) => { const N = nat(S, nid); if (!on() || !N || N.era < 1) return 0; if (nid === S.player) { const l = units(S, N); return l.length ? l.filter(u => u.a).length / l.length : 0; } return N.policy === 'war' ? .5 : .25; };

  // ───────── 장수 뽑기 ───────── 네 길. 저절로 나오는 장수(people.js)는 그대로 두고 사람이 더 얹음. n.school={y1 끝나는 해, lv}
  const HERO = { most: 6, school: .3, years: 5, star: .2, royal: .1, age: 16 }, hh = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
  const heroes = (S, N) => ISLE.People.generals(S, N.id).filter(p => !p.ruler && !(p.captiveOf >= 0)), learnT = (S, N) => towns(S, N.id).filter(c => c.path === 'learn').length, schoolLv = (S, N) => 3 + Math.min(3, learnT(S, N)), starMan = (S, N) => (N.men || []).filter(m => (m.v || 0) >= 2 && Math.floor(S.year) - m.b < 45).sort((a, b) => b.v - a.v || a.i - b.i)[0] || null, royalOf = (S, N) => S.people.filter(p => p.died == null && p.nation === N.id && !p.general && !p.ruler && !(p.captiveOf >= 0) && S.year - p.born >= HERO.age && S.year - p.born < 50).sort((a, b) => (b.level || 1) - (a.level || 1) || a.id - b.id)[0] || null;
  function heroInfo(S) { const N = me_(S); if (!N) return null; const n = heroes(S, N).length, full = n + (N.school ? 1 : 0) >= HERO.most ? '장수 자리가 다 찼어요.' : N.camp ? '먼저 첫 움막을 지어요.' : '', P = m => W().price(m), pay = m => W().pay(S, N.id, m, true), m = starMan(S, N), r = royalOf(S, N), card = (k, t, key, lv, years, c, w, o) => Object.assign({ k, t, key, lv, years, cost: P(c).cost, unit: P(c).unit, why: w || full || pay(c), ok: !(w || full || pay(c)) }, o);
    return { n, most: HERO.most, left: N.school ? Math.max(1, Math.ceil(N.school.y1 - S.year)) : 0, cards: [card('school', '학교에서', `배움 마을 ${learnT(S, N)}`, schoolLv(S, N), HERO.years, HERO.school, N.school ? `${Math.max(1, Math.ceil(N.school.y1 - S.year))}년 뒤에 나와요.` : ''), card('star', '별 단 병사', m ? `${m.n}, 싸움 ${m.v}번` : '싸움 두 번부터', m ? Math.min(8, 3 + m.v) : 0, 0, HERO.star, m ? '' : '별 단 병사가 아직 없어요.', { man: m && m.i, cls: m && m.k }), card('royal', '왕족', r ? `${r.name}, ${Math.floor(S.year - r.born)}살` : '열여섯부터', r ? Math.max(3, r.level || 1) : 0, 0, HERO.royal, r ? '' : '나설 왕족이 없어요.', { person: r && r.id })] }; }
  function hire(S, k) { const N = ensure(S), I = N && heroInfo(S), c = I && I.cards.find(c => c.k === k); if (!on() || !c) return { ok: false, msg: '지금은 못 뽑아요.' }; if (!c.ok) return { ok: false, msg: c.why }; const p = take(S, N, HERO[k]); if (p.why) return { ok: false, msg: p.why };
    if (k === 'school') { N.school = { y1: S.year + HERO.years, lv: c.lv }; return { ok: true, msg: `학교에서 장수를 가르쳐요. ${HERO.years}년 걸려요.` }; }
    if (k === 'royal') { const q = ISLE.People.get(S, c.person); q.general = true; q.level = c.lv; return { ok: true, person: q.id, msg: `${J(q.name, '이', '가')} 장수가 되었어요.` }; }
    const m = N.men.find(m => m.i === c.man), q = ISLE.People.addPerson(S, N.id, ISLE.rng(hh(S.seed + '|별|' + m.i)), { general: true, name: m.n, sex: m.x, cls: m.k, age: Math.floor(S.year) - m.b, level: c.lv }); q.vet = m.v; N.men = N.men.filter(z => z !== m); for (const u of N.units) if (u.m === m.i) delete u.m; if (ISLE.Sortie) ISLE.Sortie.muster(S, N.id); return { ok: true, person: q.id, msg: `${J(q.name, '이', '가')} 장수가 되었어요.` }; }
  const bestHero = S => { const I = heroInfo(S); return I ? I.cards.filter(c => c.ok).sort((a, b) => b.lv - b.years * .5 - (a.lv - a.years * .5))[0] || null : null; };
  function hireBest(S) { const I = heroInfo(S), h = bestHero(S); return h ? hire(S, h.k) : { ok: false, msg: I && I.cards[0].why || '지금은 못 뽑아요.' }; }
  function school(S, N) { if (!N.school || S.year < N.school.y1) return; const q = ISLE.People.addPerson(S, N.id, ISLE.rng(hh(S.seed + '|학교|' + Math.round(N.school.y1))), { general: true, age: 22, level: N.school.lv }); delete N.school; ISLE.emit('hero', { id: q.id, name: q.name }); }

  // ── 다 만든 날
  function finish(S, N, q) {
    if (q.up) { const u = N.units.find(u => u.i === q.up); if (u) u.e = N.era; return; } const ts = towns(S, N.id); if (!ts.length) return; const m = quota(S, N), old = q.rep && N.units.find(u => u.i === q.rep);
    const c = ts.slice().sort((a, b) => N.units.filter(u => u.c === a.id).length - N.units.filter(u => u.c === b.id).length || war(S, b) - war(S, a) || b.pop - a.pop || a.id - b.id)[0], u = { i: N.unitI = (N.unitI || 0) + 1, k: q.k, e: N.era, c: c.id, y: S.year, f: 0, s: war(S, c) >= 4 && !q.rush ? .5 : 0 };
    if (old) { N.units = N.units.filter(z => z !== old); N.units.push(u); return; } // 바꾸기: 병사는 그대로, 무기와 솜씨만 새로
    N.units.push(u); let left = m; for (const t of [c].concat(ts.filter(t => t !== c).sort((a, b) => b.pop - a.pop || a.id - b.id))) { const v = Math.min(left, t.pop * RULE.town); t.pop -= v; left -= v; if (left <= 0) break; } N.army += m - left;
  }
  function autoOrder(S, N) { // 한 번에 하나. 돈이 넉넉하면 다 고르고, 모자라면 싼 것만
    if (N.uauto === 0 || N.camp) return false; const q0 = N.uq || [], ups = q0.filter(q => q.up).length, mk = q0.length - ups; const I = W().income(S, N.id), food = N.era < 1, rich = food ? N.food > N.pop * .3 : N.gold >= I, ok = rich || (food ? N.food > N.pop * .15 : N.gold >= I * RULE.poor);
    if (!mk && empty(S, N) > 0 && ok) { const back = N.ulost && N.ulost[0], k = back && !can(S, N, back) ? back : even(S, N, N.units.map(u => u.k), !rich); if (!can(S, N, k)) { const p = take(S, N, price(S, N, k) * (k === back ? RULE.again : 1)); if (!p.why) { N.uq.push({ k, left: YEARS[k], all: YEARS[k], paid: p.paid, unit: p.unit, own: 1 }); if (k === back) N.ulost.shift(); return true; } } else if (k === back) N.ulost.shift(); } else if (!empty(S, N) && N.ulost) delete N.ulost;
    const u = rich && ups < RULE.ups && worst(S, olds(S, N)); if (u) { const p = take(S, N, COST[u.k] * RULE.up); if (!p.why) { N.uq.push(upQ(u, p)); N.uq[N.uq.length - 1].own = 1; return true; } } return false;
  }
  function tick(S, dt) {
    if (!on()) return; const N = ensure(S); if (!N) return; school(S, N); for (const u of N.units) { const c = S.cities[u.c]; if (!c || c.ruined || c.nation !== N.id) u.c = N.capital; } let t = dt, done = 0;
    for (let g = 0; g < 80 && t > 1e-6; g++) { for (let i = 0; i < 4 && autoOrder(S, N); i++); const l = busyQ(S, N); if (!l.length) break; const d = Math.min(t, ...l.map(q => q.left)); t -= d; for (const q of l) q.left -= d; for (const q of l) if (q.left <= 1e-6) { N.uq.splice(N.uq.indexOf(q), 1); finish(S, N, q); done++; if (!q.own) ISLE.emit('unit', { k: q.k, up: !!q.up }); } }
    if (!N.camp && N.units.some(u => u.m == null || !(N.men || []).some(m => m.i === u.m)) && ISLE.Sortie && ISLE.Sortie.muster) ISLE.Sortie.muster(S, N.id); return done; // 새 부대에 바로 사람을 붙여 여러 곳 치기 명부에도 나오게
  }
  // 훈련 칸(0~100)은 부대 솜씨의 평균. 컴퓨터 나라 부대도 오래 있으면 ★ 하나는 되므로 50 아래로 안 봄. world.js 가 부름
  const trainTop = (S, N) => cl(.5 + (40 + 60 * (N.sh ? N.sh.war : 0) + 5 * (ISLE.Culture ? ISLE.Culture.pow(N, 'game') : 0)) / 200, .5, 1), TRAIN = { up: .05, fee: .08 }; // [군대 훈련]: 켜면 해마다 솜씨 5씩, 전쟁 길을 걸을수록 높은 데까지. 다 오르면 돈이 안 나감
  const learn = (S, N) => N.units.filter(u => skill(S, u) < trainTop(S, N) - 1e-6);
  const drillRate = (S, n) => on() && n.units ? learn(S, n).length ? TRAIN.fee : 0 : null; // 지금 정말 나가는 훈련 값(돈 판 moneyInfo 가 씀). 부대가 없으면 null = 옛 셈
  function drill(S, n, dt) { if (!on()) return false; if (n.id === S.player) { if (!n.units) return false; if (n.train && dt > 0 && dt <= 1) { const l = learn(S, n), top = trainTop(S, n); if (n.gold <= 0) { n.train = false; if (S.clock.mode === 'live' && !S.clock.hold) { W().log(S, { t: `돈이 떨어져 ${n.name} 병사들의 훈련이 멈췄다.`, k: '훈련', n: [n.id] }); ISLE.emit('warn', { k: 'drill', lv: 1, id: -1, t: '돈이 떨어져 훈련이 멈췄어요', left: 0, y: null, at: 'army', stop: false }); } } else if (l.length) { n.gold -= W().income(S, n.id) * TRAIN.fee * dt; for (const u of l) u.s = Math.min(top, skill(S, u) + TRAIN.up * dt); } } n.drill = Math.round(avgSkill(S, n.units) * 1e4) / 100; } else n.drill = Math.max(50, n.drill || 0); return true; }
  // 창고 무기를 옛 무기 부대에 아주 줌(하나씩 줄어듦)
  const storeFor = (S, N) => { const A = ISLE.Sortie ? ISLE.Sortie.arsenal(S).arms : {}, l = []; for (const u of olds(S, N)) if (Math.floor(A[u.k] || 0) > 0) { A[u.k]--; l.push(u); } return l; };
  function store(S) { const N = ensure(S); if (!N || !on()) return { ok: false, msg: '지금은 못 해요.' }; const l = storeFor(S, N); if (!l.length) return { ok: false, msg: olds(S, N).length ? '창고에 맞는 무기가 없어요.' : '모두 새 무기예요.' }; ISLE.Sortie.tally(S); for (const u of l) { N.arms[u.k]--; u.e = N.era; } return { ok: true, n: l.length, msg: `창고 무기를 ${l.length}부대에 줬어요.` }; }
  // ── 이름 있는 병사와 붙이기(출전이 부름)
  function seat(S, N, l, mk) { if (!on() || N.id !== S.player) return l; ensure(S); const used = new Set(); for (const u of N.units) { const m = l.find(m => m.i === u.m && !used.has(m.i)); if (m) used.add(m.i); else delete u.m; } for (const u of N.units) if (u.m == null) { const free = l.filter(m => !used.has(m.i)); let m = free.find(m => m.k === u.k) || free[0]; if (!m) { const c = S.cities[u.c]; m = mk(c && c.nation === N.id && !c.ruined ? c : S.cities[N.capital], u.k); if (!l.includes(m)) l.push(m); } m.k = u.k; u.m = m.i; u.f = Math.max(u.f || 0, m.v || 0); used.add(m.i); } return l; }
  const unitOf = (S, i) => { const N = me_(S); return N && N.units && N.units.find(u => u.m === i) || null; };
  const away = (S, i) => (S.armies || []).some(a => a.nation === S.player && a.camp && (a.camp.men || []).includes(i)); // 여러 곳 치러 나가 있는 사람
  function fought(S, ids) { for (const i of ids) { const u = unitOf(S, i); if (u) u.f = (u.f || 0) + 1; } }
  function lose(S, ids) { const N = me_(S); if (!N || !N.units) return 0; const n = N.units.length, gone = N.units.filter(u => ids.includes(u.m)).map(u => u.i); N.ulost = (N.ulost || []).concat(N.units.filter(u => gone.includes(u.i)).map(u => u.k)).slice(-40); N.units = N.units.filter(u => !gone.includes(u.i)); for (const q of N.uq || []) if (gone.includes(q.rep)) delete q.rep; N.uq = (N.uq || []).filter(q => !gone.includes(q.up)); return n - N.units.length; }
  const leadMax = p => 3 + (ISLE.People && ISLE.People.stars ? ISLE.People.stars(p) : 0);
  // ── 군사 판의 모든 숫자
  function info(S) {
    const N = me_(S); if (!N) return null; const l = units(S, N), n = seats(S, N.id), q = N.uq || [], sl = slots(S, N), full = empty(S, N) < 1, P = m => W().price(m), I = W().income(S, N.id), one = quota(S, N), old = olds(S, N), nowQ = busyQ(S, N);
    return { on: on(), seats: n, used: l.length, empty: empty(S, N), full, per: Math.round(one), full: Math.round(one) * l.length, folkPct: Math.round(one / Math.max(1, N.pop) * 1000) / 10, home: Math.round(per(S, N)), army: Math.round(N.army), era: N.era, slots: sl, auto: N.uauto !== 0, old: old.length, armor: l.filter(u => u.a).length, war: W().atWar(S, N.id), best: (p => ({ n: p.list.length, cost: p.cost, unit: p.unit, list: p.list.slice(0, 12) }))(plan(S)), train: { on: !!N.train, now: Math.round(avgSkill(S, l) * 100), top: Math.round(trainTop(S, N) * 100), left: N.units ? learn(S, N).length : 0, fee: P(TRAIN.fee) }, store: storeFor(S, N).length, rush: { cost: P(RULE.rush).cost, unit: P(RULE.rush).unit }, gear: { armor: P(RULE.armor), elite: P(RULE.drill) }, renew: old.length ? P(old.reduce((a, u) => a + COST[u.k] * RULE.up, 0)) : null, skill: Math.round(avgSkill(S, l) * 100),
      groups: K.map(k => { const g = l.filter(u => u.k === k); return { k, name: NAME[k], n: g.length, era: g.length ? Math.max(...g.map(u => u.e)) : N.era, old: g.filter(u => u.e < N.era).length, armor: g.filter(u => u.a).length, star: g.reduce((a, u) => Math.max(a, starOf(u, S)), 0), stars: [0, 1, 2].map(s => g.filter(u => starOf(u, S) === s).length) }; }).filter(g => g.n),
      queue: q.map((z, i) => ({ i, k: z.k, name: NAME[z.k], up: !!z.up, rep: !!z.rep, now: nowQ.includes(z), left: Math.max(1, Math.ceil(z.left - 1e-6)), pct: Math.round((1 - z.left / z.all) * 100) })),
      cards: K.map(k => { const w = can(S, N, k), c = P(price(S, N, k)), ky = keyOf(S, N, k), m = cap(S, N, k); return { k, name: NAME[k], title: ISLE.clsName(k, N.era), cost: c.cost, unit: c.unit, years: YEARS[k], need: ky.need, have: ky.have, more: ky.have ? 0 : c.cost - P(COST[k]).cost, ok: !w, why: w, no: w ? short(S, N, k) : '', win: WIN[k] || 'wall', lose: LOSE[k], n: count(S, N, k), cap: m < 99 ? m : null, folk: full ? 0 : Math.round(one), fee: Math.round(I * .2 / n * (k === 'fast' || k === 'siege' ? 1 + RULE.heavy : 1)) }; }) };
  }
  ISLE.Units = { drillRate, K, NAME, COST, YEARS, WIN, LOSE, RULE, on, seats, seatsFor, why, cap, skill, starOf, fresh, mix, units: S => units(S, me_(S)), ensure, build, share, upkeep, drill, order, cancel, dismiss, renew, auto, plan, best, rush, store, trainTop, armor, elite, armorOf, keyOf, price, heroInfo, hire, hireBest, bestHero, HERO, info, seat, unitOf, away, fought, lose, leadMax, forge, slots, tick };
  if (ISLE.addSys) ISLE.addSys({ name: 'units', order: 11.5, tick(S, dt) { tick(S, dt); } });
})(typeof window !== 'undefined' ? window : globalThis);
