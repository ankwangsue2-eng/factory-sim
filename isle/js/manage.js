/* ISLE.Manage — 마을이 많을 때 한 번에 맡기기, 수도 옮기기의 규칙 쪽(화면은 manage_ui.js). 난수를 쓰지 않음.
  groups() → [{k, name, ids}] 저절로 나뉜 묶음   plan(묶음, 일) → {ids 지금 할 수 있는 마을, n 돈이 되는 수, cost, unit, why}
  일 = {k:'path', p: war learn trade grow | null 자동} | {k:'wall'} | {k:'build', b} | {k:'calm'}      builds(묶음) → 지을 수 있는 건물
  run(묶음, 일, 앞으로도) → {ok, n, msg}   rules() → [{id, g, what, t}]   drop(id)
   앞으로도: S.flags.mg = {id, l:[{id, g, k, v}]}. 한 해에 한 번 살핌. 길은 손수 고르지 않은 마을에만(새 마을·새로 얻은 마을),
   돈 드는 일은 한 해 벌이를 남기고도 될 때만, 한 해에 둘까지
  capital.info(마을) → {ok, why, cost, unit, years, wait, unity, war, left}   capital.order 는 world.js order('capital') 이 부름
   옮기는 중: n.capMove = {to, y0, y1, u}. 다 되기 전에는 옛 수도가 수도. 옛 수도를 빼앗기면 옮기던 곳이 바로 수도(world.js moveCapital) */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, W = () => ISLE.World, J = ISLE.josa, me = () => { const S = ISLE.S, n = S && S.player >= 0 && S.nations[S.player]; return n && n.alive ? n : null; }, own = () => W().cities(ISLE.S, ISLE.S.player), city = id => ISLE.S.cities[id];
  const live = () => { const S = ISLE.S, n = me(); return !!n && !n.camp && S.clock.mode === 'live' && !S.clock.hold; }, near = (S, c, ok) => { let d = 1e9; for (const q of S.cities) if (!q.ruined && q.nation !== c.nation && ok(q)) d = Math.min(d, Math.hypot(q.x - c.x, q.y - c.y)); return d; };
  const EDGE = 11; // world.js autoPath 가 국경으로 보는 거리와 같음
  const angry = c => c.mad != null || !c.capital && c.loyal < 40, edge = c => { const S = ISLE.S, n = me(); return near(S, c, q => S.nations[q.nation].vassalOf !== n.id && W().rel(S, n.id, q.nation).state !== 'ally') < EDGE; }, wallMax = n => n.era < 1 ? 1 : n.era < 3 ? 2 : 3;
  const G = [['edge', '국경', edge], ['sea', '바닷가', c => !!c.port], ['in', '안쪽', c => !c.port && !edge(c)], ['sad', '화난 곳', angry], ['low', '낮은 성벽', c => c.wall < wallMax(me()) && !c.wallUp], ['late', '늦은 시대', c => c.era < me().era], ['all', '모두', () => true], ['war', '전쟁 길', c => c.path === 'war'], ['learn', '문화 길', c => c.path === 'learn'], ['trade', '장사 길', c => c.path === 'trade'], ['grow', '농사 길', c => c.path === 'grow']];
  const inG = (k, c) => Array.isArray(k) ? k.includes(c.id) : G.find(g => g[0] === k)[2](c), /* 묶음 = 이름 또는 손으로 고른 마을 번호들 */ groups = () => { const l = me() ? own() : []; return G.map(([k, name, f]) => ({ k, name, ids: l.filter(f).map(c => c.id) })); }, gname = k => G.find(g => g[0] === k)[1];
  // ── 할 일 ──
  const PN = { war: '전쟁', learn: '문화', trade: '장사', grow: '농사' }, purse = u => Math.max(0, u === '식량' ? me().food : me().gold);
  const list = b => W().cultureList().find(q => q.k === b);
  function one(c, w, q) { // 이 마을에 지금 할 수 있나: {cost, unit} 또는 글(못 하는 까닭)
    if (w.k === 'path') return w.p ? c.path === w.p && c.pick ? '이미 그 길이에요.' : { cost: 0 } : c.pick ? { cost: 0 } : '이미 자동이에요.';
    if (w.k === 'wall') { const i = W().wallInfo(c.id); return i.ok ? { cost: i.cost, unit: i.unit } : i.why; } if (w.k === 'calm') { if (!angry(c)) return '화난 마을이 없어요.'; const z = W().canOrder('calm', c.id); return z.ok ? { cost: 0 } : z.msg; }
    return q && q.can.includes(c.id) ? q.ok ? { cost: q.cost, unit: q.unit } : q.why : q && q.why || '지을 수 있는 마을이 없어요.'; }
  function plan(g, w) { const q = w.k === 'build' ? list(w.b) : null, l = own().filter(c => inG(g, c)), o = []; let why = l.length ? '' : '이런 마을이 없어요.'; for (const c of l) { const z = one(c, w, q); if (typeof z === 'string') why = why || z; else o.push([c, z]); }
    o.sort((a, b) => w.k === 'calm' ? a[0].loyal - b[0].loyal : w.k === 'wall' ? a[0].wall - b[0].wall || b[0].pop - a[0].pop : b[0].pop - a[0].pop || a[0].id - b[0].id); if (w.k === 'calm') o.length = Math.min(o.length, Math.max(0, 3 - own().filter(c => c.calm > ISLE.S.year).length));
    const unit = (o.find(x => x[1].unit) || [0, {}])[1].unit || '돈', have = purse(unit); let n = 0, cost = 0; for (const x of o) { if (cost + x[1].cost > have) break; cost += x[1].cost; n++; } return { ids: o.map(x => x[0].id), n, cost, unit, why: n ? '' : why || '돈이 모자라요.' }; }
  const builds = g => W().cultureList().filter(q => q.type === 'city').map(q => ({ k: q.k, name: q.name, icon: q.icon, plan: plan(g, { k: 'build', b: q.k }) })).filter(q => q.plan.ids.length);
  const say = w => w.k === 'path' ? w.p ? `${PN[w.p]} 길로` : '자동으로' : w.k === 'wall' ? `성벽 ${w.v || ''}단까지` : w.k === 'calm' ? '화나면 달래기' : `${(list(w.b) || {}).name} 짓기`;
  const act = (id, w) => w.k === 'path' ? W().setPath(id, w.p) : w.k === 'wall' ? W().order('wall', id) : w.k === 'calm' ? W().order('calm', id) : W().order('build', { city: id, kind: w.b });
  function run(g, w, keep) { if (!live()) return { ok: false, n: 0, msg: '지금은 할 수 없어요.' }; const p = plan(g, w), Q = ISLE.Qol, go = () => { let n = 0, why = ''; for (const id of p.ids.slice(0, p.n)) { const r = act(id, w); if (r.ok) n++; else why = why || r.msg; } return [n, why]; };
    const top = w.k === 'wall' ? Math.max(1, ...own().filter(c => inG(g, c)).map(c => (c.wallUp ? c.wallUp.to : c.wall) + (p.ids.slice(0, p.n).includes(c.id) ? 1 : 0))) : 0, [n, why] = Q && Q.bulk ? Q.bulk(go) : go(), rule = keep && !Array.isArray(g) && (w.k !== 'path' || w.p); if (rule) addRule(g, Object.assign({}, w, top && { v: top }));
    return { ok: n > 0 || !!rule, n, msg: n ? `마을 ${n}곳에 맡겼어요.${rule ? ' 앞으로도 이렇게 해요.' : ''}` : rule ? '앞으로 이렇게 해요.' : why || p.why }; }
  // ── 앞으로도 ──
  const bag = () => ISLE.S.flags.mg || { id: 0, l: [] }, same = (a, b) => a.g === b.g && a.k === b.k && (a.k !== 'build' || a.b === b.b);
  function addRule(g, w) { const b = bag(), r = Object.assign({ id: b.id + 1, g }, w); ISLE.S.flags.mg = { id: r.id, l: [r].concat(b.l.filter(x => !same(x, r))).slice(0, 12) }; } // 늘 새로 만듦(되돌리기가 앞 것을 지님)
  const rules = () => bag().l.map(r => ({ id: r.id, g: r.g, what: r, t: `${gname(r.g)} 마을은 ${say(r)}` })), drop = id => { const b = bag(); ISLE.S.flags.mg = { id: b.id, l: b.l.filter(r => r.id !== id) }; return { ok: true, msg: '이제 저절로 하지 않아요.' }; };
  function steward(S) { const l = bag().l; if (!l.length || !live()) return; const ord = l.slice().sort((a, b) => (a.g === 'all') - (b.g === 'all')), I = W().income(S, S.player); let left = 2; // '모두'는 맨 뒤
    for (const c of own()) if (!c.pick) { const r = ord.find(r => r.k === 'path' && inG(r.g, c)); if (r) W().setPath(c.id, r.p); }
    for (const r of ord) { if (r.k === 'path') continue; const q = r.k === 'build' ? list(r.b) : null; for (const c of own().filter(c => inG(r.g, c)).sort((a, b) => a.wall - b.wall || b.pop - a.pop || a.id - b.id)) { if (left < 1) return; if (r.k === 'wall' && (c.wallUp || c.wall >= r.v)) continue; const z = one(c, r, q); if (typeof z === 'string' || z.cost && z.unit !== '돈' || me().gold - z.cost < I) continue; if (act(c.id, r).ok) { left--; const k = S.flags.qol && S.flags.qol.work; if (k) delete k[c.id + (r.k === 'wall' ? 'wall' : r.b)]; } } } } // 저절로 지은 것은 '다 됐어요'를 안 띄움
  // ── 알아서 해 줘 ── S.flags.auto = {festival, train, calm, ship: 1|0, floor: 한 해 벌이의 몇 배}. 잔치를 세 번 연 뒤에 나옴(S.flags.fest). 한 해에 한 번, 돈이 선 아래면 쉼
  const AUTO = ['festival', 'train', 'calm', 'ship'], FLOOR = [.5, 1, 2], nice = v => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))), m = v / p; return Math.max(1, Math.round([1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10].reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a) * p)); };
  const auto = () => Object.assign({ festival: 0, train: 0, calm: 0, ship: 0, floor: 1 }, ISLE.S.flags.auto), floors = () => { const I = W().income(ISLE.S, ISLE.S.player); return FLOOR.map(m => ({ m, gold: nice(I * m) })); }, floor = () => floors().find(f => f.m === auto().floor).gold;
  ISLE.on('log', e => { const S = ISLE.S; if (e && e.k === '잔치' && S && e.n[0] === S.player) S.flags.fest = (S.flags.fest || 0) + 1; });
  const autoOpen = () => live() && (ISLE.S.flags.fest || 0) >= 3, setAuto = (k, v) => { ISLE.S.flags.auto = Object.assign(auto(), { [k]: v }); if (k === 'train' && !v && me().train) ISLE.People.setTrain(false); return auto(); };
  function butler(S) { const a = S.flags.auto; if (!a || !live()) return; const n = me(), f = floor(), told = (k, t, was) => ISLE.emit('butler', { k, t, gold: Math.round(n.gold - was) });
    if (a.train) { if (n.train && n.gold < f) { ISLE.People.setTrain(false); told('train', '돈이 모자라 훈련을 쉬어요', n.gold); } else if (!n.train && n.gold >= f * 1.3) { if (ISLE.People.setTrain(true).ok) told('train', '알아서 훈련을 시작했어요', n.gold); } } if (n.gold < f) return; // 쉬었다가 조금 더 모이면 다시(켰다 껐다 안 하게)
    if (a.calm) { const c = own().filter(angry).sort((x, y) => x.loyal - y.loyal)[0]; if (c && W().order('calm', c.id).ok) told('calm', `알아서 ${J(c.name, '을', '를')} 달래요`, n.gold); }
    if (a.festival && n.happy < 90) { const q = list('festival'); if (q && q.ok && q.unit === '돈' && n.gold - q.cost >= f) { const g = n.gold; if (W().order('festival').ok) return told('festival', '알아서 잔치를 열었어요', g); } }
    if (a.ship && ISLE.Outside) { const q = ISLE.Outside.can(S, null, 1); if (q.ok && q.unit === '돈' && n.gold - q.cost >= f) { const g = n.gold; if (ISLE.Outside.send(null, 1).ok) told('ship', '알아서 탐험 배를 보냈어요', g); } } }
  // ── 수도 옮기기 ──
  const ro = w => { const k = (w.charCodeAt(w.length - 1) - 0xAC00) % 28; return w + (k > 0 && k !== 8 ? '으로' : '로'); };
  const CAP = { cost: 1.5, years: 3, flee: 1, wait: 30, unity: 6, run: 10 };
  const siege = (S, id) => (S.armies || []).some(a => a.target === id && a.state === 'siege'), foes = (S, n) => q => W().rel(S, n.id, q.nation).state === 'war';
  function info(id) { const S = ISLE.S, n = me(), c = city(id), o = { ok: false, why: '', cost: 0, unit: '돈', years: CAP.years, wait: CAP.wait, unity: CAP.unity, war: false, left: 0, moving: null }; if (!n || !c || c.ruined || c.nation !== n.id) { o.why = '우리 마을이 아니에요.'; return o; }
    const now = city(n.capital), w = S.nations.some(m => m.alive && m !== n && W().rel(S, n.id, m.id).state === 'war'), pr = W().price(CAP.cost), mv = n.capMove; o.war = w; if (w) { o.years = CAP.flee; o.unity = CAP.run; } o.cost = pr.cost; o.unit = pr.unit; if (mv) o.moving = { to: mv.to, left: Math.max(1, Math.ceil(mv.y1 - S.year)) }; o.left = Math.max(0, Math.ceil(((n.cd || {}).capital || -99999) - S.year));
    o.why = S.clock.mode === 'gap' || S.clock.hold ? '세월이 흐르는 동안에는 할 수 없어요.' : n.camp ? '먼저 첫 움막을 지어요.' : c.capital ? '지금 수도예요.' : mv ? `${ro(city(mv.to).name)} 옮기는 중이에요. ${o.moving.left}년 남았어요.` : o.left ? `수도를 옮긴 지 얼마 안 됐어요. ${o.left}년 뒤에 돼요.` : angry(c) ? '화난 마을은 수도가 될 수 없어요. 먼저 달래요.' : siege(S, c.id) ? '적이 이 마을 앞에 와 있어요.' : siege(S, now.id) ? '적이 수도 앞에 와서 떠날 수 없어요.' : w && near(S, c, foes(S, n)) <= near(S, now, foes(S, n)) + 2 ? '전쟁 중에는 적에게서 더 먼 마을로만 옮겨요.' : W().pay(S, n.id, CAP.cost, true) || ''; o.ok = !o.why; return o; }
  function order(id, test) { const S = ISLE.S, n = me(), q = info(id); if (!q.ok) return { ok: false, msg: q.why, left: q.left || undefined }; if (!test) { W().pay(S, n.id, CAP.cost); n.capMove = { to: id, y0: S.year, y1: S.year + q.years, u: q.unity }; n.cd = n.cd || {}; n.cd.capital = S.year + q.years + CAP.wait; } return { ok: true, msg: `수도를 ${ro(city(id).name)} 옮기기 시작했어요. ${q.years}년 걸려요.` }; }
  function arrive(S) { for (const n of S.nations) { const m = n.capMove; if (!m) continue; const c = S.cities[m.to]; if (!n.alive || !c || c.ruined || c.nation !== n.id) { delete n.capMove; if (n.alive && n.id === S.player) W().log(S, { t: `옮기려던 마을을 잃어 ${n.name}의 수도는 그대로 남았다.`, k: '수도', n: [n.id], big: 1 }); continue; } if (c.capital) { delete n.capMove; continue; } if (S.year < m.y1) continue;
      W().setCapital(S, n.id, c.id); delete n.capMove; n.unity = Math.max(0, n.unity - m.u); S.terr = 0; W().log(S, { t: `${J(n.name, '이', '가')} 수도를 ${ro(c.name)} 옮겼다.`, k: '도읍', n: [n.id], big: 1 }); ISLE.emit('city', { id: c.id, how: 'capital' }); } }
  // 마을 이야기: 옮겼거나, 수도를 빼앗겨 급히 옮겼거나(world.js 가 둘 다 '도읍' 소식을 냄)
  ISLE.on('log', e => { const S = ISLE.S, T = ISLE.Story; if (!e || e.k !== '도읍' || !S || e.n[0] !== S.player || !T) return; const c = S.cities[S.nations[S.player].capital]; if (!c || !e.t.includes(c.name)) return; T.KIND.cap = T.KIND.cap || ['crown', 72]; T.add(S, c, 'cap', e.n.length > 1 ? '빼앗긴 수도 대신 새 수도가 됐어요' : '우리 나라 수도가 됐어요', { m: e.n.length > 1 ? 0 : 1 }); });
  ISLE.addSys({ name: 'manage', order: 32, tick(S) { arrive(S); if (S.tick % 4 === 1) steward(S); if (S.tick % 4 === 3) butler(S); } });
  ISLE.Manage = { auto, setAuto, autoOpen, floors, AUTO, groups, plan, builds, run, rules, drop, say, ro, act, capital: { info, order, CAP } };
})(typeof window !== 'undefined' ? window : globalThis);
