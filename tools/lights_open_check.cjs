// 영업시간에 손님이 앉은 가게가 어둠막에 덮이나(장부 37): node tools/lights_open_check.cjs
// 가게 시간표(day33.json)로 10:30~20:00 에 불이 줄어드는 가게를 모두 적고, 화면 쪽(night36Scene light)이 그때 불을 켜는지 진짜 함수를 불러 덮인 분을 셈.
const fs=require('fs'),P=__dirname+'/../lab/gpt/a26/packs/',G=globalThis;require(P+'night36-data.js')
const A=require(P+'day33.js').create(require(P+'day33.json'),{seed:1286});G.Day33=A;A.crowd=(k,m)=>!!A.data.floors[k]&&A.floor(k,m).retail
const src=fs.readFileSync(P+'night36.js','utf8'),day=m=>(m%1440+1440)%1440,cut=n=>{const i=src.indexOf('function '+n+'(');let j=src.indexOf('{',i),d=0;for(;;j++){if(src[j]==='{')d++;if(src[j]==='}'&&!--d)break}return src.slice(i,j+1)}
const lighting=new Function('day','max','min',cut('level')+cut('lighting')+';return lighting')(day,Math.max,Math.min)
const sc=fs.readFileSync(P+'night36Scene.js','utf8'),i=sc.indexOf(' function light(k,m,R,camera,h){'),body=sc.slice(i,sc.indexOf('\n }\n',i)+3);let got=null
const light=new Function('N','G','shade','max','min',body+';return light')({F:G.Night36Data,lights:(k,m)=>lighting(A,k,m),frame:()=>({})},G,{paint:(R,c,h,v)=>got=v},Math.max,Math.min)
let bad=0;for(const k of Object.keys(A.data.floors)){if(!/F$|^B1$/.test(k)||!G.Night36Data[k])continue;const w={};let left=0;for(let m=630;m<1200;m++){for(const z of lighting(A,k,m).zones)if(z.v<1)(w[z.name]??=[]).push(m);got=null;light(k,m);if(got.base<1&&got.base<got.halls||got.zones.some(z=>z.v<1))left++}
 const hm=m=>(m/60|0)+':'+String(m%60).padStart(2,'0');if(Object.keys(w).length)console.log(k,Object.entries(w).map(([n,v])=>n+' '+hm(v[0])+'~'+hm(v.at(-1))+' '+v.length+'분').join(' · '),'→ 덮인 분',left);bad+=left}
console.log(bad?'불합격 '+bad:'합격: 손님 있는 영업시간에 덮인 가게 0');process.exit(bad?1:0)
