// 고침마다 [파일, 있던 글(한 번), 바꿀 글]. 있던 글이 null 이면 파일을 통째로
const LINE="if (q.era > n.era && block(S, n)) return; rise(S, n, true); }";
const M={
 no30:[['events_data30.js',null,';']],
 // 시대: 멈춤 = 다 차면 세월을 거기서 끝냄
 stop:[['eraopen.js',LINE,"if (me && S.clock.mode === 'gap' && S.year < q.late) { if (!S.clock.stop && S.clock.left > 1) { S.clock.stop = `${q.title} 자원을 다 모아서`; S.clock.left = 1; } return; } "+LINE]],
 // 시대: 한 번만 멈춤(글에 적은 것). 안 누르고 다음 세월이 오면 지금처럼 저절로 열림
 stop1:[['eraopen.js',LINE,"if (me && S.clock.mode === 'gap' && S.year < q.late && !e.r) { if (!S.clock.stop && S.clock.left > 1) { S.clock.stop = `${q.title} 자원을 다 모아서`; S.clock.left = 1; } return; } "+LINE]],
 // 시대: 기다림 = 세월 속에서는 안 열고 세월이 끝난 뒤 [열기]
 wait:[['eraopen.js',LINE,"if (me && S.clock.mode === 'gap' && S.year < q.late) return; "+LINE]],
 // 시대: 카드 = 세월 속에서 카드 한 장으로 멈춰 [열기]
 card:[['eraopen.js',LINE,`if (q.era > n.era && block(S, n)) return; if (me && S.clock.mode === 'gap') { S.pending.unshift({ id: 'legacy', kind: 'legacy', pass: true, eo: e.s, uid: -1 - e.s, y: S.year, title: \`\${q.title}를 열 때예요\`, text: '모으던 자원이 다 찼어요. 세월이 잠깐 멈췄어요.', who: [n.ruler], items: q.need.map(z => ({ title: NAME[z[0]], t: '다 모았어요', good: true })), opts: [{ t: \`\${q.title} 열기\`, hint: [] }] }); return; } rise(S, n, true); }
  if (ISLE.on) ISLE.on('chosen', d => { const S = ISLE.S, n = me_(S), k = d && d.card; if (k && k.eo != null && n && n.alive && n.eo && n.eo.s === k.eo) rise(S, n, true); });`]],
};
const AR="if (q.left >= 1 && (SM() || sum() < ARM.most)) { const m = makeOf(S, q.c), k = ks.includes(m) ? m : ks.slice().sort((a, b) => A[a] - A[b])[0]; A[k]++; q.left--; go = true; }";
const cap=(lo,x)=>[['sortie.js',AR,`if (q.left >= 1 && (SM() || sum() < ARM.most)) { const m = makeOf(S, q.c), w = SM() ? wantN(S) : null, ok = z => !w || A[z] < Math.max(${lo}, w[z] * ${x}), k = (ks.includes(m) ? [m] : ks.filter(ok).sort((a, b) => A[a] - A[b])).filter(ok)[0]; if (!k) { q.left %= 1; continue; } A[k]++; q.left--; go = true; }`]];
M.cap2=cap(4,2);M.cap3=cap(6,3);
const BAG="N.armBag = Math.min(SMR.sellTop, (N.armBag || 0) + SMR.sellTop * Math.min(dt, 1));";
M.sell=[['sortie.js',"N.armsE = N.era; for (const c of towns(S, N.id)) if (c.forgeUp","N.armsE = N.era; if (y0 != null && S.year - y0 > 1) N.armBag = SMR.sellTop * Math.min(ARM.gap, S.year - y0); for (const c of towns(S, N.id)) if (c.forgeUp"],['sortie.js',"const N = me_(S), q = arsenal(S); N.arms = q.arms;","const N = me_(S), q = arsenal(S), y0 = N.armsY; N.arms = q.arms;"],['sortie.js',BAG,"N.armBag = Math.max(Math.min(SMR.sellTop, (N.armBag || 0) + SMR.sellTop * Math.min(dt, 1)), N.armBag || 0);"]];
M.gap1=[['sortie.js',"noOre: 2, gap: 10, keep: .5","noOre: 2, gap: 1, keep: .5"]];
M.more6=[['core.js',"near: 14, lull: 22, more: 12 }","near: 14, lull: 22, more: 6 }"]];
module.exports=M;
