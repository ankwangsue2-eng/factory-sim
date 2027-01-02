// 시대마다 진짜 뽑는 길(Events.draw, 조용할 때)을 2000번 돌려 스무 장이 모두 나올 수 있는지 봄. 형편 셋: 보통 / 마을 둘 이하 / 돈 많음. 전쟁 중에는 하나도 안 나와야 함
const { s, load } = require('./공통'), I = load(), V = I.Events, S = s.start(I, { seed: 643865, size: 'small', player: 0 }); s.run(I, { until: -1500, max: 30000 });
const N = S.nations[S.player], keep = JSON.stringify(S.cities), R = I.rng(7), all = {}; I.EV_RAW.filter(c => /^pw_/.test(c[0])).forEach(c => all[c[0]] = 0); let warN = 0;
N.happy = 60; N.unity = 60; S.disasters = [];
for (let e = 0; e < 7; e++) for (const kind of ['보통', '작음', '부자', '전쟁']) {
  S.cities = JSON.parse(keep); N.era = e; const mine = S.cities.filter(c => c.nation === N.id && !c.ruined); mine.forEach((c, i) => { c.port = true; c.level = Math.max(1, c.level); if (kind === '작음' && i > 1) c.nation = -1; }); N.food = N.pop * 3; const E = V.st(S); E.used = {}; E.tags = {};
  N.gold = kind === '부자' ? 1e6 : 1e3; const others = S.nations.filter(o => o.alive && o !== N); E.avg = { gold: kind === '부자' ? 1e3 : 1e3, land: E.avg ? E.avg.land : 50 }; const back = []; if (kind === '전쟁') { const r = V.rel(S, N.id, others[0].id); back.push([r, r.state]); r.state = 'war'; }
  for (let i = 0; i < 2000; i++) { const g = V.draw(S, N, R, false, true); if (g && g.c.id in all) { if (kind === '전쟁') warN++; else all[g.c.id]++; } else if (!g && kind !== '전쟁') { console.log('빈 뽑기', e, kind); break; } } back.forEach(([r, k]) => r.state = k);
}
const v = Object.entries(all); console.log('나온 카드', v.filter(z => z[1]).length, '/ 140, 전쟁 때 나온 것', warN, ', 가장 드문 것', v.sort((a, b) => a[1] - b[1]).slice(0, 5).map(z => z.join(' ')).join(', ')); process.exit(v.some(z => !z[1]) || warN ? 1 : 0);
