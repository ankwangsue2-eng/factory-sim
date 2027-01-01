// 마을 길 쌓기 (meet/마을길/결론.md). core.js 다음, world.js 앞에 읽음. 난수를 쓰지 않음.
// c.walk={war,learn,trade,grow} 걸은 해(안 줄어듦), c.built=[3칸이 먼저 된 길 차례], n.sh=길마다 나라 몫 0~1, n.avg=길마다 평균 칸 0~5
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, P = ['war', 'learn', 'trade', 'grow'], BAR = [0, 10, 60, 180, 400], POW = [0, .5, .7, .85, .95, 1], REST = .3, GAPY = 10, MAX = { war: .5, learn: .16, trade: .22, grow: .2 }, BIRTH = 1.5; // MAX = 온 나라가 그 길 다섯 칸일 때 군사·배움·돈·식량이 느는 몫(식과 화면이 같이 씀). BIRTH = 농사: 사람 느는 빠르기에 더하는 몫
  const zero = () => ({ war: 0, learn: 0, trade: 0, grow: 0 }), years = (c, p) => c.walk && c.walk[p] || 0;
  const level = (S, c, p) => { const y = years(c, p); let k = 0; if (y > 0) for (const b of BAR) if (y >= b) k++; return c.path === p ? Math.max(k, c.nation === S.player ? 1 : 2) : k; }; // 컴퓨터 나라는 지금 길이 적어도 2칸
  const cells = (S, c) => { const o = zero(); for (const p of P) o[p] = level(S, c, p); return o; };
  const past = (S, c) => P.filter(p => p !== c.path).map(p => [p, level(S, c, p)]).filter(q => q[1] > 2).sort((a, b) => b[1] - a[1] || years(c, b[0]) - years(c, a[0])).slice(0, 2);
  // 지금 길로 dt해를 더 걸음(세월은 한 번에 많아야 10년). 내 마을이 4·5칸이 되면 알림
  function tread(S, c, dt) { const w = c.walk = c.walk || zero(), a = level(S, c, c.path); w[c.path] += dt; const b = level(S, c, c.path); if (b > 2) { const l = c.built = c.built || []; if (!l.includes(c.path)) l.push(c.path); } if (b > a && b === 5 && ISLE.Story) ISLE.Story.add(c, { k: 'cell', t: `${{ war: '전쟁', learn: '문화', trade: '장사', grow: '농사' }[c.path]} 길 다섯 칸을 채웠어요`, icon: 'star', pts: 10 }); if (b > a && b > 1 && c.nation === S.player) ISLE.emit('path-cell', { city: c.id, path: c.path, cell: b, gap: S.clock.mode === 'gap' }); }
  const gapK = S => S.clock.mode === 'gap' ? Math.min(1, GAPY / (S.clock.total * S.clock.dt)) : 1;
  // ── 마을 시대(meet/마을시대/결론.md). c.era 지금 시대, c.tree 시대마다 고른 길, c.risen 그 가운데 정말 오른 칸 수, c.ew 나라에 새 시대가 온 뒤 익힌 해, c.w0 지난번 오를 때의 walk, c.full 다 찬 해
  const NEED = [0, 170, 190, 130, 80, 32, 64], GOAL = 100, WAIT = 10, LATEK = .08, LATES = .12, BERA = { factory: 4, station: 4, airport: 6 }, PERK = { war: .1, learn: .05, trade: .05, grow: .05 };
  const lagOf = (S, c) => Math.max(0, S.nations[c.nation].era - c.era), late = (S, c) => 1 - LATES * lagOf(S, c), lateK = (S, c) => (1 - LATEK * lagOf(S, c)) * (1 + PERK.grow * perks(c).grow); // 늦은 마을: 나라에 주는 몫, 먹일 수 있는 사람
  const ENAME = ['원시', '고대', '중세', '화약', '산업', '대전', '현대'], TNAME = { war: ['사냥', '창', '성채', '대포 요새', '무기 공장', '참호', '작전 기지'], learn: ['노래', '글방', '배움터', '인쇄소', '학교', '방송', '공연장'], trade: ['조개', '장터', '상인', '뱃길', '백화점', '역전', '쇼핑'], grow: ['움막 밭', '둑밭', '물레방아', '큰 곳간', '기계 농장', '들판', '온실'] };
  const NOPERK = zero(); function perks(c) { if (!c.risen) return NOPERK; const o = zero(); for (const p of c.tree.slice(-c.risen)) if (p) o[p]++; return o; }
  function perkSum(S, l) { const o = zero(); let T = 0; for (const c of l) { T += c.pop; if (!c.risen) continue; const k = perks(c); for (const p of P) o[p] += c.pop * k[p] * PERK[p]; } for (const p of P) o[p] /= Math.max(1, T); return o; } // 배움·돈 덤은 사는 사람 몫만큼 나라에
  const top2 = (S, c) => { const n = S.nations[c.nation], w0 = c.w0 || NOPERK, v = p => years(c, p) - (w0[p] || 0), a = P.slice().sort((x, y) => v(y) - v(x) || years(c, y) - years(c, x) || (y === c.path) - (x === c.path)), one = v(a[0]) > 0 ? a[0] : c.path || a[0], np = { culture: 'learn', peace: 'grow' }[n.policy] || n.policy, r = a.filter(p => p !== one), two = years(c, r[0]) > 0 ? r[0] : np !== one && P.includes(np) ? np : r[0]; return [[one, 'walk', v(one)], [two, v(two) > 0 ? 'walk' : years(c, two) > 0 ? 'old' : 'nation', years(c, two)]]; };
  const storyPts = c => { let s = 0; for (let i = (c.story || []).length - 1; i >= 0 && c.story[i].k !== 'rise'; i--) s += c.story[i].pts || 0; return s; };
  const eraRate = (S, c) => 60 / NEED[Math.min(6, c.era + 1)] * (1 + .1 * Math.max(0, level(S, c, c.path) - 1)) * (lagOf(S, c) > 1 ? 2 : 1); // 한 해에 오르는 점수. 길 칸이 높으면 빨리 익히고, 두 시대 늦으면 이웃이 가르쳐 두 배
  // 점수 다섯. 미리 쌓이는 것(건물·이야기·문화·사람)은 다 합쳐 72까지 → 적어도 28은 새 시대를 살며 익혀야 함
  function eraParts(S, c, mean) { const n = S.nations[c.nation], b = c.specials.length, st = storyPts(c), cu = n.cul && n.cul.have ? Object.keys(n.cul.have).length : 0; return [{ k: 'way', n: c.ew || 0, pts: Math.min(GOAL, c.ep || 0), max: GOAL }, { k: 'bld', n: b, pts: Math.min(30, b * 6), max: 30 }, { k: 'story', n: (c.story || []).length, pts: Math.min(20, st), max: 20 }, { k: 'cult', n: cu, pts: Math.min(10, cu * 1.5), max: 10 }, { k: 'ppl', n: c.pop, pts: Math.min(12, c.pop / Math.max(1, mean) * 7), max: 12 }]; }
  const eraPts = (S, c, mean) => { let v = 0; for (const q of eraParts(S, c, mean)) v += q.pts; return Math.min(GOAL, v); };
  const plant = c => { if (c.tree || !c.path) return; c.tree = Array(c.era).fill(null).concat(c.path); c.risen = 0; c.w0 = Object.assign({}, c.walk); };
  function eraRise(S, c, p) { plant(c); c.era++; c.tree.push(p); c.risen++; c.w0 = Object.assign(zero(), c.walk); c.ew = c.ep = 0; delete c.full; }
  function sums(S, l) { const sh = zero(), avg = zero(); let T = 0; for (const c of l) { T += c.pop; for (const p of P) { const k = level(S, c, p); if (!k) continue; avg[p] += c.pop * k; sh[p] += c.pop * late(S, c) * POW[k] * (p === c.path ? 1 : REST); } } T = Math.max(1, T); for (const p of P) { avg[p] /= T; sh[p] = Math.min(1, sh[p] / T); } return { sh, avg }; }
  // 마을 하나가 나라에 주는 몫(%). 사람 비율 × 칸 힘 × 최대. k칸이라 치고(old=안 걷는 길) 셈. sums 와 같은 식이라 다 더하면 n.sh × MAX
  const people = l => { let T = 0; for (const c of l) T += c.pop; return Math.max(1, T); };
  const part = (c, p, k, T, old, S) => c.pop / T * (S ? late(S, c) : 1) * POW[k] * (old ? REST : 1) * MAX[p] * 100;
  const parts = (S, c, T) => { const o = zero(); for (const p of P) o[p] = part(c, p, level(S, c, p), T, p !== c.path, S); return o; };
  const best = a => P.reduce((b, p) => a[p] > a[b] ? p : b, 'grow');
  // 나라 길: 평균 1등이 지금 뜻보다 .3칸 넘게 앞설 때만 바뀜. cur가 길이 아닌 뜻(축제·평화)이어도 됨
  const lead = (avg, cur, asPath) => { const q = best(avg); return avg[q] > (avg[asPath] || 0) + .3 ? q : cur; };
  function load(S) { for (const c of S.cities) { if (c.ruined || c.walk) continue; c.walk = zero(); if (c.path) { const y = c.pathN || 0; c.walk[c.path] = y >= 30 ? Math.max(BAR[2], y) : y; if (y >= 30) c.built = [c.path]; } } for (const c of S.cities) { if (c.ruined || c.tree || !c.path || !S.nations[c.nation]) continue; const g = P.reduce((b, p) => years(c, p) > years(c, b) ? p : b, c.path); c.tree = Array(c.era + 1).fill(g); c.treeOld = c.era + 1; c.risen = 0; c.w0 = Object.assign({}, c.walk); if (ISLE.Story && !c.story) ISLE.Story.add(c, { k: 'old', t: `예부터 ${ENAME[c.era]} 마을이에요`, icon: 'book', pts: 0 }); } } // 옛 3칸은 새 3칸으로
  ISLE.Paths = { P, BAR, POW, REST, MAX, BIRTH, years, level, cells, past, tread, gapK, sums, people, part, parts, NEED, GOAL, WAIT, BERA, LATEK, PERK, ENAME, TNAME, lagOf, late, lateK, perks, perkSum, top2, eraRate, eraParts, eraPts, plant, eraRise, best, lead, load };
})(typeof window !== 'undefined' ? window : globalThis);
