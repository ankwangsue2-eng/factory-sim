const M=module.exports={};const R=(a,b)=>['land.js',a,b];
M.calm0=[R("if (calm(S, a, b) > S.year) {","if (false) {")];              // 12년 쉼 끔
M.home13=[R("const RULE = { home: 1.6","const RULE = { home: 1.3")];
M.food0=[R("const need = (n, go, years, sea) => Math.ceil(","const need = (n, go, years, sea) => 0 * Math.ceil(")]; // 식량 안 듦
M.look1=[R("return own.some(c => far(c, t) <= RULE.eye) ? men(S, t) :","return true ? men(S, t) :")]; // 늘 진짜 수를 앎
M.boat1=[R("lend: 0, load: 3, raw: 1, ship: 1.5, sea: .85","lend: 0, load: 3, raw: 1, ship: 1.5, sea: 1"),R("edge: q.edge })).filter(q => !q.sea || sail && pt.has(q.c.isle)).sort","edge: q.edge })).sort")]; // 배 걱정 없음(돛·항구 없이도, 모두 탐)
M.go4=[R("go: .55","go: .4")];
M.many=[R("for (const z of l.slice(0, 5))","for (const z of l.slice(0, 15))")]; // 가까운 다섯 말고 열다섯을 봄
M.f1=[R("(f.lwr = f.lwr || {})[q.att + '-' + q.def] = S.year + RULE.calm;","(f.lwr = f.lwr || {})[q.att + '-' + q.def] = S.year + (S.wide && q.def !== S.player ? 0 : RULE.calm);")]; // 나뉜 땅에서는 이웃끼리 안 쉼. 우리 나라를 친 나라만 쉼
M.f2=[R("(f.lwr = f.lwr || {})[q.att + '-' + q.def] = S.year + RULE.calm;","(f.lwr = f.lwr || {})[q.att + '-' + q.def] = S.year + (q.def !== S.player ? 0 : RULE.calm);")]; // 모든 지도에서
M.g1=[R("? men(S, t) : nat(S, t.nation).army / Math.max(1, towns(S, t.nation).length); };","? men(S, t) : nat(S, t.nation).army * (spread(S, t.nation).find(q => q.c === t) || { w: 0 }).w; };")]; // 못 본 마을은 나라 평균이 아니라 마을 크기로 어림
M.g1f1=[].concat(M.g1,M.f1);
M.m12=[R("for (const z of l.slice(0, 5))","for (const z of l.slice(0, 12))")];
M.g1m=[].concat(M.g1,M.m12);
const T=require('../trick/fix.js');M.tr=T.full;M.trg=[].concat(T.full,M.g1,[R('for (const z of l.slice(0, 5))','for (const z of l.slice(0, S.wide ? 12 : 5))')]);
