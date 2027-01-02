const P=(...l)=>(f,c,o)=>{for(const [x,a,b] of l)if(x===f)c=o(c,a,b);return c;};
const G1=['mines.js',"n.gold = Math.min(6 * I, n.gold + sum * dt * (me ? 1 : RULE.ai));","n.gold = Math.min(6 * I, n.gold + sum * dt * (me ? 1 : RULE.ai) * Math.max(0, Math.min(1, (3 - n.gold / Math.max(1, I)) / 1)));"]; // 금고가 두 해 치를 넘으면 캐는 돈이 차츰 줄어 세 해 치에서 멈춤
const G2=['world.js',"if (n.gold < 0) f = Math.min(f, .8); /* 빚이 있으면 허리띠를 졸라맴 */","if (n.gold < 0) f = Math.min(f, .8); /* 빚이 있으면 허리띠를 졸라맴 */ if (n.era > 0 && f < 1) f += (1 - f) * clamp(n.gold / Math.max(1, income(S, n.id)) - 2, 0, 1); /* 넉넉하면 넉넉하게 씀 */"]; // 두 해 치를 넘으면 씀씀이가 차츰 늘어 세 해 치에서 벌이와 같아짐
module.exports={G1:P(G1),G2:P(G2),G12:P(G1,G2)};
// B1: [지금 살 수 있는 것]에 큰 공사 넣기
const B1a=['buy.js',"return out.sort((a, b) => b.ok - a.ok || b.rank - a.rank || a.cost - b.cost);","safe(() => { const K = ISLE.Works, I = K && K.on() ? K.info(S) : null, z = I && I.now, q = I && I.can[0]; if (!I || (z ? z.left : !q)) return; put({ k: 'work', t: z ? `${z.name} 이어 짓기` : `큰 공사 (${q.name})`, why: z ? `네 번 가운데 ${z.p}번 지었어요` : `다 지으면 ${q.act}`, cost: I.cost, unit: I.unit, ok: I.ok && !I.thin, rank: 5.2, pic: (z || q).pic }); });\n    return out.sort((a, b) => b.ok - a.ok || b.rank - a.rank || a.cost - b.cost);"];
const B1b=['buy.js',"if (k === 'found') return W().order('found', q.at);","if (k === 'found') return W().order('found', q.at); if (k === 'work') { const K = ISLE.Works, i = K.info(S); return i.now ? K.pay(S) : K.start(S, i.can[0].e, i.can[0].i); }"];
Object.assign(module.exports,{B1:P(B1a,B1b),B1G1:P(B1a,B1b,G1)});
