// 쓰는 법: node ev_바꿔보기.js <a19 폴더>
// lift18.js 의 survey 를 메모리에서만 바꿔 2~17층 EV·에스컬을 1층 줄로 세워 봄. 원본은 안 고침.
// 팀장 결정(12/18): 2~17층을 한꺼번에 바꿈 / EV-C1·C2·R1·R2 는 없애지 않음 /
//   EV-R1·R2 는 1층 자리(도면 y 52~55.35 · 55.35~58)로 맞춤(1층 영화관 작은 돌음계단 때문) / EV-C 는 2~4층 지금 자리 그대로.
const fs=require('fs'),A=process.argv[2]
const t=fs.readFileSync(A+'/src/lift18.js','utf8').replace(/\r/g,'')
const body=t.slice(t.indexOf('lifts18.survey=function'),t.indexOf('lifts18.footprints=function'))
const mk=b=>{const lifts18={};eval(b);return lifts18.survey}
function sub(s,a,b){if(s.split(a).length!==2)throw Error('한 곳이 아님: '+a);return s.replace(a,()=>b)}
let p=body
p=sub(p,'if(k>5){','if(k>21){')                       // 옛 위층 묶음은 안 씀
p=sub(p,'if(k>=0&&k<=5){','if(k>=0&&k<=21){')          // 1층 줄 묶음을 2~17층까지
p=sub(p,'const cargo=k===5?','const cargo=k>=5?')       // 화물 EV 문 = 1층과 같은 쪽
p=sub(p,"flights.push({id:'ESC-'+q,x:m(277)","if(k<=15)flights.push({id:'ESC-'+q,x:m(277)")   // 에스컬 꼭대기 11층(a19 그대로)
p=sub(p,"shaft('EV-C'+(east?2:1),bay(283,","if(k<=5)shaft('EV-C'+(east?2:1),bay(283,")
// EV-C1·C2: 2~4층은 지금 a19 자리 그대로(1층 자리와 X가 다름 — 남은 문제로 보고)
p=sub(p,' return {index,levels,heights,shafts,flights}',` if(k>=6&&k<=8)for(let i=0;i<2;i++){
  const x=315.1+2.2*i
  shaft('EV-C'+(i+1),[x-1.1,5.2,x+1.1,8.2],5,8,[[x,5.2,0,-1]],2*i,[],{floor:k===8?17:10.75,st:[0,10.75,17],names:['1','M','4']})
 }
 return {index,levels,heights,shafts,flights}`)
// EV-R1·R2: 1층 줄 묶음의 칸·문(X 307.6 서쪽 문)을 1~7층 모두 씀 → 위층 칸이 1층 자리와 같아짐
const a=mk(body),b=mk(p),L=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')]
const o={지금:{},바꿈:{}}
for(const l of L){o.지금[l]=a(l);o.바꿈[l]=b(l)}
fs.writeFileSync(1,JSON.stringify(o))
