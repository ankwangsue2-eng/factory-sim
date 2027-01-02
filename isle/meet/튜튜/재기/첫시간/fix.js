// [번호, 파일, 있던 글, 바꿀 글]
const F=[
[1,'sortie.js',"cost = Wd && Wd.income ? Math.round(Wd.income(S, N.id) * ARM.cost) : 0;","pr = Wd && Wd.price ? Wd.price(ARM.cost) : { cost: 0, unit: '돈' }, cost = pr.cost;"],
[1,'sortie.js',"t, city: cid, cost, years: ARM.years,","t, city: cid, cost, unit: pr.unit, years: ARM.years,"],
[1,'smith_ui.js',"'돈 ' + num(z.q.cost) : ''","z.q.unit + ' ' + num(z.q.cost) : ''"],
[1,'sortie_ui.js',"`${c.name}에 지을 수 있어요 · 돈 ${num(q.cost)}`","`${c.name}에 지을 수 있어요 · ${q.unit} ${num(q.cost)}`"],
[1,'ui.js',"`${won(w.cost)} · ${w.years}년 걸림`","`${won(w.cost, w.unit)} · ${w.years}년 걸림`"],
[2,'people.js',"r.tr = was === 'trade' ? 1 : 0;","r.tr = 1;"],
[3,'world.js',"const pay = (S, nid, m, test) => { const n = S.nations[nid], g = income(S, nid) * m, f = n.era < 1 && n.gold < g, c = f ? n.pop * .24 * m : g,","const whole = (S, nid, v) => nid === S.player && v > 0 ? Math.max(1, Math.round(v)) : v; /* 우리 나라 값은 보이는 수 그대로 */\n  const pay = (S, nid, m, test) => { const n = S.nations[nid], g = whole(S, nid, income(S, nid) * m), f = n.era < 1 && n.gold < g, c = f ? whole(S, nid, n.pop * .24 * m) : g,"],
[3,'world.js',"const price = (S, n, m) => { const g = income(S, n.id) * m; return n.era < 1 && n.gold < g ? [n.pop * .24 * m, '식량'] : [g, '돈']; };","const price = (S, n, m) => { const g = whole(S, n.id, income(S, n.id) * m); return n.era < 1 && n.gold < g ? [whole(S, n.id, n.pop * .24 * m), '식량'] : [g, '돈']; };"],
[3,'world.js',"const fd = n.pop * .15 * feast(n); if (n.food < fd)","const fd = Math.ceil(n.pop * .15 * feast(n)); if (n.food < fd)"],
[4,'culture_ui.js',"b = btn('cd', () => take(c.k), el(","b = btn('cd', () => { if (c.bye && !b.sure) { b.sure = 1; b.querySelector('.bye span').textContent = `한 번 더 누르면 ${J(c.bye, '을', '를')} 잊어요`; return; } take(c.k); }, el("],
[4,'world.js',"function setStudy(S, id) {","function setStudy(S, id, test) {"],
[4,'world.js',"if (!o || o.id !== q.id) { if (o && q.cost > o.cost) n.know *= o.cost / q.cost; n.study = q.id; }","const k = o && q.cost > o.cost ? o.cost / q.cost : 1; if (test) { if (a0) n.aim = a0; else delete n.aim; return { ok: true, was: o ? o.name : '', a: Math.floor(Math.min(99, n.know)), b: Math.floor(Math.min(99, n.know * k)) }; } if (!o || o.id !== q.id) { n.know *= k; n.study = q.id; }"],
[4,'civui.js',"id: 'cvpick', on: () => { const r =","id: 'cvpick', on: () => { const B = $('#cvpick'), z = !B.sure && safe(() => W().setStudy(S(), t.id, true), null); if (z && z.ok && z.a - z.b > 4) { B.sure = 1; B.textContent = `한 번 더 눌러 바꾸기 (하던 것 ${z.a}% → ${z.b}%)`; return; } const r ="],
[5,'ui.js',"b.push(h('h3', {}, '배 보내기'), h('div', { cls: 'seg' },","b.push(h('div', { cls: 'skst' }, h('h3', {}, '배 보내기'), h('div', { cls: 'seg' },"],
[5,'ui.js',"`안 돌아올 확률 ${Math.round(q.risk * 100)}%`) : null)));\n    })));","`안 돌아올 확률 ${Math.round(q.risk * 100)}%`) : null)));\n    }))));"],
];
const MORE=[ // 셋째 일의 같은 꼴
[3,'mines.js',"const pay = (n, v) => { if (n.gold >= v) { n.gold -= v; return ''; } if (n.era < 1) { const I = W().income(ISLE.S, n.id), f = n.pop * .24 * v / Math.max(1, I); if (n.food > f * 1.5) { n.food -= f; return ''; } }","const bill = (n, v) => n.era < 1 && n.gold < v ? { cost: Math.max(1, Math.round(n.pop * .24 * v / Math.max(1, W().income(ISLE.S, n.id)))), unit: '식량' } : { cost: v, unit: '돈' }; // 진짜로 낼 것\n  const pay = (n, v) => { if (n.gold >= v) { n.gold -= v; return ''; } if (n.era < 1) { const f = bill(n, v).cost; if (n.food > f * 1.5) { n.food -= f; return ''; } return `식량이 ${Math.ceil(f * 1.5 - n.food)} 모자라요.`; }"],
[3,'mines.js',"yearly, cost, build, all, plan,","yearly, cost, bill, build, all, plan,"],
[3,'claim_ui.js',"v = M.cost(S, me, c, r.k), full =","v = M.cost(S, me, c, r.k), bl = M.bill(me, v), full ="],
[3,'claim_ui.js',"`${M.name(vic)} 없어짐 · 돈 ${num(v)}` : `돈 ${num(v)}`","`${M.name(vic)} 없어짐 · ${bl.unit} ${num(bl.cost)}` : `${bl.unit} ${num(bl.cost)}`"],
[3,'mines_ui.js',"`값 ${num(q.cost)}`","(z => `${z.unit} ${num(z.cost)}`)(M().bill(S().nations[S().player], q.cost))"],
[3,'people.js',"N.food -= N.pop * .05; N.herd","N.food -= z.cost; N.herd"],
[3,'ui.js',"'국경 성벽', w.ok ? won(w.cost) :","'국경 성벽', w.ok ? won(w.cost, w.unit) :"],
];
const fs=require('fs'),src='/home/user/isle_24/isle/js/';const all=F.concat(MORE);
function patch(only,f,code){ if(only&&!only.includes(f)&&0)return code; for(const [,a,x,y] of all)if(a===f){const n=code.split(x).length-1;if(n!==1)throw new Error(`${f}: ${n}번 ${x.slice(0,50)}`);code=code.replace(x,()=>y);}return code;}
module.exports={F,MORE,all,patch};
if(require.main===module){const vm=require('vm');const C={};for(const [no,f,x] of all){const t=fs.readFileSync(src+f,'utf8');const n=t.split(x).length-1;console.log(no,f+':'+(t.slice(0,t.indexOf(x)).split('\n').length),n===1?'한 번':'!!! '+n+'번');C[f]=t;}for(const f in C){new vm.Script(patch(null,f,C[f]),{filename:f});}console.log('문법 됨',Object.keys(C).length);}
