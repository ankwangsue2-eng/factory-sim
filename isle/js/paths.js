// 마을 길 쌓기 (meet/마을길/결론.md). core.js 다음, world.js 앞에 읽음. 난수를 쓰지 않음.
// c.walk={war,learn,trade,grow} 걸은 해(안 줄어듦), c.built=[3칸이 먼저 된 길 차례], n.sh=길마다 나라 몫 0~1, n.avg=길마다 평균 칸 0~5
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, P = ['war', 'learn', 'trade', 'grow'], BAR = [0, 10, 60, 180, 400], POW = [0, .5, .7, .85, .95, 1], REST = .3, GAPY = 10, MAX = { war: .5, learn: .16, trade: .22, grow: .2 }, BIRTH = 1.5; // MAX = 온 나라가 그 길 다섯 칸일 때 군사·배움·돈·식량이 느는 몫(식과 화면이 같이 씀). BIRTH = 농사: 사람 느는 빠르기에 더하는 몫
  const zero = () => ({ war: 0, learn: 0, trade: 0, grow: 0 }), years = (c, p) => c.walk && c.walk[p] || 0;
  const level = (S, c, p) => { const y = years(c, p); let k = 0; if (y > 0) for (const b of BAR) if (y >= b) k++; return c.path === p ? Math.max(k, c.nation === S.player ? 1 : 2) : k; }; // 컴퓨터 나라는 지금 길이 적어도 2칸
  const cells = (S, c) => { const o = zero(); for (const p of P) o[p] = level(S, c, p); return o; };
  const past = (S, c) => P.filter(p => p !== c.path).map(p => [p, level(S, c, p)]).filter(q => q[1] > 2).sort((a, b) => b[1] - a[1] || years(c, b[0]) - years(c, a[0])).slice(0, 2);
  // 지금 길로 dt해를 더 걸음(세월은 한 번에 많아야 10년). 내 마을이 4·5칸이 되면 알림
  function tread(S, c, dt) { const w = c.walk = c.walk || zero(), a = level(S, c, c.path); w[c.path] += dt; const b = level(S, c, c.path); if (b > 2) { const l = c.built = c.built || []; if (!l.includes(c.path)) l.push(c.path); } if (b > a && b > 1 && c.nation === S.player) ISLE.emit('path-cell', { city: c.id, path: c.path, cell: b, gap: S.clock.mode === 'gap' }); }
  const gapK = S => S.clock.mode === 'gap' ? Math.min(1, GAPY / (S.clock.total * S.clock.dt)) : 1;
  function sums(S, l) { const sh = zero(), avg = zero(); let T = 0; for (const c of l) { T += c.pop; for (const p of P) { const k = level(S, c, p); if (!k) continue; avg[p] += c.pop * k; sh[p] += c.pop * POW[k] * (p === c.path ? 1 : REST); } } T = Math.max(1, T); for (const p of P) { avg[p] /= T; sh[p] = Math.min(1, sh[p] / T); } return { sh, avg }; }
  // 마을 하나가 나라에 주는 몫(%). 사람 비율 × 칸 힘 × 최대. k칸이라 치고(old=안 걷는 길) 셈. sums 와 같은 식이라 다 더하면 n.sh × MAX
  const people = l => { let T = 0; for (const c of l) T += c.pop; return Math.max(1, T); };
  const part = (c, p, k, T, old) => c.pop / T * POW[k] * (old ? REST : 1) * MAX[p] * 100;
  const parts = (S, c, T) => { const o = zero(); for (const p of P) o[p] = part(c, p, level(S, c, p), T, p !== c.path); return o; };
  const best = a => P.reduce((b, p) => a[p] > a[b] ? p : b, 'grow');
  // 나라 길: 평균 1등이 지금 뜻보다 .3칸 넘게 앞설 때만 바뀜. cur가 길이 아닌 뜻(축제·평화)이어도 됨
  const lead = (avg, cur, asPath) => { const q = best(avg); return avg[q] > (avg[asPath] || 0) + .3 ? q : cur; };
  function load(S) { for (const c of S.cities) { if (c.ruined || c.walk) continue; c.walk = zero(); if (c.path) { const y = c.pathN || 0; c.walk[c.path] = y >= 30 ? Math.max(BAR[2], y) : y; if (y >= 30) c.built = [c.path]; } } } // 옛 3칸은 새 3칸으로
  ISLE.Paths = { P, BAR, POW, REST, MAX, BIRTH, years, level, cells, past, tread, gapK, sums, people, part, parts, best, lead, load };
})(typeof window !== 'undefined' ? window : globalThis);
