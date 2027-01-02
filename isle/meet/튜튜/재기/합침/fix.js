const COND="const m = S.nations[o]; if (m && m.alive && m.unity";
const SET="for (const q of l) { takeCity(S, q.id, m.id, 'gift'); q.loyal = 66; }";
const W=(h)=>(f,c,once)=>f==='world.js'?h(c,once):c;
module.exports={
 A50:W((c,o)=>o(o(c,COND,"const m = S.nations[o]; if (m && m.alive && !(S.year < m.uniY + 50) && m.unity"),SET,"m.uniY = S.year; "+SET)),      // 한 나라가 50년에 한 번
 B150:W((c,o)=>o(c,"l.length <= 8 && S.year > S.flags.topY + 2)","l.length <= 8 && S.year > S.flags.topY + 2 && !(S.year < (n.revived || n.born) + 150))")), // 새로 서거나 되살아난 나라는 150년 동안 저절로 안 합침
 C3:W((c,o)=>o(c,"S.geo.land * .52 ? .2 :","S.geo.land * .52 ? .03 :")),                       // 확률 .2→.03
 D0:W((c,o)=>o(c,"if (o < 0 && tp != null && tp !== n.id","if (false && o < 0 && tp != null && tp !== n.id")), // 1등에게 저절로 합치는 길을 끔
 E2:W((c,o)=>o(o(c,"S.year > S.flags.topY + 30 ? 4 : 1","S.year > S.flags.topY + 30 ? 2 : 1"),"* (n.era >= 4 ? 1.1 : .8), 0, 70)","* (n.era >= 4 ? 1.1 : .8), 0, 35)")), // 1등 벌 반
};
module.exports.AB=(f,c,o)=>module.exports.B150(f,module.exports.A50(f,c,o),o);

let UR='';try{UR=require('fs').readFileSync(__dirname+'/../../../../js/union_rule.js','utf8');}catch(e){}  // 합침고침.md 의 새 파일
const HOOK=(c,o)=>o(o(c,"const m = S.nations[o]; if (m && m.alive && m.unity","const m = S.nations[o]; if (m && m.alive && (!ISLE.Union || ISLE.Union.ok(S, n, m)) && m.unity"),"q.loyal = 66; } S.flags.top2 = m.id; continue;","q.loyal = 66; } ISLE.Union && ISLE.Union.done(S, n, m); S.flags.top2 = m.id; continue;");
module.exports.UN=(f,c,o)=>{if(f==='world.js')return HOOK(c,o)+'\n'+UR;return c;};
module.exports.UNoff=(f,c,o)=>{if(f==='world.js')return HOOK(c,o)+'\n;globalThis.ISLE.UNION=false;'+UR;return c;};
module.exports.HOOK=HOOK;
module.exports.UN200=(f,c,o)=>{if(f==='world.js')return HOOK(c,o)+'\n'+UR.replace('still: 100, ramp: 100','still: 200, ramp: 200');return c;};
