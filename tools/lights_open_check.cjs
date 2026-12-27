// 문 닫은 식당·바에 새 손님이 안 들어가고, 안에 사람이 있는 동안은 어둠막이 안 덮이나(장부 37): node tools/lights_open_check.cjs
// 게임이 쓰는 진짜 함수(audit36/01-hours 의 shutAt·entry, night36 의 불 표, night36Scene 의 lit)를 불러 시각마다 셈.
const fs=require('fs'),P=__dirname+'/../lab/gpt/a26/packs/',G=globalThis;let bad=0;const no=(ok,t)=>{console.log((ok?'  ':'✗ ')+t);if(!ok)bad++}
G.location={search:'?people=1'};G.window=G;require(P+'night36-data.js')
const A=require(P+'day33.js').create(require(P+'day33.json'),{seed:1286});G.Day33=A;A.crowd=()=>true
eval(fs.readFileSync(P+'audit36/01-hours.js','utf8'));const H=G.Audit36
const src=fs.readFileSync(P+'night36.js','utf8'),grab=(s,h)=>{const i=s.indexOf(h);let j=s.indexOf('{',i),d=0;for(;;j++){if(s[j]==='{')d++;if(s[j]==='}'&&!--d)break}return s.slice(i,j+1)}
const lighting=new Function('day','max','min',grab(src,'function level(')+grab(src,'function lighting(')+';return lighting')(m=>(m%1440+1440)%1440,Math.max,Math.min)
const sc=fs.readFileSync(P+'night36Scene.js','utf8');let now=0
const lit=new Function('N','G','max','min','performance','const seen37=new Map();let at37=0;'+grab(sc,'function lit(')+';return lit')({F:G.Night36Data},G,Math.max,Math.min,{now:()=>now})
const hm=m=>(m/60|0)+':'+String(m%60).padStart(2,'0')
for(const k of ['7F','16F']){
 require(P+'people-'+k+'.js');const D=G.PEOPLE_FLOOR[k].F
 const spots=[...(D.seats||[]),...(D.rests||[]),...(D.visits||[]),...(D.walk||[])];let last=''
 for(let m=630;m<1320;m+=5){H.seek(m,false);const n=spots.filter(v=>H.shutAt(k,v[0],v[1])).length,q={guests:200,F:structuredClone({seats:D.seats,rests:D.rests})};H.entry(k,q);const v=lighting(A,k,m),dark=v.zones.filter(z=>z.v<1&&z.id!==k&&(A.shops[z.id]?.kind!=='show')).length,t=`닫힌 자리 ${n}/${spots.length} · 불 줄인 가게 ${dark}`;if(t!==last)console.log(k,hm(m),t,'· 부르는 손님',q.guests,'/ 200');last=t
  for(const z of v.zones){const s=A.shop(z.id,m);if(!s.open&&spots.length){const b=G.Night36Data[k].zones.find(q=>q[0]===z.id)?.[1]?.[0];if(b&&!H.shutAt(k,260+(b[0]+b[2])/2,18-(b[1]+b[3])/2))no(false,k+' '+hm(m)+' '+z.name+' 닫혔는데 새 손님을 받음')}}
 }
 H.seek(870,false);now+=1e6;const z0=lighting(A,k,900).zones.find(z=>z.v<1),b=G.Night36Data[k].zones.find(q=>q[0]===z0.id)[1][0],at={f:{key:k},x:260+(b[0]+b[2])/2,y:18-(b[1]+b[3])/2},one=list=>{G.People6={live:{key:k,sim:{active:list}}};const v=lighting(A,k,900);lit(k,900,v);return v.zones.find(z=>z.id===z0.id).v}
 no(one([at])===1,k+' '+z0.name+': 사람이 있으면 막 없음');let v;for(let i=0;i<80;i++){now+=100;v=one([])}no(Math.abs(v-z0.v)<.001,k+' '+z0.name+': 다 나가면 표대로 꺼짐 '+v.toFixed(2))
}
console.log(bad?'불합격 '+bad:'합격');process.exit(bad?1:0)
