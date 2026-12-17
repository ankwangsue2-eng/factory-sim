// 쓰는 법: node ev_바꿔보기.js <a19 폴더>
// lift18.js 의 survey 를 메모리에서만 바꿔 2~4층 EV·에스컬을 1층 줄로 세워 봄. 원본은 안 고침.
const fs=require('fs'),A=process.argv[2]
const t=fs.readFileSync(A+'/src/lift18.js','utf8').replace(/\r/g,'')
const body=t.slice(t.indexOf('lifts18.survey=function'),t.indexOf('lifts18.footprints=function'))
const mk=b=>{const lifts18={};eval(b);return lifts18.survey}
function sub(s,a,b){if(s.split(a).length!==2)throw Error('한 곳이 아님: '+a);return s.replace(a,()=>b)}
let p=body
p=sub(p,'if(k>5){','if(k>8){')
p=sub(p,'if(k>=0&&k<=5){','if(k>=0&&k<=8){')
p=sub(p,'const cargo=k===5?','const cargo=k>=5?')
p=sub(p,"shaft('EV-C'+(east?2:1),bay(283,","if(k<=5)shaft('EV-C'+(east?2:1),bay(283,")
p=sub(p,'for(let i=0;i<2;i++){\n   const z=i?-40:-37.35','if(k<=5)for(let i=0;i<2;i++){\n   const z=i?-40:-37.35')
// 영화관·중정 EV(EV-C, EV-R)는 2~4층에서 지금 자리 그대로
p=sub(p,' return {index,levels,heights,shafts,flights}',` if(k>=6&&k<=8)for(let i=0;i<2;i++){
  const x=315.1+2.2*i,z=i?-38:-34.45
  shaft('EV-C'+(i+1),[x-1.1,5.2,x+1.1,8.2],5,8,[[x,5.2,0,-1]],2*i,[],{floor:k===8?17:10.75,st:[0,10.75,17],names:['1','M','4']})
  shaft('EV-R'+(i+1),[307.95,i?-40.5:-34.45,310.35,i?-38:-31.3],5,11,[[309.15,z,0,i?1:-1,.9]],i?3:0,[],{floor:k<8?7:heights[k],st:[0,7,17,21.5,26,30.5],names:['1','M','4','5','6','7']})
 }
 return {index,levels,heights,shafts,flights}`)
const a=mk(body),b=mk(p),L=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>(i+1)+'F')]
const o={지금:{},바꿈:{}}
for(const l of L){o.지금[l]=a(l);o.바꿈[l]=b(l)}
fs.writeFileSync(1,JSON.stringify(o))
