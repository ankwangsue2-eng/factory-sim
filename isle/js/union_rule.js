// ISLE.Union — 큰 땅의 합침·반란 되풀이를 줄이고, 오래 그대로인 섬을 깨움. 화면 없음, 난수 안 씀. 스위치 ISLE.UNION(false 로 끔). 잰 것 meet/튜튜/합침고침.md
//  ok(S, n, m) → n 이 싸움 없이 m 에 들어가도 되나   done(S, n, m) → 들어간 해 적기. 둘 다 world.js 의 '평화로운 합침' 줄에서 부름(붙일 글은 합침고침.md)
//  저장에 더하는 칸: nation.uniY(마지막으로 남의 나라를 합친 해), S.flags.union={t 처음 성질, y 땅 주인이 마지막으로 바뀐 해, h 땅 주인 표시}
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}; if (ISLE.UNION == null) ISLE.UNION = true;
  const RULE = { rest: 50, still: 100, ramp: 100, hot: 1.6 }; // rest 한 나라가 다시 합치기까지 쉬는 해, still 땅 주인이 이만큼 안 바뀌면 섬이 술렁이기 시작(0 이면 안 술렁임), ramp 다 오르는 데 걸리는 해, hot 가장 높은 성질(섬마다 처음 값은 0.07~3.4)
  const on = () => ISLE.UNION === true;
  const ok = (S, n, m) => !on() || !(S.year < m.uniY + RULE.rest); // 한 번도 안 합친 나라는 uniY 가 없어 늘 됨
  const done = (S, n, m) => { if (on()) m.uniY = Math.round(S.year); };
  const owners = S => { let h = 0; for (const c of S.cities) if (!c.ruined) h = (h + Math.imul(c.id + 1, 2654435761) * (c.nation + 7)) | 0; return h; };
  const held = S => S.cities.reduce((a, c) => a + (c.ruined ? 0 : 1), 0);
  function tick(S) { // 섬 성질(S.flags.ppl.temper)은 섬을 만들 때 한 번 정해져 끝까지 감. 낮은 섬은 전쟁이 거의 없어 땅이 천 년씩 그대로라, 오래 안 바뀌면 차츰 올렸다가 바뀌면 처음 값으로
    const f = S.flags && S.flags.ppl; if (!f || f.temper == null) return; const u = S.flags.union;
    if (!on()) { if (u) { f.temper = u.t; delete S.flags.union; } return; }
    const h = owners(S), k = held(S); if (!u) { S.flags.union = { t: f.temper, y: Math.round(S.year), h, k }; return; }
    if (k !== u.k) { u.k = k; u.h = h; } /* 새로 세우거나 버린 마을은 땅 주인이 바뀐 것으로 안 셈 */ else if (h !== u.h) { u.h = h; u.y = Math.round(S.year); }
    const q = RULE.still ? Math.max(0, Math.min(1, (S.year - u.y - RULE.still) / RULE.ramp)) : 0; f.temper = u.t >= RULE.hot ? u.t : u.t + (RULE.hot - u.t) * q;
  }
  ISLE.Union = { RULE, on, ok, done, tick };
  if (ISLE.addSys) ISLE.addSys({ name: 'union', order: 95, tick(S) { tick(S); } });
})(typeof window !== 'undefined' ? window : globalThis);
