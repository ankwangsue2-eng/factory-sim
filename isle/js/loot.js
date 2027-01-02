// ISLE.Loot — 싸움에서 얻은 것(meet/전리품/결론.md). 스위치 ISLE.LOOT. 새 창·새 재화 없음, 난수 없음
//  ① 얻은 것을 셈해 q.loot 에 적어 둠(끝 화면이 읽음). 힘은 그대로
//  ② 우리보다 센 나라의 군대를 이기면 그 깃발을 수도에 걸고(n.tro) 그날을 수도 이야기에. 한 전쟁에 한 번
//  ③ 이길 확률 70% 아래이고 내 마을이 적보다 적을 때 이기면, 나가 싸운 부대 하나가 좋은 무기를 얻음(u.l=1). 옛 무기 부대부터.
//     새 무기보다 조금 더 셈(RULE.good). 시대가 바뀌면 사라지고, 한 부대에 하나뿐이고, 창고에 안 쌓임. 한 전쟁에 세 번까지. 지킨 쪽도 같음
//     컴퓨터 나라는 부대가 없어 수만 적음: n.lootW={e 시대, n 몇 부대}. 힘은 sortie.js weapon 이 share 로 똑같이 셈
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, P = ISLE.People; if (ISLE.LOOT == null) ISLE.LOOT = true; if (!P || !P.applyBattle) return;
  const RULE = { p: .7, war: 3, strong: 1.15, good: .3 }, on = () => ISLE.LOOT === true, J = (w, a, b) => ISLE.josa(w, a, b), nat = (S, i) => i >= 0 ? S.nations[i] : null, count = (S, i) => S.cities.reduce((a, c) => a + (c.nation === i && !c.ruined ? 1 : 0), 0);
  const KEY = [['food', '식량'], ['gold', '돈'], ['know', '배움']];
  function look(S, q) { // 싸움 앞
    const me = S.player, o = { on: q.att === me || q.def === me }; if (o.on) { const n = nat(S, me); if (n) { o.was = {}; for (const [k] of KEY) o.was[k] = n[k] || 0; } }
    if (q.small || !(q.att >= 0 && q.def >= 0)) return o; const gap = S.clock && S.clock.mode === 'gap'; o.big = true; o.p = (o.on && !gap && S === ISLE.S ? P.preview(q) : P.preview(q, S)).chance; o.n = { [q.att]: count(S, q.att), [q.def]: count(S, q.def) }; o.pw = { [q.att]: P.power(S, q.att), [q.def]: P.power(S, q.def) }; o.w = P.wars(S).find(w => w.id === q.war); return o;
  }
  const sideMen = (q, id) => { const m = q.sortie && q.sortie.men && q.sortie.men[id === q.att ? 'att' : 'def']; return m ? new Set(m.map(x => x.i != null ? x.i : x.id)) : null; };
  function weapon(S, q, N) { // 얻은 병과. 줄 부대가 없으면 ''
    if (N.id !== S.player || !(ISLE.Units && ISLE.Units.on()) || !N.units) { const l = N.lootW && N.lootW.e === N.era ? N.lootW : { e: N.era, n: 0 }; if (l.n >= RULE.war) return ''; N.lootW = { e: l.e, n: l.n + 1 }; return 'melee'; }
    const men = sideMen(q, N.id), u = N.units.filter(u => !(u.l && u.e >= N.era) && (!men || men.has(u.m)) && !(N.uq || []).some(z => z.up === u.i || z.rep === u.i)).sort((a, b) => a.e - b.e || a.i - b.i)[0]; if (!u) return ''; u.e = N.era; u.l = 1; return u.k;
  }
  function flag(S, q, W, L) { const c = S.cities.find(c => c.id === W.capital), at = S.cities.find(c => c.id === (q.city != null ? q.city : q.near)); if (!c || c.ruined || W.camp) return null; const place = at ? at.name : c.name; W.tro = { y: Math.floor(S.year), c: L.color, f: L.name, p: place, n: ((W.tro || {}).n || 0) + 1 };
    if (ISLE.Story && ISLE.Story.add) ISLE.Story.add(S, c, 'banner', `${place}에서 힘센 ${J(L.name, '을', '를')} 이기고 그 깃발을 걸었어요`, { p: 10 }); if (W.id === S.player) ISLE.World.log(S, { t: `${place}에서 힘센 ${J(L.name, '을', '를')} 이겼다. 그 깃발을 ${c.name}에 걸었다.`, k: 'battle', n: [W.id, L.id], big: 1 }); return { f: L.name, city: c.name, c: L.color }; }
  function gain(S, q, r, o, x) { // 싸움 뒤. x = {took}
    const g = q.loot = { l: [] }, me = nat(S, S.player), win = r.winner === q.att || r.winner === 'att' ? q.att : q.def, W = nat(S, win), L = nat(S, win === q.att ? q.def : q.att);
    if (o.was && me && me.alive) { const c = x && x.took && q.att === S.player && S.cities.find(c => c.id === q.city); if (c && c.nation === S.player) g.l.push(['백성', Math.round(c.pop)]); for (const [k, t] of KEY) { const d = Math.round((me[k] || 0) - o.was[k]); if (d > 0) g.l.push([t, d]); } }
    if (!o.big || !W || !W.alive || !L) return; const w = o.w, p = win === q.att ? o.p : 1 - o.p;
    if (o.pw[L.id] > o.pw[win] * RULE.strong && !(w && w.fl)) { if (w) w.fl = 1; const f = flag(S, q, W, L); if (f && win === S.player) g.flag = f; }
    if (p < RULE.p && o.n[win] < o.n[L.id] && (win === q.att ? q.eraD >= q.eraA : q.eraA >= q.eraD)) { const n = w ? (w.lo = w.lo || {})[win] || 0 : 0; if (n < RULE.war) { const k = weapon(S, q, W); if (k) { if (w) w.lo[win] = n + 1; if (win === S.player) g.arm = k; } } }
  }
  /* people.js 가 이 이름을 문지기(작은 싸움은 늘 제자리)로 두었으므로 문지기까지 통째로 감쌈 */ const old = P.applyBattle, wrap = function (q, r, S) { S = S || ISLE.S; if (!on() || !q || !r) return old(q, r, S); let o = null; try { o = look(S, q); } catch (e) { console.error('얻은 것 앞', e); } const x = old(q, r, S); try { if (o) gain(S, q, r, o, x); } catch (e) { console.error('얻은 것', e); } return x; }; Object.defineProperty(P, 'applyBattle', { enumerable: true, configurable: true, writable: true, value: wrap });
  // 끝 화면 줄: [{i 그림, t 글}]
  const num = v => Math.round(v).toLocaleString('ko-KR'), NM = k => ISLE.Units ? ISLE.Units.NAME[k] : '';
  function rows(q) { const g = on() && q && q.loot, o = []; if (!g) return o; if (g.l.length) o.push({ i: 'gift', t: g.l.map(([k, v]) => k === '백성' ? `백성 ${num(v)}명` : k === '배움' ? `배움 +${num(v)}` : `${k} ${num(v)}`).join(' · ') }); if (g.flag) o.push({ i: 'flag', t: `${g.flag.f} 깃발을 수도 ${g.flag.city}에 걸었어요.` }); if (g.arm) o.push({ i: g.arm, t: `${NM(g.arm)} 한 부대가 좋은 무기를 얻었어요.` }); return o; }
  function share(S, id, men, n) { const N = nat(S, id); if (!on() || !N || !men || !n) return 0; let k = 0; if (id === S.player && N.units) { for (const m of men) { const u = N.units.find(u => u.m === m.id); if (u && u.l && u.e >= N.era) k++; } } else if (N.lootW && N.lootW.e === N.era) k = Math.min(N.lootW.n, men.length); return RULE.good * k / n; } // 좋은 무기 든 사람의 몫 × 세기
  const trophy = n => on() && n && n.tro || null;
  ISLE.Loot = { on, RULE, rows, share, trophy };
})(typeof window !== 'undefined' ? window : globalThis);
