// ISLE.Names — 섬이 우리를 무엇으로 기억할까: 여섯 길과 별 (규칙만. 화면은 names_ui.js). meet/이기는길/결론.md 4장. 스위치 ISLE.NAMES(기본 켬). 난수 안 씀
//  한 시대의 반 넘게 잘하면 그 길에 별 하나(시대가 끝날 때). 하나의 길은 합친 지 50년. 별이 need 만큼이면 이름이 남음. 켜진 별은 안 꺼짐
//  견주는 법은 하나: 힘·장터·노래는 "우리만 한 나라의 보통"과 견줌. 나라가 커지면 보통도 같이 커져서 땅만 넓힌다고 쉬워지지 않음. 배움은 그 시대에 섬에서 처음 알아낸 것, 웃음은 남과 안 견줌
//  info(S) → {rows:[{k,name,icon,n 별,need,good 지금 잘함,v,to 지금 값/넘을 값,t 무엇이면 켜지나,now 지금 글,got 이름 얻은 해|null,title}], first, near 가장 가까운 길, pct 이 시대가 얼마나 쌓였나}   title(k)
//  저장: S.flags.names={p 나라,e 시대,y 마지막 본 해,t 쌓은 해,a:{길:잘한 해},s:{길:[별 켜진 시대나 해]},need:{길:수},got:{길:해},first,show:[길],old 지난 시대를 모르고 시작한 시대}
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, W = () => ISLE.World, J = (w, a, b) => ISLE.josa(w, a, b), cl = (v, a, b) => v < a ? a : v > b ? b : v; if (ISLE.NAMES == null) ISLE.NAMES = true;
  const V = { half: .5, need: 4, one: 3, keep: 50, pow: 1.5, gold: .85, song: 1.2, know: .5, least: 2, happy: 70 }; // half 시대의 몫, need·one 이름에 드는 별, keep 합친 뒤 지킬 해, pow·gold·song 우리만 한 나라 보통의 몇 배, know 처음 알아낸 것 가운데 우리 몫, least 적어도 몇 가지, happy 행복
  const P = { // [이름, 그림, 남는 이름, 어떻게 켜나]
    pow: ['힘', 'army', '아무도 못 넘본 나라', '우리만 한 나라보다 군대가 훨씬 세면'], gold: ['장터', 'gold', '모두가 찾아온 장터', '이웃 절반과 장사하고, 우리만 한 나라만큼 벌면'], know: ['배움', 'know', '먼저 알아낸 나라', '섬에서 처음 알아낸 것의 절반이 우리 것이면'],
    song: ['노래', 'culture', '섬이 따라 부른 나라', '싸우지 않는 동안, 우리만 한 나라보다 문화가 크면'], happy: ['웃음', 'happy', '모두가 웃던 나라', `우리 행복이 ${V.happy} 위면`], one: ['하나', 'ally', '한 불가에 모인 나라', `싸움 없이 하나 되고 ${V.keep}년을 함께 살면`] }, KEY = Object.keys(P);
  const on = () => ISLE.NAMES === true, me = S => S && S.player >= 0 ? S.nations[S.player] : null, others = (S, n) => S.nations.filter(m => m.alive && m !== n && !m.camp), size = (S, n) => Math.max(1, W().cities(S, n.id).length);
  // 우리만 한 나라의 보통: 이웃들의 값을 크기로 나눠 평균 내고 우리 크기를 곱함. b = 그 값이 마을 수를 따라 크는 정도(힘만 1보다 낮춰, 싸워서 넓힌 나라도 얻을 수 있게)
  const B = { pow: [.7, (S, n) => W().power(S, n.id)], gold: [.5, (S, n) => W().income(S, n.id)], song: [.25, (S, n) => n.culture || 0] };
  function same(S, n, k) { const [b, f] = B[k], l = others(S, n); if (!l.length) return null; const m = Math.exp(l.reduce((a, o) => a + Math.log(Math.max(1e-3, f(S, o)) / Math.pow(size(S, o), b)), 0) / l.length) * Math.pow(size(S, n), b); return { v: f(S, n), to: m * V[k] }; }
  const start = (S, n, e) => { if (!e) return ISLE.START; const l = S.eraLog.filter(q => q[0] === n.id && q[1] <= e); return l.length ? l[l.length - 1][2] : null; };
  function firsts(S, n, a, b) { let mine = 0, all = 0; for (const k in S.inv) { const q = S.inv[k]; if (q.y >= a && q.y < b) { all++; if (q.n === n.id) mine++; } } return { mine, all }; }
  const pals = (S, n) => { const l = others(S, n); return { n: l.filter(m => ['ally', 'trade'].includes(W().rel(S, n.id, m.id).state)).length, to: Math.ceil(l.length / 2), all: l.length }; };
  function look(S, n, k, f) { // 지금 잘하고 있나 {ok,v,to}
    if (k === 'happy') return { ok: n.happy >= V.happy, v: Math.round(n.happy), to: V.happy }; if (k === 'know') { const q = firsts(S, n, f.ys, 1e9), to = Math.max(V.least, Math.ceil(q.all * V.know)); return { ok: q.mine >= to, v: q.mine, to }; }
    if (k === 'one') return { ok: false }; const q = same(S, n, k); if (!q) return { ok: false, alone: 1 }; const p = k === 'gold' ? pals(S, n) : null, w = k === 'song' && W().atWar(S, n.id); return { ok: q.v >= q.to && !w && (!p || p.n >= p.to), v: q.v, to: q.to, p, w };
  }
  const fresh = (S, n) => ({ p: n.id, e: n.era, y: S.year, ys: start(S, n, n.era) ?? S.year, t: 0, a: {}, s: {}, need: {}, got: {}, first: null, show: [] });
  function adopt(S, n) { // 옛 저장: 배움은 기록(S.inv·eraLog)으로 알 수 있어 채움. 나머지는 비워 두고, 남은 시대에 맞춰 필요한 별을 줄임
    const f = S.flags.names = fresh(S, n), late = S.year > ISLE.START + 300, left = 7 - n.era, k4 = late ? cl(Math.ceil(left * V.need / 7), 1, V.need) : V.need; for (const k of KEY) { f.s[k] = []; f.need[k] = k === 'one' ? late ? cl(n.era >= 5 ? 1 : n.era >= 2 ? 2 : V.one, 1, V.one) : V.one : k4; } if (!late) return f; f.old = n.era;
    for (let e = 0; e < n.era; e++) { const a = start(S, n, e), b = start(S, n, e + 1); if (a == null || b == null) continue; const q = firsts(S, n, a, b); if (q.all && q.mine >= Math.max(V.least, q.all * V.know)) f.s.know.push(e); } if (f.s.know.length >= f.need.know) f.need.know = Math.min(V.need, f.s.know.length + 1); if (f.s.know.length >= f.need.know) f.s.know = f.s.know.slice(-(f.need.know - 1)); // 열자마자 이름이 나오지 않게 하나는 남겨 둠
    return f;
  }
  const st = S => { const n = me(S); if (!on() || !n || !n.alive || !S.flags) return null; const f = S.flags.names; return f && f.p === n.id ? f : adopt(S, n); };
  function star(S, n, f, k, at) { f.s[k].push(at); if (f.got[k] == null && f.s[k].length >= f.need[k]) { f.got[k] = Math.floor(S.year); if (!f.first) f.first = k; f.show.push(k); W().log(S, { t: `섬은 ${J(n.name, '을', '를')} ‘${P[k][2]}’로 기억하게 되었다.`, k: 'quest', n: [n.id], big: 2 }); ISLE.emit('names', { k: 'name', p: k }); } else ISLE.emit('names', { k: 'star', p: k, n: f.s[k].length, need: f.need[k] }); }
  function close(S, n, f, e) { for (const k of KEY) { if (k === 'one') continue; if (k === 'know' ? (q => q.mine >= Math.max(V.least, q.all * V.know))(firsts(S, n, f.ys, S.year + (S.over ? 1 : 0))) : f.t > 0 && (f.a[k] || 0) >= f.t * V.half) star(S, n, f, k, e); } f.t = 0; f.a = {}; f.ys = S.year; }
  function tick(S) {
    const n = me(S); if (!on() || !n || !n.alive || n.camp) return; if (S.tick % 4 && S.clock.mode !== 'gap') return; const f = st(S); if (!f) return; const d = Math.max(0, S.year - f.y); f.y = S.year;
    if (n.era !== f.e) { close(S, n, f, f.e); f.e = n.era; } f.t += d; for (const k of KEY) if (k !== 'one' && k !== 'know' && look(S, n, k, f).ok) f.a[k] = (f.a[k] || 0) + d;
    const b = S.flags.bond; if (b) for (const q of b.done) if (!q.st && S.year >= q.y + V.keep) { const l = q.c.filter(i => !S.cities[i].ruined); q.st = l.filter(i => S.cities[i].nation === n.id).length * 2 >= q.c.length ? 1 : -1; if (q.st > 0) star(S, n, f, 'one', q.y + V.keep); }
  }
  function info(S) {
    const n = me(S), f = st(S); if (!f) return null; const num = v => W().num(Math.round(v)), rows = KEY.map(k => { const l = look(S, n, k, f), q = f.a[k] || 0, good = k === 'know' ? l.ok : k === 'one' ? !!(S.flags.bond && S.flags.bond.done.some(z => !z.st)) : f.t > 0 ? q >= f.t * V.half : l.ok, b = S.flags.bond, wait = b && b.done.find(z => !z.st);
      const now = k === 'one' ? wait ? `${wait.name} 사람들과 함께 산 지 ${Math.max(0, Math.floor(S.year - wait.y))}년` : b && b.x != null ? `${J(S.nations[b.x].name, '과', '와')} 약속한 때까지 ${Math.max(0, Math.ceil(b.y1 - S.year))}년` : '[외교]에서 친한 나라에 청해요' : l.alone ? '견줄 이웃이 없어요' : k === 'know' ? `이 시대에 ${l.v}가지 · ${l.to}가지면 돼요` : k === 'happy' ? `지금 행복 ${l.v}` : `지금 ${num(l.v)} · ${num(l.to)}이면 돼요` + (l.p && l.p.n < l.p.to ? `. 장사할 이웃 ${l.p.to - l.p.n}곳 더` : '') + (l.w ? '. 지금은 싸우는 중이에요' : '');
      return { k, name: P[k][0], icon: P[k][1], title: P[k][2], n: f.s[k].length, need: f.need[k], good, ok: l.ok, t: P[k][3], now, got: f.got[k] == null ? null : f.got[k] }; });
    const left = rows.filter(r => r.got == null).sort((a, b) => (a.need - a.n - (a.good ? .5 : 0)) / a.need - (b.need - b.n - (b.good ? .5 : 0)) / b.need); return { rows, first: f.first, near: left[0] ? left[0].k : null, old: f.old, era: n.era };
  }
  const names = S => { const f = S && S.flags && S.flags.names; return f && f.p === S.player ? KEY.filter(k => f.got[k] != null).sort((a, b) => (b === f.first) - (a === f.first) || f.got[a] - f.got[b]).map(k => ({ k, t: P[k][2], icon: P[k][1], y: f.got[k] })) : []; };
  ISLE.addSys({ name: 'names', order: 61, tick }); ISLE.on('over', o => { const S = ISLE.S, n = me(S), f = S && S.flags && S.flags.names; if (on() && o && o.kind === 'end' && n && n.alive && f && f.p === n.id && !f.end) { f.end = 1; close(S, n, f, n.era); } });
  ISLE.Names = { V, P, KEY, on, st, info, names, look, tick };
})(typeof window !== 'undefined' ? window : globalThis);
