// 가만히 있는 손님이 망하나. node die.js <씨앗> <이름들>  이름: 0, all, first, stop, more, cap
const s=require('../sim'),fs=require('fs');const [,,seed,nm,size='small']=process.argv,X=require('../han/fix.js'),D={all:'patched',first:'p_first',han:'p_han'};let er=0;console.error=()=>er++;
const I=s.load('/home/user/isle_24/isle',{patch:(f,c)=>{if(D[nm]){const p='/home/user/work/'+D[nm]+'/'+f;return fs.existsSync(p)?fs.readFileSync(p,'utf8'):c;}const k={stop:'stop1',more:'more6',cap:'cap3'}[nm];if(k)for(const[g,a,b]of X[k])if(g===f){if(c.split(a).length!==2)throw new Error(f);c=c.replace(a,()=>b);}return c;}});
s.start(I,{seed:+seed,size,player:0});let dead=null,cards=0;const ch=I.Events.choose;I.Events.choose=function(){cards++;return ch.apply(this,arguments);};
s.run(I,{until:+process.env.END||1000,hook(S){const n=S.nations[0];if(!n.alive){if(dead==null)dead=Math.round(S.year);S.over=S.over||{kind:'x'};return;}if(S.clock.mode!=='gap'&&!S.pending.length&&!S.battles.length&&!n.camp){const q=I.EraOpen.info(S);if(q&&q.can)I.EraOpen.open(S);}}});
console.log(JSON.stringify({seed:+seed,nm,dead,end:Math.round(I.S.year),cards,er}));
