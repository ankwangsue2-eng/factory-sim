// 자료 30 의 카드마다 있는 카드 가운데 가장 닮은 것(두 글자 조각이 겹치는 정도, 흔한 조각은 가볍게). 사람이 눈으로 볼 차례를 정하는 데 씀
const { load } = require('./공통'), I = load(), raw = I.EV_RAW.filter(Array.isArray), t = c => [c[8], c[8], c[9], ...c[10].filter(Array.isArray).map(o => o[0] + ' ' + o[2])].join(' ').replace(/\{[^}]+\}/g, ''), g = s => { const o = new Set(); for (const w of s.split(/[^가-힣]+/)) for (let i = 0; i + 1 < w.length; i++) o.add(w.slice(i, i + 2)); return o; };
const df = {}, G = raw.map(c => { const a = g(t(c)); a.forEach(x => df[x] = (df[x] || 0) + 1); return [c, a]; }), w = x => Math.log(raw.length / df[x]), out = [];
const len = a => Math.sqrt([...a].reduce((z, x) => z + w(x) ** 2, 0)); G.forEach(z => z.push(len(z[1])));
for (const [c, a, la] of G) if (/^pw_/.test(c[0])) { let b = [0]; for (const [d, e, le] of G) if (d !== c) { let n = 0; a.forEach(x => { if (e.has(x)) n += w(x) ** 2; }); n /= la * le; if (n > b[0]) b = [n, d]; } out.push([b[0], c, b[1]]); }
out.sort((a, b) => b[0] - a[0]).slice(0, +process.argv[2] || 25).forEach(([n, c, d]) => console.log(n.toFixed(2), c[0], c[8], '|', c[9].slice(0, 50), '\n     ', d[0], d[8], '|', d[9].slice(0, 60)));
