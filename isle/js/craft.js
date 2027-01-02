// ISLE.Craft — 마을에 쌓이는 무기 솜씨 (규칙만. 화면은 smith_ui.js 그대로). meet/숙련/결론.md  스위치 ISLE.CRAFT(처음 꺼짐: 꺼지면 아무것도 안 바뀌고 저장에도 안 적음)
//  솜씨는 사람이 아니라 마을에 쌓임. 달력의 해가 아니라 "살아 본 해"로 셈(세월 한 번은 많아야 10년: paths.js gapK 와 같음. 안 그러면 세월 한 번에 다 참)
//  저장 c.cr={v 쌓은 해, n 나라, e 나라 시대, g 지난번 본 대(代)}. 난수 안 씀. 없으면(옛 저장) 지은 햇수로 어림(guess). smith·mul 은 보기만
//  빨라짐: 한 무기만 만들면 1.25배. 잃음: 나라가 바뀌면(빼앗김·떠남) 40%, 새 시대가 오면 새 무기를 배우느라 10%. 이름난 장인: 몇 대에 한 번, 사는 동안 15% 더 만들고 떠날 때 8년 몫을 남김
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, J = (w, a, b) => ISLE.josa(w, a, b), So = () => ISLE.Sortie; if (ISLE.CRAFT == null) ISLE.CRAFT = false;
  const RULE = { bar: [0, 25, 100, 300, 700], skill: [.8, 1, 1.2, 1.4, 1.6], one: 1.25, lost: .6, era: .9, star: .15, gift: 8, rare: 6, life: 42, most: 900 }; // bar ★마다 살아 본 해, life 세월 한 번마다 살아 본 해(어림에만)
  const on = () => ISLE.CRAFT === true && !!So() && So().smithOn(), mine = (S, c) => c.nation === S.player, works = (S, c) => !mine(S, c) || !!c.forge, starOf = v => { let k = 0; for (const b of RULE.bar) if (v >= b - 1e-9) k++; return k; };
  // 달력 y0~y1 을 살아 본 해로 어림: 한 왕(다스림 + 세월)마다 42년 몫
  const CUT = [-2250, 250, 1300, 1500, 1780, 1e9];
  function guess(S, c) { if (!works(S, c)) return 0; let y = mine(S, c) ? c.forgeY != null ? c.forgeY : S.year - 30 : c.founded != null ? c.founded : S.year - 30, v = 0; for (const z of CUT) { if (y >= S.year) break; const e = Math.min(z, S.year); if (e > y) { v += (e - y) * Math.min(1, RULE.life / (25 + ISLE.gapYears(y))); y = e; } } const a = S.nations[c.nation].era; return Math.min(RULE.most, v * Math.pow(RULE.era, Math.min(a, v / 120))); }
  const val = (S, c) => c.cr ? c.cr.v : guess(S, c);
  // 상대 나라는 도읍이 아닌 전쟁 마을이 한 무기만 만든다고 봄
  const speed = (S, c) => { const k = mine(S, c) ? So().makeOf(S, c) : c.path === 'war' && !c.capital ? 'guard' : 'auto'; return k === 'auto' ? 1 : RULE.one; };
  const famed = (S, c, g, star) => { let h = Math.imul((S.seed | 0) ^ (c.id + 1) * 2654435761, 1597334677) ^ Math.imul(g + 7, 3812015801); h = Math.imul(h ^ h >>> 15, 2246822519); return star > 1 && (h ^ h >>> 13) >>> 0 < 4294967296 / RULE.rare; };
  // m = 옛 smith() 가 고른 사람(이름·얼굴·나이·대). 솜씨만 마을 것으로
  function smith(S, c, m) { const v = val(S, c), star = starOf(v), f = famed(S, c, m.g, star), next = star > 4 ? 0 : Math.max(1, Math.ceil((RULE.bar[star] - v) / speed(S, c))); m.star = star; m.next = next || 999; if (next) m.left = 1e6; /* 화면은 next 가 left 보다 작을 때만 'N년 뒤 ★'을 보임. 제자가 이어도 솜씨가 안 떨어지니 늘 별까지 남은 해를 보임 */ m.famed = f; m.v = v; m.name = (m.g ? `${m.g + 1}대째 ` : '') + (f ? '이름난 ' : '') + m.name; m.note = star > 4 ? '섬에서 으뜸가는 솜씨예요' : `${next}년쯤 더 만들면 ★${star + 1}`; return m; }
  const mul = (N, m) => { const k = RULE.skill[m.star - 1] * (m.famed ? 1 + RULE.star : 1); return N.era > 3 ? 1 + (k - 1) * .5 : k; };
  /* 크게 알리는 것은 나라에서 첫 ★, 하나뿐인 이름난 장인, 빼앗은 솜씨만 */ const tell = (S, c, t, loud, say) => { const N = S.nations[c.nation]; ISLE.World.log(S, { t, k: '무기', n: [N.id] }); if (S.clock.mode !== 'live' || S.clock.hold) return; ISLE.emit('craft', { city: c.id, t, loud: !!loud }); if (loud && ISLE.UI && ISLE.UI.toast) ISLE.UI.toast(say); };
  function tick(S, dt) {
    if (!on() || !(dt > 0)) return; const K = ISLE.Paths.gapK(S), slow = S.clock.mode === 'gap' || S.tick % 4 === 0;
    for (const c of S.cities) { const N = S.nations[c.nation]; if (c.ruined || !N || !N.alive || N.camp) continue; let q = c.cr; const w = works(S, c); if (!q) { if (!w) continue; q = c.cr = { v: guess(S, c), n: N.id, e: N.era, g: -1 }; }
      const me = mine(S, c), a = starOf(q.v);
      if (q.n !== N.id) { q.v *= RULE.lost; q.n = N.id; q.e = N.era; q.g = -1; const b = starOf(q.v); if (me && b > 1) tell(S, c, `${c.name}에 ★${b} 무기 솜씨가 남아 있다.`, 1, `${c.name}에 ★${b} 무기 솜씨가 남아 있어요!`); }
      if (q.e < N.era) { q.v *= Math.pow(RULE.era, N.era - q.e); q.e = N.era; } else q.e = N.era;
      if (!w) continue; const s0 = starOf(q.v); q.v = Math.min(RULE.most, q.v + dt * K * speed(S, c));
      if (slow) { const m = So().smith(S, c); if (q.g >= 0 && m.g !== q.g && famed(S, c, q.g, a)) q.v = Math.min(RULE.most, q.v + RULE.gift); if (me && m.famed && q.g !== m.g) tell(S, c, `${c.name}에 ${J(m.name.replace(/^\d+대째 /, ''), '이', '가')} 나왔다. 무기를 더 잘 만든다.`, !S.cities.some(o => o !== c && !o.ruined && mine(S, o) && o.forge && famed(S, o, So().smith(S, o).g, starOf(val(S, o)))), `${c.name}에 ${J(m.name.replace(/^\d+대째 /, ''), '이', '가')} 나왔어요!`); q.g = m.g; }
      const s1 = starOf(q.v); if (me && s1 > s0) tell(S, c, `${c.name}의 무기 솜씨가 ★${s1} 자리에 올랐다.`, !S.cities.some(o => o !== c && !o.ruined && mine(S, o) && o.forge && starOf(val(S, o)) >= s1), `${c.name}, 무기 솜씨 ★${s1}!`); }
  }
  ISLE.Craft = { on, RULE, guess, val, starOf, speed, famed, smith, mul, tick };
  if (ISLE.addSys) ISLE.addSys({ name: 'craft', order: 12.8, tick(S, dt) { tick(S, dt); } });
})(typeof window !== 'undefined' ? window : globalThis);
