// ISLE.Folks: 사람 수는 하나(meet/사람수/결론.md). 온 나라 사람 = 백성(마을 pop의 합) + 병사(army). 스위치 ISLE.FOLKS
//  n.fkA = 셈을 맞춘 병사 수. army 가 까닭 없이 늘면 마을에서 데려오고, 줄면 집으로 보냄. 난수 안 씀
//  끄려면 이 파일 앞에서 ISLE.FOLKS = false. 나라에 두는 값: fkA 맞춘 병사, fkS 바다에 나간 병사, fkD 돌아오지 못한 수, fkL 지난 싸움(n.fa 는 공장 수라 쓰지 말 것)
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}; if (ISLE.FOLKS == null) ISLE.FOLKS = true;
  const RULE = { home: .5, up: .12, war: .25, low: .4, town: .2, least: 25, hand: 1 };
  // home 잃은 병사 가운데 다쳐서 집으로 가는 몫 / up·war 한 해에 채우는 몫(정원에서) / low 정원의 이만큼도 없으면 war 빠르기 / town 한 번에 한 마을에서 데려오는 몫 / least 마을에 남기는 사람 / hand 병사 한 명이 비우는 일손
  const on = () => ISLE.FOLKS === true, towns = (S, n) => S.cities.filter(c => c.nation === n.id && !c.ruined);
  function take(S, n, m) { const l = towns(S, n), f = l.map(c => Math.max(0, Math.min(c.pop * RULE.town, c.pop - RULE.least))), s = f.reduce((a, b) => a + b, 0), v = Math.min(Math.max(0, m), s); if (v > 0) { l.forEach((c, i) => { c.pop -= v * f[i] / s; }); n.pop -= v; } return v; }
  function give(S, n, m) { if (!(m > 0)) return; let l = towns(S, n); if (!l.length) { const c = S.cities[n.capital]; if (!c || c.ruined) return; l = [c]; } const s = l.reduce((a, c) => a + c.pop, 0); for (const c of l) c.pop += s > 0 ? m * c.pop / s : m / l.length; if (n.alive) n.pop += m; }
  const draft = (S, n, m) => { settle(S, n); const v = take(S, n, m); n.army += v; n.fkA = n.army; return v; }; // 백성 → 병사
  const home = (S, n, m) => { settle(S, n); const v = Math.min(n.army, Math.max(0, m)); n.army -= v; n.fkA = n.army; give(S, n, v); return v; }; // 병사 → 백성
  function settle(S, n) { if (n.fkA == null) { n.fkA = n.army; return; } const d = n.army - n.fkA; if (d > 1e-9) n.army = n.fkA + take(S, n, d); else if (d < -1e-9) give(S, n, -d); n.fkA = n.army; }
  // army 를 이미 줄인 바로 뒤에 부름. 반은 돌아오지 못하고 반은 다쳐서 집으로
  function fall(S, n, lost, q) { if (!on() || !(lost > 0)) return null; if (n.fkA == null) n.fkA = n.army + lost; n.fkA -= lost; const back = lost * RULE.home, p0 = n.pop + n.army + lost; give(S, n, back); const o = { y: S.year, lost: Math.round(lost), home: Math.round(back), dead: Math.round(lost) - Math.round(back), from: Math.round(p0), to: Math.round(p0) - (Math.round(lost) - Math.round(back)) }; n.fkD = (n.fkD || 0) + o.dead; if (n.id === S.player) n.fkL = o; if (q) q.folks = Object.assign(q.folks || {}, { [n.id]: o }); return o; }
  function away(S, n, m) { if (!on()) return; if (n.fkA == null) n.fkA = n.army + m; n.fkA -= m; n.fkS = (n.fkS || 0) + m; } // 배를 타고 나감
  function landed(S, n, back, stay, q) { if (!on()) return; const m = n.fkS || 0; n.fkS = 0; if (n.fkA == null) n.fkA = n.army - back; n.fkA += back; const lost = Math.max(0, m - back - stay); if (q) { n.fkA += lost; fall(S, n, lost, q); } else fall_(S, n, lost); }
  const fall_ = (S, n, lost) => { if (lost > 0) { give(S, n, lost * RULE.home); n.fkD = (n.fkD || 0) + lost * (1 - RULE.home); } };
  function flee(S, c, m, n) { const l = n && n.alive ? towns(S, n).filter(q => q !== c) : []; if (!l.length) return 0; const s = l.reduce((a, q) => a + q.pop, 0); for (const q of l) q.pop += m * q.pop / s; n.pop += m; return m; } // 집을 떠난 사람은 옛 나라의 다른 마을로
  function move(S, f, n, m) { settle(S, f); settle(S, n); const v = Math.min(f.army, Math.max(0, m)); f.army -= v; n.army += v; f.fkA = f.army; n.fkA = n.army; return v; } // 병사가 나라를 옮김(포로 몸값)
  function join(S, h, n, m) { settle(S, n); const v = take(S, h, m); n.army += v; n.fkA = n.army; return v; } // 이웃 나라 백성이 우리 병사가 됨
  // world.js economy 가 군대 줄에서 부름
  function refill(S, n, aim, war, dt, relax) { const to = relax(n.army, aim, n.mend > S.year ? .45 : .25, dt); if (to > n.army) draft(S, n, Math.min(to - n.army, aim * (war || n.army < aim * RULE.low ? RULE.war : RULE.up) * dt)); else home(S, n, n.army - to); }
  function view(S, n) { const P = { grow: 0, trade: 0, learn: 0, war: 0, '': 0 }; let pop = 0; for (const c of towns(S, n)) { P[c.path in P ? c.path : ''] += c.pop; pop += c.pop; } return { all: Math.round(pop) + Math.round(n.army), folk: Math.round(pop), army: Math.round(n.army), path: P, last: n.fkL || null }; }
  ISLE.Folks = { on, RULE, take, give, draft, home, settle, fall, away, landed, move, join, flee, refill, view };
  ISLE.addSys({ name: 'folks', order: .5, tick(S) { if (!on()) return; for (const n of S.nations) { if (!n.alive) { if (n.fkA > 0) { give(S, n, n.fkA); n.fkA = 0; } n.fkA = 0; continue; } if (n.fkS > 0 && !(S.voyages || []).some(v => v.nation === n.id && v.goal === 'conquer') && !S.battles.some(q => q.isle != null)) { const b = n.fkS / 2; n.army += b; landed(S, n, b, 0); } settle(S, n); } } });
  if (ISLE.on) ISLE.on('nation-born', e => { const S = ISLE.S; if (!on() || !S) return; const n = S.nations[e.id], f = S.nations[e.from]; if (n) n.fkA = n.army; if (f) f.fkA = f.army; });
})(typeof window !== 'undefined' ? window : globalThis);
