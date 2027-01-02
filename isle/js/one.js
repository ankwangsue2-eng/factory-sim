// ISLE.One — 싸우지 않고 하나 되기 (규칙만. 화면은 one_ui.js). meet/이기는길/결론.md 4장. 스위치 ISLE.ONE(기본 켬). 난수 안 씀
//  우리가 청함 → 20년 약속 → 마을·백성·병사·돈이 그대로 우리와 함께. 확률 없음. 못 하면 까닭이 why 에
//  info(S,x) → {rows:[{k,ok,v,need,t}], got, ok, why, cost, towns, on:{left,wait}}   ask(S,x) → {ok,msg}
//  live(S,c) 하나 된 마을이면 {name 옛 나라, y 해, years, goal 5|50, miss 그리워함, left 떠날 수 있는 때까지}   ease(n,c,k) 마음 셈에 곱함(world.js)   hold(S,c) 아직 못 떠남(world.js·people.js)
//  저장: S.flags.bond={x 약속한 나라,y0,y1, yl 마지막으로 하나 된 해, done:[{id,name,y,c:[마을],kid 그 나라 왕}], show:[done 번호], cut:{t,y}}   마을 c.bond={n 지금 나라,f 옛 나라,y 해,w 그리워한다고 알린 해}
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, W = () => ISLE.World, P = () => ISLE.People, J = (w, a, b) => ISLE.josa(w, a, b), num = v => Math.round(v).toLocaleString('ko-KR'); if (ISLE.ONE == null) ISLE.ONE = true;
  const V = { era: 2, ally: 60, like: 45, size: 25, happy: 55, near: 5, wait: 20, cost: .5, rest: 250, half: 2, home: .8, big: .6, warn: 30, keep: 50, low: 10, sad: 35, unity: 5, loyal: 75 };
  // era 중세부터 / ally 동맹 해 / like+size 좋아하는 마음(작은 나라 45, 우리 반만 하면 70) / happy·near 우리 웃음 / wait 약속 / cost 한 해 벌이의 몇 배 / rest 다음까지 / half 우리 마을이 그쪽의 몇 배 / home·big 그리움·너무 큼을 줄이는 몫 / warn 떠나기 앞 예고 / low·sad 약속이 깨지는 선
  const on = () => ISLE.ONE === true, me = S => S && S.player >= 0 ? S.nations[S.player] : null, rel = (S, x) => W().rel(S, S.player, x), st = S => S.flags.bond = S.flags.bond || { done: [], show: [] }, towns = (S, i) => W().cities(S, i), war = (S, i) => P().wars(S).some(w => w.a === i || w.b === i);
  function info(S, x) {
    const n = me(S), t = S.nations[x]; if (!on() || !n || !t || !n.alive || !t.alive || n === t || n.camp) return null; const r = rel(S, x), f = S.flags.bond || {}, mine = towns(S, n.id).length, tn = towns(S, x).length, yr = r.state === 'ally' ? Math.floor(S.year - r.since) : 0;
    const need = Math.round(V.like + V.size * Math.min(1, V.half * tn / Math.max(1, mine))), hn = Math.max(V.happy, Math.round(t.happy - V.near)), share = r.kin ? '두 집안이 사돈이에요' : ISLE.Culture && ISLE.Culture.same(n, t) >= 2 ? '같은 놀이를 즐겨요' : '';
    const rows = [{ k: 'ally', ok: yr >= V.ally, v: yr, need: V.ally }, { k: 'like', ok: r.like >= need, v: Math.round(Math.min(r.like, r.like >= need ? 100 : need - 1)), need }, { k: 'share', ok: !!share, t: share }, { k: 'happy', ok: n.happy >= hn, v: Math.round(Math.min(n.happy, n.happy >= hn ? 100 : hn - 1)), need: hn }], lack = rows.find(q => !q.ok);
    const rest = f.yl == null ? 0 : Math.ceil(f.yl + V.rest - S.year), cost = Math.ceil(W().income(S, n.id) * V.cost), mineP = f.x === x;
    const why = mineP ? '벌써 약속했어요' : n.era < V.era ? '중세가 되면 할 수 있어요' : n.vassalOf >= 0 ? '우리가 먼저 홀로 서야 해요' : f.x != null ? `${J(S.nations[f.x].name, '과', '와')} 약속한 게 있어요` : rest > 0 ? `${rest}년 뒤에 또 할 수 있어요` : r.state === 'war' ? '지금 싸우고 있어요' : tn * V.half > mine ? '우리 마을이 두 배는 돼야 해요' : war(S, n.id) ? '우리가 싸우는 중이에요' : war(S, x) ? `${J(t.name, '이', '가')} 싸우는 중이에요` : t.vassalOf >= 0 && t.vassalOf !== n.id ? '다른 나라를 섬기고 있어요'
      : lack ? { ally: yr ? `동맹으로 ${V.ally - yr}년 더 지내요` : '먼저 동맹을 맺어요', like: `사이가 ${need}은 돼야 해요`, share: '혼인하거나 같은 놀이 둘을 즐겨요', happy: '우리 백성이 더 웃어야 해요' }[lack.k] : (n.gold || 0) < cost ? `돈이 ${num(cost - Math.max(0, n.gold || 0))} 모자라요` : '';
    return { rows, got: rows.filter(q => q.ok).length, ok: !why, why, cost, towns: tn, on: mineP ? { left: Math.max(0, Math.ceil(f.y1 - S.year)), wait: S.year >= f.y1 } : null };
  }
  function ask(S, x) {
    const i = info(S, x); if (!i) return { ok: false, msg: '지금은 할 수 없어요.' }; if (!i.ok) return { ok: false, msg: i.why + '.' }; if (S.clock.mode === 'gap' || S.clock.hold) return { ok: false, msg: '세월이 흐르는 동안에는 할 수 없어요.' }; const n = me(S), t = S.nations[x], f = st(S); n.gold -= i.cost; f.x = x; f.y0 = S.year; f.y1 = S.year + V.wait; delete f.cut;
    W().log(S, { t: `${J(n.name, '이', '가')} ${t.name}에 하나가 되자고 했다. 두 나라는 ${V.wait}년을 함께 지내 보기로 했다.`, k: 'peace', n: [n.id, x], big: 1 }); ISLE.emit('one', { k: 'ask', x }); return { ok: true, msg: `좋대요! ${V.wait}년 뒤에 하나가 돼요.` };
  }
  const tied = (n, c) => c.bond && n && c.bond.n === n.id ? c.bond : null, ease = (n, c, k) => on() && tied(n, c) ? V[k] : 1;
  function hold(S, c) { const b = on() && tied(S.nations[c.nation], c); return !!b && (b.w == null || S.year < b.w + V.warn); } // 알린 지 서른 해가 안 됐으면 못 떠남
  function live(S, c) { const b = tied(S.nations[c.nation], c); if (!on() || !b || !S.nations[b.f]) return null; const y = Math.floor(S.year - b.y); return y >= V.keep && b.w == null ? null : { name: S.nations[b.f].name, y: b.y, years: y, goal: y < 5 ? 5 : V.keep, miss: b.w != null, left: b.w != null ? Math.max(0, Math.ceil(b.w + V.warn - S.year)) : 0 }; }
  function join(S, n, t) { // 마을·백성·병사·돈을 그대로 옮김. 사람 수는 늘지도 줄지도 않음
    const f = st(S), F = ISLE.Folks && ISLE.Folks.on() ? ISLE.Folks : null, l = towns(S, t.id), know = n.know, kid = t.ruler, gold = Math.max(0, t.gold || 0), cap = S.cities[t.capital];
    if (S.voyages) { S.voyages = S.voyages.filter(v => v.nation !== t.id); if (F && t.fkS > 0) { t.army += t.fkS; t.fkA = (t.fkA == null ? t.army : t.fkA + t.fkS); t.fkS = 0; } } // 바다에 나간 병사는 먼저 집으로
    for (const p of S.people) if (p.died == null && p.captiveOf >= 0 && (p.captiveOf === t.id || p.nation === t.id)) { p.captiveOf = -1; delete p.cap; } // 붙잡혀 있던 사람은 모두 풀려남
    if (F) F.move(S, t, n, t.army); else { n.army += t.army; t.army = 0; } n.gold = (n.gold || 0) + gold; t.gold = 0; for (const c of S.cities) for (const m of c.mines || []) if (m.w === t.id || m.w === n.id && c.nation === t.id) delete m.w;
    const y = Math.floor(S.year), food = t.food || 0, mf = n.food || 0; for (const c of l) { W().takeCity(S, c.id, n.id, 'gift'); c.loyal = V.loyal; c.bond = { n: n.id, f: t.id, y }; } n.food = mf + food; n.know = Math.min(n.know, know + 30); n.unity = Math.max(0, n.unity - V.unity); if (ISLE.Union) ISLE.Union.done(S, t, n);
    f.x = null; f.yl = S.year; f.done.push({ id: t.id, name: t.name, y, c: l.map(c => c.id), kid, who: kid >= 0 ? (S.people.find(p => p.id === kid) || {}).name : '' }); f.show = f.show || []; f.show.push(f.done.length - 1);
    W().log(S, { t: `${J(t.name, '과', '와')} ${J(n.name, '이', '가')} 싸움 없이 하나가 되었다. 두 나라 사람들이 한 불가에 둘러앉았다.`, k: '합침', n: [n.id, t.id], big: 2 }); W().album(S, 'unify', `${J(t.name, '과', '와')} 하나가 된 날`); if (cap && ISLE.Story && ISLE.Story.add) ISLE.Story.add(S, cap, 'banner', `${J(n.name, '과', '와')} 싸움 없이 하나가 됐어요`, { p: 8 }); ISLE.emit('one', { k: 'done', x: t.id });
  }
  function tick(S) {
    const n = me(S), f = S.flags.bond; if (!on() || !n || !n.alive || !f) return;
    if (f.x != null) { const t = S.nations[f.x], r = t && rel(S, f.x), bad = !t || !t.alive ? '그 나라가 사라져서' : r.state !== 'ally' ? '동맹이 끊겨서' : r.like < V.low ? '사이가 나빠져서' : n.happy < V.sad ? '우리 백성이 너무 힘들어서' : n.vassalOf >= 0 ? '우리가 남의 속국이 되어서' : '';
      if (bad) { f.cut = { t: bad, y: Math.floor(S.year), x: f.x }; f.x = null; W().log(S, { t: `${bad} 하나가 되자던 약속이 깨졌다.`, k: 'break', n: [n.id, t ? t.id : -1], big: 1 }); ISLE.emit('one', { k: 'cut', x: f.cut.x, t: bad }); }
      else if (S.year >= f.y1 && !war(S, n.id) && !war(S, t.id) && !S.battles.length) join(S, n, t); }
    for (const d of f.done) if (d.kid >= 0 && !d.in) { const p = S.people.find(p => p.id === d.kid); if (!p || p.died != null) d.in = 1; else if (p.nation === n.id && !p.ruler) { d.in = 1; if (!p.noarm && S.year - p.born < 60) p.general = true; } } // 그 나라 왕은 우리 장수로
    if (S.tick % 4 === 0 || S.clock.mode === 'gap') for (const d of f.done) for (const i of d.c) { const c = S.cities[i], b = c && !c.ruined && tied(n, c); if (!b) continue; const aim = W().loyalAim(S, c); if (b.w == null && aim < 33 && c.loyal < 50) { b.w = Math.floor(S.year); ISLE.emit('one', { k: 'miss', c: i }); } else if (b.w != null && aim > 45 && c.loyal > 50) delete b.w; }
  }
  ISLE.addSys({ name: 'one', order: 60, tick }); ISLE.One = { V, on, info, ask, live, ease, hold, tied, st };
})(typeof window !== 'undefined' ? window : globalThis);
