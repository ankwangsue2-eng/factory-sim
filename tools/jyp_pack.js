// 이웃 사옥(jyp.js)용 작은 자료 만들기 — node tools/jyp_pack.js [model.js 경로]
// 원본: /home/claude/ws/JYP/render/model.js (MODEL.full, 844KB, 도시·강·다리 포함)
// 여기서 사옥 부지(-15~95, -30~97)만 골라, 점을 솎고 소수 2자리로 줄여 jyp_data.js(작은 파일)로 씀.
// 안 넣는 것: 'fill'(유리 안쪽 층 덩어리 — 유리가 불투명이라 밖에서 안 보임), 도시 도로·강·다리·이웃 빌딩·차.
const fs = require('fs'), path = require('path');
const src = process.argv[2] || '/home/claude/ws/JYP/render/model.js';
global.window = global; eval(fs.readFileSync(src, 'utf8'));
const M = MODEL.full, S = M.shell;
const r2 = v => Math.round(v * 100) / 100;
const R = a => Array.isArray(a) ? a.map(R) : (typeof a === 'number' ? r2(a) : a);
const every = (a, k) => a.filter((_, i) => i % k === 0);
const inSite = (x, y) => x > -15 && x < 95 && y > -30 && y < 97;
const KEEP = new Set(['walk', 'plaza', 'planter', 'grass2', 'tbwall', 'tbslab', 'orange', 'wood', 'woodceil']);
const prisms = M.prisms.filter(p => KEEP.has(p.m) && p.o.every(q => inSite(q[0], q[1]))).map(p => ({m: p.m, o: R(p.o), h: R(p.h), z0: r2(p.z0), z1: r2(p.z1)}));
// 고리 바깥·안쪽 선(점 간격 약 0.3 m → 0.9 m), 지붕 띠는 바깥 점마다 짝이 되는 안쪽 점(x,y,z)만
const outer = every(S.outer, 3), cap = every(S.cap, 3).map(c => [c[3], c[4], c[5]]);
const D = {
  v: 'shape.json v3 / model.js ' + new Date().toISOString().slice(0, 10),
  levels: S.levels, rim: S.rim, rimR: S.rimR, passage: S.passage,
  arch: {x0: S.arch.x0, x1: S.arch.x1, ymin: S.arch.ymin, prof: R(S.arch.prof)}, archc: S.archc,
  outer: R(outer), inner: R(every(S.inner, 3)), cap: R(cap), lining: R(S.lining),
  prisms,
  rails: M.rails.map(r => ({z: r.z, p: R(every(r.p, 2))})),
  trees: R(M.trees.filter(t => inSite(t[0], t[1])).map(t => [t[0], t[1], t[2], t[3], t[4]])),
  people: R(M.people.filter(t => inSite(t[0], t[1])).map(t => [t[0], t[1], t[2], t[3]])),
  lamps: R(M.lamps.filter(t => inSite(t[0], t[1]))),
};
const out = '// 자동 생성(tools/jyp_pack.js) — 이웃 사옥 모양 자료. 손으로 고치지 말 것.\nwindow.JYP_DATA=' + JSON.stringify(D) + ';\n';
const dst = path.join(__dirname, '..', 'jyp_data.js');
fs.writeFileSync(dst, out);
console.log('wrote', dst, out.length, 'bytes; prisms', prisms.length, 'trees', D.trees.length, 'people', D.people.length, 'lamps', D.lamps.length, 'outer', outer.length, 'inner', D.inner.length);
