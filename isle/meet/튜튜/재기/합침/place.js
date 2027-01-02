// 붙이는 자리 그대로(people.js 뒤)에 실어 보고, 저장·불러오기와 도중에 끄기를 봄
const s=require('../sim'),fs=require('fs'),src=process.argv[2];const X=require('./fix.js');const once=(c,a,b)=>{const n=c.split(a).length-1;if(n!==1)throw new Error('자리 '+n);return c.replace(a,()=>b);};
const UR=fs.readFileSync(__dirname+'/../../../../js/union_rule.js','utf8');
const I=s.load(src,{patch:(f,c)=>f==='world.js'?X.HOOK(c,once):f==='envoys_modern.js'?c+'\n;'+UR:c});
if(I.loadErrs.length)console.log('오류',I.loadErrs);console.log('자리',I.sys.findIndex(q=>q.name==='union'),'/',I.sys.length,I.sys.slice(-4).map(q=>q.name+':'+q.order).join(' '));
s.start(I,{seed:829309,size:'small',player:0});const t0=I.S.flags.ppl.temper;let n=0,top=t0,mid=null,back=null;
s.run(I,{until:-1500,hook(S){n++;top=Math.max(top,S.flags.ppl.temper);if(S.year>-2400&&!mid){mid=1;const j=JSON.parse(JSON.stringify(S.flags.union));console.log('저장 칸',j,'합친 해',S.nations.map(n=>n.uniY).filter(x=>x!=null));I.UNION=false;}else if(mid===1&&S.year>-2390){mid=2;console.log('끔: 성질',S.flags.ppl.temper,'칸',S.flags.union);I.UNION=true;}}});
console.log('처음 성질',t0.toFixed(2),'가장 높을 때',top.toFixed(2),'끝',I.S.flags.ppl.temper.toFixed(2),JSON.stringify(I.S.flags.union));
