// ISLE.AutoPick — [자동으로 구경]이 [결과만 보기]와 같은 결과로 끝나게. 싸움 규칙은 안 건드림. 화면 없음. 스위치 ISLE.PICKFIGHT(false 로 끔). 잰 것 meet/튜튜/구경맞춤.md
//  seed(q, S, side, auto, sd) → 보여 줄 싸움의 씨앗. 먼저 [결과만 보기]의 주사위(People.autoResolve)를 굴리고, 그 결과로 끝나는 씨앗을 찾음. 못 찾으면 sd 그대로
//  brains(B, side) → 구경할 때 두 편의 머리(battleview.js run 과 같음). [끝내기]도 이것으로 마저 돌려야 결과가 안 뒤집힘
//  odd(B) → 진 편이 이긴 편보다 사람이 훨씬 많은 채로 끝났나(보기에 이상함). 부탁(q)도 S 도 안 바꿈, 저장에 더하는 것 없음
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}; if (ISLE.PICKFIGHT == null) ISLE.PICKFIGHT = true;
  const RULE = { tries: 24, extra: 6, ms: 600, step: 7919, many: 1.5, gap: 3 }; // tries 많아야 몇 번 찾나, extra 이상한 끝이면 더 찾는 번, ms 이만큼 걸리면 그만 찾음, many·gap 진 편이 몇 배이고 몇 명 많으면 이상한가
  const on = () => ISLE.PICKFIGHT === true, other = s => s === 'att' ? 'def' : 'att', now = () => root.performance && root.performance.now ? root.performance.now() : Date.now();
  const brains = (B, side) => ({ [side]: 'easy', [other(side)]: B.rv === 3 ? undefined : 'hard' });
  const men = (B, s) => B.units.filter(u => u.alive && !u.prop && u.side === s).length + (B.wait ? B.wait[s].length : 0);
  function odd(B) { const o = B.over; if (!o) return false; const w = men(B, o.winner), l = men(B, other(o.winner)); return l >= w * RULE.many && l - w >= RULE.gap; }
  const last = { tries: 0, ms: 0, hit: false, odd: false }; // 시험에서 보는 마지막 찾기
  function seed(q, S, side, auto, sd) {
    if (!on() || !auto || !q || !side) return sd; const t0 = now(); let got = null; last.tries = 0; last.hit = last.odd = false;
    try {
      const BT = ISLE.Battle, want = ISLE.People.autoResolve(q).winner === q[side];
      for (let i = 0, left = RULE.tries; i < left; i++) {
        const s2 = (sd + i * RULE.step) >>> 0, B = BT.create(q, S, { playerSide: side, seed: s2 }); BT.autoRun(B, S, { brains: brains(B, side) }); last.tries = i + 1;
        if ((B.over.winner === side) === want) { const x = odd(B); if (got == null || !x) { got = s2; last.hit = true; last.odd = x; } if (!x) break; left = Math.min(left, i + 1 + RULE.extra); }
        if (now() - t0 > RULE.ms) break;
      }
    } catch (e) { console.error('구경 고르기', e); }
    last.ms = now() - t0; return got == null ? sd : got;
  }
  ISLE.AutoPick = { RULE, on, brains, odd, seed, last };
})(typeof window !== 'undefined' ? window : globalThis);
