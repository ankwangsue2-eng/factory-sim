const M=module.exports={};const R=(a,b)=>['land.js',a,b];
M.p0=[R("return { p: cl(1 / (1 + Math.pow(D / Math.max(1, A), RULE.pow)), .03, .97), beat","return { p: cl(1 / (1 + Math.pow(D / Math.max(1, A), RULE.pow)), A * 6 < D ? 0 : .03, .97), beat")];
// 이긴 쪽은 진 쪽보다 더 많이 잃지 않음
M.loss=[R("r = P.autoResolve(q, S), x = P.applyBattle(q, r, S) || {}, win = r.winner === q.att || r.winner === 'att',","r = fair(q, P.autoResolve(q, S)), x = P.applyBattle(q, r, S) || {}, win = r.winner === q.att || r.winner === 'att',"),
R("  function arrive(S, a) {","  const fair = (q, r) => { const A = q.attTroops, D = q.defTroops; if (r.winner === q.att) r.lossA = Math.min(r.lossA, r.lossD * D / A); else r.lossD = Math.min(r.lossD, r.lossA * A / D); return r; }; // 이긴 쪽이 진 쪽보다 많이 잃지 않게\n  function arrive(S, a) {")];
// 손님도 배는 컴퓨터와 같게: 돛단배, 떠나는 땅의 바닷가 마을, 배에 타는 몫
M.ship=[R("w = way(S, c, t, k), g = w ? Math.min(m, Math.max(0, Math.round(r.n))) : 0;","w = boat(S, n, c, way(S, c, t, k)), g = w ? Math.min(Math.floor(m * (w.sea ? RULE.sea : 1)), Math.max(0, Math.round(r.n))) : 0;"),
R("  // ───── 보낼 셈 ─────","  const boat = (S, n, c, w) => w && w.sea && !((has(n, 'sail') || n.era > 2) && S.cities.some(q => q.nation === n.id && !q.ruined && q.port && q.isle === c.isle)) ? null : w; // 배는 돛단배를 알고 그 땅에 바닷가 마을이 있어야\n  // ───── 보낼 셈 ─────")];
// 길 위 병사도 나라 군사보다 많을 수 없음
M.road=[R("function sync(S, n, dt) { const sp","function sync(S, n, dt) { const out = road(S, n.id); if (out > n.army + 1) for (const a of S.armies) if (a.lw && a.nation === n.id) a.troops = Math.max(1, Math.round(a.troops * n.army / out)); const sp")];
M.fix=[].concat(M.p0,M.loss,M.ship,M.road);
// 세월이 시작되면 나가 있던 병사는 제 마을로, 돌아올 몫 식량은 돌려받음
M.gap=[R("if (!live) S.armies = []; else S.armies =","if (!live) { for (const a of S.armies.slice()) if (a.lw && nat(S, a.nation) && nat(S, a.nation).alive) { if (a.state === 'march') nat(S, a.nation).food += a.food / 2; back(S, a); } S.armies = []; } else S.armies =")];
M.left=[R("n.food += a.food / 2; off(S, a); } else { if (t.nation === D0","n.food += a.food / 2; off(S, a); if (nat(S, D0).alive) sync(S, nat(S, D0), 0); } else { if (t.nation === D0")];
M.full=[].concat(M.fix,M.gap,M.left);
// 말하는 확률에 저쪽이 보태러 올 병사도 넣음. 못 본 마을은 마을 크기로 어림
M.say=[R("q.attHeroes = heroes(S, nid); return Object.assign(o, { q, def:","if (nid === S.player) q.defTroops += o.help = helpOf(S, t, go, years); q.attHeroes = heroes(S, nid); return Object.assign(o, { q, def:"),
R("  // ───── 보낼 셈 ─────","  // 저쪽 이웃 마을이 우리보다 먼저 보태러 올 병사(aid 와 같은 셈)\n  function helpOf(S, t, go, years) { const sp = spread(S, t.nation), all = known(S, t) ? -1 : P.sizeOf(t.nation, S), mn = q => all < 0 ? men(S, q.c) : all * q.w, m = mn(sp.find(q => q.c === t) || { c: t, w: 0 }); let h = 0; for (const q of sp.filter(q => q.c !== t && q.c.isle === t.isle).sort((a, b) => far(a.c, t) - far(b.c, t)).slice(0, 4)) { if (m + h >= go * 1.2) break; const w = way(S, q.c, t, kindOf(S, q.c)), n = Math.floor(mn(q) * (q.edge ? .3 : .6)); if (w && n > 2 && w.years < years - .12) h += n; } return h; }\n  // ───── 보낼 셈 ─────"),
R("const g = P.sizeOf(t.nation, S) * (t.capital ? 1.5 : 1) / (towns(S, t.nation).length + .5), f","const g = P.sizeOf(t.nation, S) * (spread(S, t.nation).find(r => r.c === t) || { w: 0 }).w + (o.help || 0), f")];
M.fullsay=[].concat(M.full,M.say);
